"use client"

import { useState, useEffect } from "react"
import { Edit, Trash2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { EditQuizDialog } from "@/components/edit-quiz-dialog"
import { api } from "@/lib/api"

interface Quiz {
  _id: string
  title: string
  description: string
  timeLimit: number
  isActive: boolean
  createdBy: any
}

interface QuizListProps {
  onUpdate: () => void
}

export function QuizList({ onUpdate }: QuizListProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null)

  useEffect(() => {
    loadQuizzes()
  }, [])

  const loadQuizzes = async () => {
    try {
      console.log("[v0] Loading quizzes...")
      const data = await api.getQuizzes()
      console.log("[v0] Quizzes response:", data)
      if (Array.isArray(data)) {
        setQuizzes(data)
      } else if (data && Array.isArray(data.quizzes)) {
        setQuizzes(data.quizzes)
      } else {
        setQuizzes([])
        console.error("[v0] Invalid quizzes data format:", data)
      }
    } catch (error) {
      console.error("[v0] Load quizzes error:", error)
      toast.error("Failed to load quizzes")
      setQuizzes([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return

    try {
      await api.deleteQuiz(id)
      toast.success("Quiz deleted successfully")
      loadQuizzes()
      onUpdate()
    } catch (error) {
      console.error("[v0] Delete quiz error:", error)
      toast.error("Failed to delete quiz")
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading quizzes...</div>
  }

  if (quizzes.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground mb-4">No quizzes yet. Create your first quiz!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {quizzes.map((quiz) => (
          <Card key={quiz._id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{quiz.title}</CardTitle>
                  {quiz.description && (
                    <CardDescription className="mt-1 line-clamp-2">{quiz.description}</CardDescription>
                  )}
                </div>
                <Badge variant={quiz.isActive ? "default" : "secondary"}>{quiz.isActive ? "Active" : "Inactive"}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {quiz.timeLimit && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Time Limit:</span>
                    <span className="font-medium">{Math.floor(quiz.timeLimit / 60)} min</span>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => (window.location.href = `/admin/quiz/${quiz._id}`)}
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Manage Questions
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditingQuiz(quiz)}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(quiz._id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {editingQuiz && (
        <EditQuizDialog
          quiz={editingQuiz}
          open={!!editingQuiz}
          onOpenChange={(open) => !open && setEditingQuiz(null)}
          onSuccess={() => {
            setEditingQuiz(null)
            loadQuizzes()
            onUpdate()
          }}
        />
      )}
    </>
  )
}
