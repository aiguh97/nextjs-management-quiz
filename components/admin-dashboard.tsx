"use client"

import { useState } from "react"
import { Plus, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"
import { CreateQuizDialog } from "@/components/create-quiz-dialog"
import { QuizList } from "@/components/quiz-list"

export function AdminDashboard() {
  const { user, logout } = useAuth()
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleQuizCreated = () => {
    setShowCreateDialog(false)
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Quiz Management</h2>
            <p className="text-sm text-muted-foreground">Create and manage your quizzes</p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Quiz
          </Button>
        </div>

        <QuizList key={refreshKey} onUpdate={() => setRefreshKey((prev) => prev + 1)} />

        <CreateQuizDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} onSuccess={handleQuizCreated} />
      </main>
    </div>
  )
}
