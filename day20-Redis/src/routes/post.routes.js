
import express from "express";

import {
    createPost,
    getPostDetails
} from "../controller/post.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

// Protected route
router.post("/", requireAuth, createPost);

// Public route
router.get("/:postId/details", getPostDetails);

export default router;
