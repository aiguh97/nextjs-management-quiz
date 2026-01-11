"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import { AddQuestionDialog } from "@/components/add-question-dialog"
import { QuestionCard } from "@/components/question-card"
import { api } from "@/lib/api"

interface Question {
  _id: string
  questionText: string
  questionType: string
  mediaUrl: string | null
  order: number
  answers: Array<{
    text: string
    isCorrect: boolean
  }>
}

interface Quiz {
  _id: string
  title: string
  description: string
}

export function QuizEditor({ quizId }: { quizId: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)

  useEffect(() => {
    loadQuiz()
  }, [quizId])

  const loadQuiz = async () => {
    try {
      const quizData = await api.getQuizById(quizId)
      setQuiz(quizData)

      const questionsData = await api.getQuestionsByQuiz(quizId)
      if (Array.isArray(questionsData)) {
        setQuestions(questionsData)
      } else if (questionsData && Array.isArray(questionsData.questions)) {
        setQuestions(questionsData.questions)
      } else {
        setQuestions([])
      }
    } catch (error) {
      console.error("[v0] Load quiz error:", error)
      toast.error("Failed to load quiz")
    } finally {
      setLoading(false)
    }
  }

  const handleQuestionAdded = () => {
    setShowAddDialog(false)
    loadQuiz()
  }

  const handleQuestionDeleted = () => {
    loadQuiz()
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!quiz) {
    return <div className="min-h-screen flex items-center justify-center">Quiz not found</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => (window.location.href = "/admin")} className="mb-2">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <h1 className="text-2xl font-bold text-foreground">{quiz.title}</h1>
          {quiz.description && <p className="text-sm text-muted-foreground mt-1">{quiz.description}</p>}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Questions</h2>
            <p className="text-sm text-muted-foreground">{questions.length} question(s)</p>
          </div>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>

        {questions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No questions yet. Add your first question!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <QuestionCard key={question._id} question={question} index={index} onDelete={handleQuestionDeleted} />
            ))}
          </div>
        )}

        <AddQuestionDialog
          open={showAddDialog}
          onOpenChange={setShowAddDialog}
          quizId={quizId}
          onSuccess={handleQuestionAdded}
        />
      </main>
    </div>
  )
}
