import Quiz from "../models/Quiz.js"
import Question from "../models/Question.js"
import redis from "../config/redis.js"

export const getQuizzes = async (req, res) => {
  try {
    const cacheKey = req.user.role === "admin" ? "quizzes:all" : "quizzes:active"

    // Try cache first
    const cached = await redis.get(cacheKey)
    if (cached) {
      return res.json(JSON.parse(cached))
    }

    const filter = req.user.role === "admin" ? {} : { isActive: true }
    const quizzes = await Quiz.find(filter).populate("createdBy", "name email").sort({ createdAt: -1 })

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(quizzes))

    res.json(quizzes)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getQuizById = async (req, res) => {
  try {
    const cacheKey = `quiz:${req.params.id}`

    // Try cache first
    const cached = await redis.get(cacheKey)
    if (cached) {
      return res.json(JSON.parse(cached))
    }

    const quiz = await Quiz.findById(req.params.id).populate("createdBy", "name email")

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" })
    }

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(quiz))

    res.json(quiz)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createQuiz = async (req, res) => {
  try {
    const { title, description, timeLimit } = req.body

    const quiz = await Quiz.create({
      title,
      description,
      timeLimit,
      createdBy: req.user._id,
    })

    // Clear cache
    await redis.del("quizzes:all", "quizzes:active")

    res.status(201).json(quiz)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateQuiz = async (req, res) => {
  try {
    const { title, description, timeLimit, isActive } = req.body

    const quiz = await Quiz.findById(req.params.id)

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" })
    }

    quiz.title = title || quiz.title
    quiz.description = description || quiz.description
    quiz.timeLimit = timeLimit !== undefined ? timeLimit : quiz.timeLimit
    quiz.isActive = isActive !== undefined ? isActive : quiz.isActive

    const updatedQuiz = await quiz.save()

    // Clear cache
    await redis.del("quizzes:all", "quizzes:active", `quiz:${req.params.id}`)

    res.json(updatedQuiz)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" })
    }

    // Delete all questions related to this quiz
    await Question.deleteMany({ quiz: req.params.id })

    await quiz.deleteOne()

    // Clear cache
    await redis.del("quizzes:all", "quizzes:active", `quiz:${req.params.id}`)

    res.json({ message: "Quiz deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
