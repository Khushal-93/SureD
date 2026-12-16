// Backend escrow state must never be advanced using a client-supplied hash.
// This guard remains fail-closed until server-side Soroban transaction and
// contract-state verification is implemented and covered by integration tests.
module.exports = (req, res) => {
  return res.status(503).json({
    success: false,
    code: "CHAIN_VERIFICATION_REQUIRED",
    message: "Escrow changes are temporarily disabled until the server can independently verify the Stellar transaction.",
  });
};
