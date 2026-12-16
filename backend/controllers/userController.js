const User = require("../models/User");
const Escrow = require("../models/Escrow");
const TransactionHistory = require("../models/TransactionHistory");
const {
  getVerifiedWalletAddress,
  hasTrustedEmailVerification,
  buildClearedWalletVerificationFields,
} = require("../utils/verification");

const PENDING_ESCROW_STATUSES = ["CREATED", "FUNDED", "PENDING_CONFIRMATION"];

function buildProfileStatsPipeline(walletRegex) {
  const isReleased = { $eq: ["$status", "RELEASED"] };
  const hasCompletionDates = {
    $and: [
      isReleased,
      { $eq: [{ $type: "$releasedAt" }, "date"] },
      { $eq: [{ $type: "$createdAt" }, "date"] },
    ],
  };
  const numericDepositAmount = {
    $convert: { input: "$depositAmount", to: "double", onError: 0, onNull: 0 },
  };

  return [
    { $match: { $or: [{ studentWallet: walletRegex }, { landlordWallet: walletRegex }] } },
    {
      $group: {
        _id: null,
        escrowsCreated: { $sum: 1 },
        escrowsCompleted: { $sum: { $cond: [isReleased, 1, 0] } },
        escrowsPending: {
          $sum: { $cond: [{ $in: ["$status", PENDING_ESCROW_STATUSES] }, 1, 0] },
        },
        totalDepositValue: { $sum: numericDepositAmount },
        totalReleased: { $sum: { $cond: [isReleased, numericDepositAmount, 0] } },
        totalCompletionMs: {
          $sum: {
            $cond: [
              hasCompletionDates,
              { $max: [0, { $subtract: ["$releasedAt", "$createdAt"] }] },
              0,
            ],
          },
        },
        completedWithDatesCount: { $sum: { $cond: [hasCompletionDates, 1, 0] } },
        lastEscrowDate: { $max: "$createdAt" },
      },
    },
  ];
}

function formatProfileStats(aggRow, lastHistoryDate, fallbackDate) {
  const escrowsCreated = aggRow?.escrowsCreated || 0;
  const escrowsCompleted = aggRow?.escrowsCompleted || 0;
  const escrowsPending = aggRow?.escrowsPending || 0;
  const totalDepositValue = aggRow?.totalDepositValue || 0;
  const totalReleased = aggRow?.totalReleased || 0;
  const completedWithDatesCount = aggRow?.completedWithDatesCount || 0;
  const totalCompletionMs = aggRow?.totalCompletionMs || 0;

  const successRate = escrowsCreated > 0 ? Math.round((escrowsCompleted / escrowsCreated) * 100) : 0;
  const averageCompletionTime =
    completedWithDatesCount > 0
      ? `${Math.round(totalCompletionMs / 3600000 / completedWithDatesCount)}h`
      : "N/A";

  return {
    escrowsCreated,
    escrowsCompleted,
    escrowsPending,
    totalDepositValue,
    totalReleased,
    successRate,
    averageCompletionTime,
    lastTransactionDate: lastHistoryDate || aggRow?.lastEscrowDate || fallbackDate,
  };
}

function serializeUserWithVerificationState(user) {
  const userObj = user.toObject();
  const verifiedWallet = getVerifiedWalletAddress(user);
  const emailVerified = hasTrustedEmailVerification(user);
  delete userObj.walletVerifiedAddress;

  return {
    ...userObj,
    id: user._id.toString(),
    emailVerified,
    emailVerifiedAt: emailVerified ? user.emailVerifiedAt : null,
    emailVerificationMethod: emailVerified ? user.emailVerificationMethod : null,
    walletVerified: Boolean(verifiedWallet),
    walletVerifiedAt: verifiedWallet ? user.walletVerifiedAt : null,
    walletVerificationMethod: verifiedWallet ? user.walletVerificationMethod : null,
  };
}

const buildActivity = (history) => {
  if (!history || history.length === 0) return [];
  return history.slice(0, 8).map((entry) => ({
    id: entry._id.toString(),
    title: entry.action ? entry.action.replace(/_/g, " ") : "Account Activity",
    timestamp: entry.createdAt,
    status: entry.statusAfter || "Completed",
    transactionLink: entry.txHash
      ? `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(entry.txHash)}`
      : undefined,
    icon:
      entry.action === "ESCROW_CREATED" || entry.action === "CREATED" ? "🛡️" :
      entry.action === "DEPOSIT" || entry.action === "FUNDED" ? "💰" :
      entry.action === "STUDENT_CONFIRM" || entry.action === "LANDLORD_CONFIRM" ? "🤝" :
      entry.action === "RELEASE" || entry.action === "RELEASED" ? "✅" :
      entry.action === "REFUND" || entry.action === "REFUNDED" ? "↩️" :
      entry.action === "DISPUTE_RAISED" || entry.action === "DISPUTED" ? "⚠️" : "🔗",
  }));
};

