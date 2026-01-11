"use client"

import { ImageIcon, Volume2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import AudioPlayer from "react-h5-audio-player"
import "react-h5-audio-player/lib/styles.css"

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

interface QuizQuestionProps {
  question: Question
  selectedAnswerIndex?: number
  onAnswer: (questionId: string, answerIndex: number) => void
  questionNumber: number
}

export function QuizQuestion({ question, selectedAnswerIndex, onAnswer, questionNumber }: QuizQuestionProps) {
  const answers = question.answers || []

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardContent className="pt-0 space-y-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-orange-500 text-white font-bold text-lg">
          {questionNumber}
        </div>

        {/* Question content */}
        <div className="space-y-4">
          {question.questionText && <p className="text-lg leading-relaxed">{question.questionText}</p>}

          {question.mediaUrl && (
            <div className="space-y-2">
              {question.questionType === "image" ? (
                <div className="relative">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <ImageIcon className="h-4 w-4" />
                    <span>Image Question</span>
                  </div>
                  <img
                    src={question.mediaUrl || "/placeholder.svg"}
                    alt="Question"
                    className="max-w-full rounded-lg border bg-muted"
                    onError={(e) => {
                      e.currentTarget.style.display = "none"
                      e.currentTarget.insertAdjacentHTML(
                        "afterend",
                        '<p class="text-sm text-muted-foreground p-4 border rounded-lg">Image not available</p>',
                      )
                    }}
                  />
                </div>
              ) : question.questionType === "audio" ? (
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Volume2 className="h-4 w-4" />
                    <span>Audio Question</span>
                  </div>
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

        <div className="space-y-3">
          {answers.map((answer, index) => {
            const isSelected = selectedAnswerIndex === index

            return (
              <div
                key={index}
                className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30 bg-background"
                }`}
                onClick={() => onAnswer(question._id, index)}
              >
                <Checkbox checked={isSelected} onCheckedChange={() => onAnswer(question._id, index)} />
                <Label className="flex-1 cursor-pointer leading-relaxed">{answer.text}</Label>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
