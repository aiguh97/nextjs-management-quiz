"use client"

import { useState, useEffect } from "react"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import { QuizQuestion } from "@/components/quiz-question"
import { QuizResult } from "@/components/quiz-result"
import { api } from "@/lib/api"

interface Question {
  _id: string
  questionText: string
  questionType: string
  mediaUrl: string | null
  answers: Array<{
    text: string
    isCorrect: boolean
  }>
}

interface Quiz {
  _id: string
  title: string
  description: string
  timeLimit: number
}

export function QuizTaker({ quizId }: { quizId: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [timeUp, setTimeUp] = useState(false)
  const [startTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(0)

  useEffect(() => {
    loadQuiz()
  }, [quizId])

  useEffect(() => {
    if (timeLeft <= 0 || submitted) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, submitted])

  const loadQuiz = async () => {
    try {
      const quizData = await api.getQuizById(quizId)
      setQuiz(quizData)
      if (quizData.timeLimit) {
        setTimeLeft(quizData.timeLimit)
      }

      const questionsData = await api.getQuestionsByQuiz(quizId)
      const questionsList = Array.isArray(questionsData) ? questionsData : questionsData.questions || []
      setQuestions(questionsList)
    } catch (error) {
      console.error("Load quiz error:", error)
      toast.error("Failed to load quiz")
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (questionId: string, answerIndex: number) => {
    setAnswers({ ...answers, [questionId]: answerIndex })
  }

  const goToQuestion = (index: number) => {
    setCurrentIndex(index)
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      if (!confirm("Anda belum menjawab semua soal. Kirim tetap?")) {
        return
      }
    }

    let correctCount = 0
    const submissionAnswers = questions.map((question) => {
      const selectedIndex = answers[question._id] ?? -1

      if (selectedIndex >= 0 && selectedIndex < question.answers.length) {
        const isCorrect = question.answers[selectedIndex].isCorrect
        if (isCorrect) correctCount++
      }

      return {
        questionId: question._id,
        selectedAnswerIndex: selectedIndex,
      }
    })

    setScore(correctCount)

    try {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000)

      await api.submitQuiz({
        quizId,
        answers: submissionAnswers,
        timeSpent,
      })

      toast.success("Quiz berhasil dikirim!")
    } catch (error) {
      console.error("Save attempt error:", error)
      toast.error("Gagal menyimpan jawaban")
    }

    setSubmitted(true)
  }

  const handleTimeUp = () => {
    setTimeUp(true)
    handleSubmit()
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading quiz...</p>
      </div>
    )
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Quiz not found or has no questions</p>
          <Button onClick={() => (window.location.href = "/quiz")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Quizzes
          </Button>
        </Card>
      </div>
    )
  }

  if (submitted) {
    return <QuizResult quiz={quiz} score={score} totalQuestions={questions.length} timeUp={timeUp} />
  }

  const currentQuestion = questions[currentIndex]

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex h-screen">
        {/* Main content area */}
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-8 max-w-4xl">
            <QuizQuestion
              question={currentQuestion}
              selectedAnswerIndex={answers[currentQuestion._id]}
              onAnswer={handleAnswer}
              questionNumber={currentIndex + 1}
            />

            {/* Navigation buttons */}
            <div className="flex gap-3 mt-8">
              <Button variant="outline" onClick={() => (window.location.href = "/quiz")} className="flex-shrink-0">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Exit
              </Button>
              <div className="flex gap-3 ml-auto">
                {currentIndex > 0 && (
                  <Button variant="outline" onClick={() => goToQuestion(currentIndex - 1)}>
                    Previous
                  </Button>
                )}
                {currentIndex < questions.length - 1 && (
                  <Button onClick={() => goToQuestion(currentIndex + 1)}>Next</Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="w-80 border-l bg-card overflow-y-auto">
          <div className="p-6 space-y-6 sticky top-0">
            {/* Timer */}
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Saatnya menyelesaikan tes</p>
              <p className="text-2xl font-bold tabular-nums">{formatTime(timeLeft)}</p>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <Button onClick={handleSubmit} className="w-full bg-primary hover:bg-primary/90">
                Kirim
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                Menyimpan
              </Button>
            </div>

            {/* Question grid */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm">{quiz.title}</h3>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((question, index) => {
                  const isAnswered = answers[question._id] !== undefined
                  const isCurrent = index === currentIndex

                  return (
                    <button
                      key={question._id}
                      onClick={() => goToQuestion(index)}
                      className={`aspect-square rounded-md border-2 text-sm font-medium transition-all ${
                        isCurrent
                          ? "border-primary bg-primary text-primary-foreground"
                          : isAnswered
                            ? "border-green-500 bg-green-500 text-white hover:bg-green-600"
                            : "border-border bg-background hover:border-primary/50"
                      }`}
                    >
                      {index + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
