const User = require("../models/User");
const Escrow = require("../models/Escrow");
const TransactionHistory = require("../models/TransactionHistory");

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

    // Unverified wallet addresses are not identity claims and must not be used
    // to grant access to escrow or transaction records.
    const wallet = user.walletVerified ? user.walletAddress : "";
    const walletRegex = wallet ? new RegExp("^" + wallet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i") : null;
    const escrows = walletRegex
      ? await Escrow.find({ $or: [{ studentWallet: walletRegex }, { landlordWallet: walletRegex }] }).sort({ createdAt: -1 }).limit(100)
      : [];
    const history = walletRegex
      ? await TransactionHistory.find({ actorWallet: walletRegex }).sort({ createdAt: -1 }).limit(8)
      : [];

    const completedEscrows = escrows.filter((e) => e.status === "RELEASED").length;
    const pendingEscrows = escrows.filter((e) => ["CREATED", "FUNDED", "PENDING_CONFIRMATION"].includes(e.status)).length;
    const totalDepositValue = escrows.reduce((sum, e) => sum + Number(e.depositAmount || 0), 0);
    const totalReleased = escrows.filter((e) => e.status === "RELEASED").reduce((sum, e) => sum + Number(e.depositAmount || 0), 0);
    const successRate = escrows.length ? Math.round((completedEscrows / escrows.length) * 100) : 0;

    let averageCompletionTime = "N/A";
    const completedWithDates = escrows.filter((e) => e.status === "RELEASED" && e.releasedAt && e.createdAt);
    if (completedWithDates.length) {
      const totalHours = completedWithDates.reduce((sum, e) =>
        sum + Math.max(0, (new Date(e.releasedAt).getTime() - new Date(e.createdAt).getTime()) / 3600000), 0);
      averageCompletionTime = `${Math.round(totalHours / completedWithDates.length)}h`;
    }

    return res.status(200).json({
      success: true,
      user: { ...user.toObject(), id: user._id.toString() },
      stats: {
        escrowsCreated: escrows.length,
        escrowsCompleted: completedEscrows,
        escrowsPending: pendingEscrows,
        totalDepositValue,
        totalReleased,
        successRate,
        averageCompletionTime,
        lastTransactionDate: history[0]?.createdAt || escrows[0]?.createdAt || user.createdAt,
      },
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
      user: { ...user.toObject(), id: user._id.toString() },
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
      updateData.walletVerified = false;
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
        updateData.walletVerified = false;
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
      user: { ...user.toObject(), id: user._id.toString() },
    });
  } catch (error) {
    console.error("Update wallet failed:", error.name);
    return res.status(500).json({ success: false, message: "Wallet could not be updated." });
  }
};
