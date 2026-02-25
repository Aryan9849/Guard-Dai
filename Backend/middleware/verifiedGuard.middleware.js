// verifiedGuard.middleware.js
// Middleware to allow only police-verified guards to take jobs

export const verifiedGuardOnly = (req, res, next) => {
  try {
    // req.guard should be set by your auth middleware
    const guard = req.guard;

    if (!guard) {
      return res.status(401).json({
        message: "Unauthorized. Guard not found.",
      });
    }

    // Check if police verification is true
    if (!guard.documents?.policeVerification) {
      return res.status(403).json({
        message: "Police verification pending. You cannot take jobs.",
      });
    }

    // Guard is verified, allow to proceed
    next();
  } catch (error) {
    console.error("VerifiedGuardMiddleware Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
