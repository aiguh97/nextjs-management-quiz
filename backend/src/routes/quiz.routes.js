import express from "express"
import { getQuizzes, getQuizById, createQuiz, updateQuiz, deleteQuiz } from "../controllers/quiz.controller.js"
import { protect, admin } from "../middleware/auth.js"

const router = express.Router()

router.get("/", protect, getQuizzes)
router.get("/:id", protect, getQuizById)
router.post("/", protect, admin, createQuiz)
router.put("/:id", protect, admin, updateQuiz)
router.delete("/:id", protect, admin, deleteQuiz)

export default router
