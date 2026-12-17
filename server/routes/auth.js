import express from "express";
import { authenticateUser } from "../middleware/auth.js";

const router = express.Router();

// Verify route - checks if user is authenticated
router.get("/verify", authenticateUser, async (req, res) => {
    res.json(req.user);
});

export default router;
