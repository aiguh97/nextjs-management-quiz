"use client"

import { CheckCircle2, XCircle, Home, Clock } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface Quiz {
  id: number
  title: string
}

interface QuizResultProps {
  quiz: Quiz
  score: number
  totalQuestions: number
  timeUp?: boolean
}

export function QuizResult({ quiz, score, totalQuestions, timeUp }: QuizResultProps) {
  const percentage = (score / totalQuestions) * 100
  const passed = percentage >= 60

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            {passed ? (
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-10 h-10 text-destructive" />
              </div>
            )}
          </div>
          <CardTitle className="text-2xl">
            {timeUp ? "Time's Up!" : passed ? "Congratulations!" : "Quiz Complete"}
          </CardTitle>
          <p className="text-muted-foreground mt-2">{quiz.title}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {timeUp && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              <Clock className="h-4 w-4" />
              <span>The quiz was automatically submitted when time ran out</span>
            </div>
          )}

          <div className="text-center">
            <div className="text-5xl font-bold text-foreground mb-2">
              {score}/{totalQuestions}
            </div>
            <p className="text-muted-foreground">Correct Answers</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Score</span>
              <span className="font-medium">{percentage.toFixed(0)}%</span>
            </div>
            <Progress value={percentage} className="h-3" />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="text-center p-3 rounded-lg bg-success/10">
              <div className="text-2xl font-bold text-success">{score}</div>
              <div className="text-xs text-muted-foreground">Correct</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-destructive/10">
              <div className="text-2xl font-bold text-destructive">{totalQuestions - score}</div>
              <div className="text-xs text-muted-foreground">Incorrect</div>
            </div>
          </div>

          <Button className="w-full" onClick={() => (window.location.href = "/quiz")}>
            <Home className="mr-2 h-4 w-4" />
            Back to Quizzes
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
