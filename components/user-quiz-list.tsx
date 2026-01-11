"use client"

import { useState, useEffect } from "react"
import { PlayCircle, LogOut, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import { toast } from "sonner"
import { api } from "@/lib/api"

interface Quiz {
  _id: string
  title: string
  description: string
  timeLimit: number
}

export function UserQuizList() {
  const { user, logout } = useAuth()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadQuizzes()
  }, [])

  const loadQuizzes = async () => {
    try {
      const data = await api.getQuizzes()
      if (Array.isArray(data)) {
        setQuizzes(data)
      } else if (data && Array.isArray(data.quizzes)) {
        setQuizzes(data.quizzes)
      } else {
        setQuizzes([])
      }
    } catch (error) {
      console.error("[v0] Load quizzes error:", error)
      toast.error("Failed to load quizzes")
      setQuizzes([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading quizzes...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Available Quizzes</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {quizzes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No quizzes available at the moment</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <Card key={quiz._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-balance">{quiz.title}</CardTitle>
                  {quiz.description && <CardDescription className="text-pretty">{quiz.description}</CardDescription>}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    {quiz.timeLimit && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{Math.floor(quiz.timeLimit / 60)} minutes</span>
                      </div>
                    )}
                  </div>
                  <Button className="w-full" onClick={() => (window.location.href = `/quiz/${quiz._id}`)}>
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Start Quiz
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
