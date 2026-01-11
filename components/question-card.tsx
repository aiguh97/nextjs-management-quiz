"use client"

import { ImageIcon, Volume2, Type, Trash2, CheckCircle2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import AudioPlayer from "react-h5-audio-player"
import "react-h5-audio-player/lib/styles.css"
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

interface QuestionCardProps {
  question: Question
  index: number
  onDelete: () => void
}

export function QuestionCard({ question, index, onDelete }: QuestionCardProps) {
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this question?")) return

    try {
      await api.deleteQuestion(question._id)
      toast.success("Question deleted")
      onDelete()
    } catch (error) {
      console.error("Delete question error:", error)
      toast.error("Failed to delete question")
    }
  }

  const getIcon = () => {
    switch (question.questionType) {
      case "image":
        return <ImageIcon className="h-4 w-4" />
      case "audio":
        return <Volume2 className="h-4 w-4" />
      default:
        return <Type className="h-4 w-4" />
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
            {index + 1}
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="gap-1">
                    {getIcon()}
                    {question.questionType}
                  </Badge>
                </div>
                {question.questionText && <p className="text-foreground">{question.questionText}</p>}
                {question.mediaUrl && (
                  <div className="mt-2">
                    {question.questionType === "image" ? (
                      <img
                        src={question.mediaUrl || "/placeholder.svg"}
                        alt="Question"
                        className="max-w-md rounded-lg border"
                        onError={(e) => {
                          e.currentTarget.style.display = "none"
                          e.currentTarget.insertAdjacentHTML(
                            "afterend",
                            '<p class="text-sm text-muted-foreground">Image not available</p>',
                          )
                        }}
                      />
                    ) : question.questionType === "audio" ? (
                      <div className="max-w-md">
                        <AudioPlayer
                          src={question.mediaUrl}
                          showJumpControls={false}
                          customAdditionalControls={[]}
                          customVolumeControls={[]}
                          layout="horizontal-reverse"
                        />
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
              <Button variant="ghost" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-medium text-muted-foreground">Answers:</p>
              {question.answers.map((answer, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-2 p-2 rounded-md ${
                    answer.isCorrect ? "bg-success/10 text-success-foreground" : "bg-muted/50"
                  }`}
                >
                  {answer.isCorrect && <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />}
                  <span className="text-sm">{answer.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
