const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const requireChainVerification = require("../middleware/requireChainVerification");
const {
  createEscrow,
  getEscrowById,
  getEscrowsByStudent,
  getEscrowsByLandlord,
  releaseEscrow,
  fundEscrow,
  confirmEscrow,
  cancelEscrow,
  refundEscrow
} = require("../controllers/escrowController");

// Read operations require authentication and participant-level authorization.
// All writes fail closed until the API verifies the corresponding Soroban
// transaction itself (a transaction hash supplied by a browser is not proof).
router.post("/", authMiddleware, requireChainVerification);
router.get("/student/:wallet", authMiddleware, getEscrowsByStudent);
router.get("/landlord/:wallet", authMiddleware, getEscrowsByLandlord);
router.get("/:id", authMiddleware, getEscrowById);
router.patch("/:id/fund", authMiddleware, requireChainVerification);
router.patch("/:id/release", authMiddleware, requireChainVerification);
router.patch("/:id/confirm", authMiddleware, requireChainVerification);
router.patch("/:id/cancel", authMiddleware, requireChainVerification);
router.patch("/:id/refund", authMiddleware, requireChainVerification);

module.exports = router;
