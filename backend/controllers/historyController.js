const TransactionHistory = require("../models/TransactionHistory");
const Escrow = require("../models/Escrow");
const User = require("../models/User");
const { getVerifiedWalletAddress } = require("../utils/verification");

const ACTIONS = new Set([
  "ESCROW_CREATED", "DEPOSIT", "STUDENT_CONFIRM", "LANDLORD_CONFIRM",
  "RELEASE", "REFUND", "DISPUTE_RAISED", "DISPUTE_RESOLVED", "CANCELLED",
]);

async function getVerifiedWallet(req) {
  const user = await User.findById(req.user.id).select(
    "walletAddress walletVerified walletVerifiedAt walletVerificationMethod walletVerifiedAddress"
  );
  return getVerifiedWalletAddress(user);
}

function parsePagination(query) {
  const page = Number.parseInt(query.page, 10) || 1;
  const limit = Number.parseInt(query.limit, 10) || 20;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    return null;
  }
  if (query.sort && !["newest", "oldest"].includes(query.sort)) return null;
  if (query.type && query.type !== "All" && !ACTIONS.has(query.type)) return null;
  return {
    page,
    limit,
    skip: (page - 1) * limit,
    sortDir: query.sort === "oldest" ? 1 : -1,
    type: query.type && query.type !== "All" ? query.type : null,
  };
}

async function sendWalletHistory(req, res, expectedRole) {
  const wallet = await getVerifiedWallet(req);
  if (!wallet) {
    return res.status(403).json({ success: false, message: "A verified wallet is required to view transaction history." });
  }
  if (expectedRole && req.user.role !== expectedRole) {
    return res.status(403).json({ success: false, message: "You are not authorized to view this history." });
  }

  const pagination = parsePagination(req.query);
  if (!pagination) return res.status(400).json({ success: false, message: "Invalid pagination or history filter." });

  const escrowField = req.user.role === "landlord" ? "landlordWallet" : "studentWallet";
  const escrows = await Escrow.find({ [escrowField]: wallet }).select("_id escrowId contractId blockchainNetwork");
  const mongoIds = escrows.map((e) => String(e._id));
  const legacyConditions = escrows
    .filter((e) => Number.isSafeInteger(e.escrowId) && e.contractId && e.blockchainNetwork)
    .map((e) => ({
      escrowId: e.escrowId,
      contractId: e.contractId,
      network: e.blockchainNetwork,
    }));

  const query = {
    $or: [
      { actorWallet: wallet },
      ...(mongoIds.length ? [{ mongoEscrowId: { $in: mongoIds } }] : []),
      ...legacyConditions,
    ],
  };
  if (pagination.type) query.action = pagination.type;

  const [history, total] = await Promise.all([
    TransactionHistory.find(query)
      .sort({ createdAt: pagination.sortDir, _id: pagination.sortDir })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    TransactionHistory.countDocuments(query),
  ]);

  return res.status(200).json({ success: true, history, total, page: pagination.page });
}

exports.getHistoryByEscrow = async (req, res) => {
  try {
    const escrowId = Number(req.params.escrowId);
    if (!Number.isSafeInteger(escrowId) || escrowId < 0) {
      return res.status(400).json({ success: false, message: "Invalid escrow ID." });
    }

    const escrow = await Escrow.findOne({ escrowId }).select("_id escrowId studentWallet landlordWallet contractId blockchainNetwork");
    if (!escrow) return res.status(404).json({ success: false, message: "Escrow not found." });

    if (req.user.role !== "admin") {
      const wallet = await getVerifiedWallet(req);
      if (!wallet || (wallet.toLowerCase() !== String(escrow.studentWallet).toLowerCase() && wallet.toLowerCase() !== String(escrow.landlordWallet).toLowerCase())) {
        return res.status(403).json({ success: false, message: "You are not authorized to view this escrow history." });
      }
    }

    const pagination = parsePagination(req.query);
    if (!pagination) return res.status(400).json({ success: false, message: "Invalid pagination or history filter." });

    const historyConditions = [{ mongoEscrowId: String(escrow._id) }];
    if (escrow.contractId && escrow.blockchainNetwork) {
      historyConditions.push({
        escrowId: escrow.escrowId,
        contractId: escrow.contractId,
        network: escrow.blockchainNetwork,
      });
    }
    const query = { $or: historyConditions };
    if (pagination.type) query.action = pagination.type;

    const [history, total] = await Promise.all([
      TransactionHistory.find(query)
        .sort({ createdAt: pagination.sortDir, _id: pagination.sortDir })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      TransactionHistory.countDocuments(query),
    ]);

    return res.status(200).json({ success: true, history, total, page: pagination.page });
  } catch (error) {
    console.error("Get escrow history failed:", error.name);
    return res.status(500).json({ success: false, message: "Transaction history could not be retrieved." });
  }
};

exports.getHistoryByStudent = async (req, res) => {
  try {
    return await sendWalletHistory(req, res, "student");
  } catch (error) {
    console.error("Get student history failed:", error.name);
    return res.status(500).json({ success: false, message: "Transaction history could not be retrieved." });
  }
};

exports.getHistoryByLandlord = async (req, res) => {
  try {
    return await sendWalletHistory(req, res, "landlord");
  } catch (error) {
    console.error("Get landlord history failed:", error.name);
    return res.status(500).json({ success: false, message: "Transaction history could not be retrieved." });
  }
};

exports.getHistoryByWallet = async (req, res) => {
  try {
    const requestedWallet = req.params.wallet;
    const verifiedWallet = await getVerifiedWallet(req);
    if (!verifiedWallet || requestedWallet !== verifiedWallet) {
      return res.status(403).json({ success: false, message: "You can only view history for your verified wallet." });
    }
    return await sendWalletHistory(req, res);
  } catch (error) {
    console.error("Get wallet history failed:", error.name);
    return res.status(500).json({ success: false, message: "Transaction history could not be retrieved." });
  }
};

// Internal helper used only by trusted server code. It records application
// events, not proof that an on-chain transaction succeeded.
exports.createHistoryRecord = async (data) => {
  try {
    const existing = await TransactionHistory.findOne({ txHash: data.txHash });
    if (existing) return existing;
    return await TransactionHistory.create(data);
  } catch (error) {
    console.error("Create history record failed:", error.name);
    return null;
  }
};
