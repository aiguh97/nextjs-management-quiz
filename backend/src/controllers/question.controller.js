import Question from "../models/Question.js"
import redis from "../config/redis.js"

export const getQuestionsByQuiz = async (req, res) => {
  try {
    const cacheKey = `questions:quiz:${req.params.quizId}`

    // Try cache first
    const cached = await redis.get(cacheKey)
    if (cached) {
      return res.json(JSON.parse(cached))
    }

    const questions = await Question.find({ quiz: req.params.quizId }).sort({
      order: 1,
    })

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(questions))

    res.json(questions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createQuestion = async (req, res) => {
  try {
    const { quiz, questionText, questionType, mediaUrl, answers } = req.body

    console.log("[v0] Creating question - received answers:", answers)

    const questionCount = await Question.countDocuments({ quiz })

    const question = await Question.create({
      quiz,
      questionText,
      questionType,
      mediaUrl,
      answers,
      order: questionCount,
    })

    console.log("[v0] Question created with answers:", question.answers)

    // Clear cache
    await redis.del(`questions:quiz:${quiz}`, `quiz:${quiz}`)

    res.status(201).json(question)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateQuestion = async (req, res) => {
  try {
    const { questionText, questionType, mediaUrl, answers } = req.body

    const question = await Question.findById(req.params.id)

    if (!question) {
      return res.status(404).json({ message: "Question not found" })
    }

    question.questionText = questionText || question.questionText
    question.questionType = questionType || question.questionType
    question.mediaUrl = mediaUrl !== undefined ? mediaUrl : question.mediaUrl
    question.answers = answers || question.answers

    const updatedQuestion = await question.save()

    // Clear cache
    await redis.del(`questions:quiz:${question.quiz}`, `quiz:${question.quiz}`)

    res.json(updatedQuestion)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)

    if (!question) {
      return res.status(404).json({ message: "Question not found" })
    }

    const quizId = question.quiz

    await question.deleteOne()

    // Clear cache
    await redis.del(`questions:quiz:${quizId}`, `quiz:${quizId}`)

    res.json({ message: "Question deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
