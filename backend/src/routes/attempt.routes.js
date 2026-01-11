import express from "express"
import { submitQuizAttempt, getUserAttempts, getAttemptById } from "../controllers/attempt.controller.js"
import { protect } from "../middleware/auth.js"

const router = express.Router()

router.post("/", protect, submitQuizAttempt)
router.get("/", protect, getUserAttempts)
router.get("/:id", protect, getAttemptById)

export default router