exports.getLandlordWallet = async (req, res) => {
  const walletAddress = process.env.LANDLORD_WALLET_ADDRESS;
  if (!walletAddress) {
    return res.status(503).json({ success: false, message: "Landlord wallet is not configured." });
  }
  return res.status(200).json({ success: true, walletAddress });
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -resetPasswordOtp -resetPasswordExpires");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Unverified or legacy boolean-only wallet claims are not identity proof
    // and must not be used to grant access to escrow or transaction records.
    const wallet = getVerifiedWalletAddress(user) || "";
    const walletRegex = wallet ? new RegExp("^" + wallet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i") : null;

    const [aggResults, history] = walletRegex
      ? await Promise.all([
          Escrow.aggregate(buildProfileStatsPipeline(walletRegex)),
          TransactionHistory.find({ actorWallet: walletRegex }).sort({ createdAt: -1 }).limit(8),
        ])
      : [[], []];

    return res.status(200).json({
      success: true,
      user: serializeUserWithVerificationState(user),
      stats: formatProfileStats(aggResults[0], history[0]?.createdAt, user.createdAt),
      activity: buildActivity(history),
    });
  } catch (error) {
    console.error("Get profile failed:", error.name);
    return res.status(500).json({ success: false, message: "Profile could not be retrieved." });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ["fullName", "name", "username", "bio", "phone", "location", "profilePicture", "theme", "notifications", "language", "privacyPreferences"];
    const supplied = Object.keys(req.body || {});
    if (supplied.some((key) => !allowed.includes(key))) {
      return res.status(400).json({ success: false, message: "Unsupported profile field." });
    }

    const updateData = {};
    const stringLimits = { fullName: 100, name: 100, username: 40, bio: 500, phone: 30, location: 120, profilePicture: 2048, language: 30, privacyPreferences: 40 };
    for (const [key, max] of Object.entries(stringLimits)) {
      if (req.body[key] !== undefined) {
        if (typeof req.body[key] !== "string" || req.body[key].length > max) {
          return res.status(400).json({ success: false, message: `Invalid value for ${key}.` });
        }
        updateData[key === "fullName" ? "name" : key] = req.body[key].trim();
      }
    }
    if (req.body.theme !== undefined) {
      if (!["system", "light", "dark"].includes(req.body.theme)) return res.status(400).json({ success: false, message: "Invalid theme." });
      updateData.theme = req.body.theme;
    }
    if (req.body.notifications !== undefined) {
      if (typeof req.body.notifications !== "boolean") return res.status(400).json({ success: false, message: "notifications must be a boolean." });
      updateData.notifications = req.body.notifications;
    }
    if (!Object.keys(updateData).length) return res.status(400).json({ success: false, message: "No valid profile fields provided." });

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updateData }, {
      new: true, runValidators: true, context: "query",
    }).select("-password -resetPasswordOtp -resetPasswordExpires");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: serializeUserWithVerificationState(user),
    });
  } catch (error) {
    console.error("Update profile failed:", error.name);
    return res.status(500).json({ success: false, message: "Profile could not be updated." });
  }
};

// A wallet address is only an identifier until ownership is proven by a
// cryptographic wallet-signature challenge. The client cannot set verified=true.
exports.updateWallet = async (req, res) => {
  try {
    const { walletAddress, walletType, network, isWalletConnected } = req.body;
    const allowed = ["walletAddress", "walletType", "network", "isWalletConnected"];
    if (Object.keys(req.body || {}).some((key) => !allowed.includes(key))) {
      return res.status(400).json({ success: false, message: "Unsupported wallet field." });
    }

    const updateData = {};
    if (walletAddress !== undefined) {
      if (typeof walletAddress !== "string" || (walletAddress && !/^G[A-Z2-7]{55}$/.test(walletAddress))) {
        return res.status(400).json({ success: false, message: "Invalid Stellar public address." });
      }
      updateData.walletAddress = walletAddress;
      Object.assign(updateData, buildClearedWalletVerificationFields());
      updateData.isWalletConnected = Boolean(walletAddress);
    }
    if (walletType !== undefined) {
      if (typeof walletType !== "string" || walletType.length > 40) return res.status(400).json({ success: false, message: "Invalid wallet type." });
      updateData.walletType = walletType;
    }
    if (network !== undefined) {
      if (typeof network !== "string" || !["Testnet", "Mainnet"].includes(network)) return res.status(400).json({ success: false, message: "Invalid network." });
      updateData.network = network;
    }
    if (isWalletConnected !== undefined) {
      if (typeof isWalletConnected !== "boolean") return res.status(400).json({ success: false, message: "isWalletConnected must be a boolean." });
      updateData.isWalletConnected = isWalletConnected;
      if (!isWalletConnected) {
        updateData.walletAddress = "";
        Object.assign(updateData, buildClearedWalletVerificationFields());
      }
    }
    if (!Object.keys(updateData).length) return res.status(400).json({ success: false, message: "No wallet fields provided." });

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updateData }, {
      new: true, runValidators: true,
    }).select("-password -resetPasswordOtp -resetPasswordExpires");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({
      success: true,
      message: "Wallet saved as unverified. Sign a wallet challenge before using it for escrow access.",
      user: serializeUserWithVerificationState(user),
    });
  } catch (error) {
    console.error("Update wallet failed:", error.name);
    return res.status(500).json({ success: false, message: "Wallet could not be updated." });
  }
};

exports.buildProfileStatsPipeline = buildProfileStatsPipeline;
exports.formatProfileStats = formatProfileStats;
