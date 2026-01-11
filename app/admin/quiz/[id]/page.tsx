"use client"

import { useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { QuizEditor } from "@/components/quiz-editor"

export default function QuizEditorPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/")
      } else if (user.role !== "admin") {
        router.push("/quiz")
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return null
  }

  return <QuizEditor quizId={id} />
}
