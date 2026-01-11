import QuizAttempt from "../models/QuizAttempt.js"
import Question from "../models/Question.js"

export const submitQuizAttempt = async (req, res) => {
  try {
    const { quizId, answers } = req.body

    // Get all questions for the quiz
    const questions = await Question.find({ quiz: quizId })

    // Calculate score
    const processedAnswers = []
    let correctCount = 0

    for (const answer of answers) {
      const question = questions.find((q) => q._id.toString() === answer.questionId)

      if (question) {
        const correctAnswer = question.answers.find((a) => a.isCorrect)
        const isCorrect = correctAnswer._id.toString() === answer.selectedAnswerId

        if (isCorrect) correctCount++

        processedAnswers.push({
          question: answer.questionId,
          selectedAnswer: answer.selectedAnswerId,
          isCorrect,
        })
      }
    }

    const score = (correctCount / questions.length) * 100

    const attempt = await QuizAttempt.create({
      quiz: quizId,
      user: req.user._id,
      answers: processedAnswers,
      score: Math.round(score),
      totalQuestions: questions.length,
    })

    res.status(201).json({
      _id: attempt._id,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      correctAnswers: correctCount,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getUserAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user._id })
      .populate("quiz", "title description")
      .sort({ createdAt: -1 })

    res.json(attempts)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getAttemptById = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.id)
      .populate("quiz", "title description")
      .populate("answers.question")

    if (!attempt) {
      return res.status(404).json({ message: "Attempt not found" })
    }

    // Check if user owns this attempt or is admin
    if (attempt.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" })
    }

    res.json(attempt)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
