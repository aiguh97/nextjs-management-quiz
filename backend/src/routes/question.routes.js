import express from "express"
import {
  getQuestionsByQuiz,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from "../controllers/question.controller.js"
import { protect, admin } from "../middleware/auth.js"

const router = express.Router()

router.get("/quiz/:quizId", protect, getQuestionsByQuiz)
router.post("/", protect, admin, createQuestion)
router.put("/:id", protect, admin, updateQuestion)
router.delete("/:id", protect, admin, deleteQuestion)

export default router
