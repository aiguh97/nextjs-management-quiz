"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { Plus, Trash2, Upload, X } from "lucide-react"
import { api } from "@/lib/api"

const questionSchema = z.object({
  questionText: z.string().optional(),
  questionType: z.enum(["text", "image", "audio"]),
  mediaUrl: z.string().optional(),
})

type QuestionFormData = z.infer<typeof questionSchema>

interface AddQuestionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quizId: string
  onSuccess: () => void
}

interface Answer {
  text: string
  isCorrect: boolean
}

export function AddQuestionDialog({ open, onOpenChange, quizId, onSuccess }: AddQuestionDialogProps) {
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{ url: string; type: string; name: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [answers, setAnswers] = useState<Answer[]>([
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      questionType: "text",
    },
  })

  const questionType = watch("questionType")

  const addAnswer = () => {
    setAnswers([...answers, { text: "", isCorrect: false }])
  }

  const removeAnswer = (index: number) => {
    if (answers.length > 2) {
      setAnswers(answers.filter((_, i) => i !== index))
    }
  }

  const updateAnswerText = (index: number, text: string) => {
    const newAnswers = [...answers]
    newAnswers[index].text = text
    setAnswers(newAnswers)
  }

  const updateAnswerCorrect = (index: number, isCorrect: boolean) => {
    const newAnswers = [...answers]
    newAnswers[index].isCorrect = isCorrect
    setAnswers(newAnswers)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const data = await api.uploadFile(file)
      setUploadedFile({ url: data.url, type: data.type, name: file.name })
      setValue("mediaUrl", data.url)
      toast.success("File uploaded successfully")
    } catch (error) {
      console.error("[v0] Upload error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to upload file")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const removeUploadedFile = () => {
    setUploadedFile(null)
    setValue("mediaUrl", "")
  }

  const onSubmit = async (data: QuestionFormData) => {
    // Validate answers
    const validAnswers = answers.filter((a) => a.text.trim())
    if (validAnswers.length < 2) {
      toast.error("Please add at least 2 answers")
      return
    }

    if (!validAnswers.some((a) => a.isCorrect)) {
      toast.error("Please mark at least one answer as correct")
      return
    }

    if (questionType === "text" && !data.questionText?.trim()) {
      toast.error("Please enter question text")
      return
    }

    if ((questionType === "image" || questionType === "audio") && !data.mediaUrl?.trim()) {
      toast.error(`Please upload ${questionType} file or enter URL`)
      return
    }

    setLoading(true)
    try {
      const questionsData = await api.getQuestionsByQuiz(quizId)
      const order = Array.isArray(questionsData) ? questionsData.length + 1 : 1

      console.log("[v0] Creating question with answers:", validAnswers)

      await api.createQuestion({
        quizId,
        questionText: data.questionText || "",
        questionType: data.questionType,
        mediaUrl: data.mediaUrl,
        answers: validAnswers,
        order,
      })

      toast.success("Question added successfully")
      reset()
      setAnswers([
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ])
      setUploadedFile(null)
      onSuccess()
    } catch (error) {
      console.error("[v0] Create question error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to create question")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Question</DialogTitle>
          <DialogDescription>Create a multiple choice question with text, image, or audio</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-3">
            <Label>Question Type</Label>
            <RadioGroup
              value={questionType}
              onValueChange={(value) => {
                setValue("questionType", value as "text" | "image" | "audio")
                setUploadedFile(null)
                setValue("mediaUrl", "")
              }}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="text" id="text" />
                <Label htmlFor="text" className="font-normal cursor-pointer">
                  Text
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="image" id="image" />
                <Label htmlFor="image" className="font-normal cursor-pointer">
                  Image
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="audio" id="audio" />
                <Label htmlFor="audio" className="font-normal cursor-pointer">
                  Audio
                </Label>
              </div>
            </RadioGroup>
          </div>

          {questionType === "text" && (
            <div className="space-y-2">
              <Label htmlFor="questionText">Question Text</Label>
              <Textarea id="questionText" {...register("questionText")} placeholder="Enter your question" rows={3} />
            </div>
          )}

          {questionType === "image" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="questionText">Question Text (Optional)</Label>
                <Input id="questionText" {...register("questionText")} placeholder="Optional description" />
              </div>

              <div className="space-y-2">
                <Label>Image</Label>
                {uploadedFile?.type.startsWith("image") ? (
                  <div className="relative">
                    <img
                      src={uploadedFile.url || "/placeholder.svg"}
                      alt="Uploaded"
                      className="max-w-full rounded-lg border max-h-64 object-contain bg-muted"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removeUploadedFile}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {uploading ? "Uploading..." : "Upload Image"}
                    </Button>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">Or enter image URL:</p>
                <Input {...register("mediaUrl")} placeholder="https://example.com/image.jpg" type="url" />
              </div>
            </div>
          )}

          {questionType === "audio" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="questionText">Question Text (Optional)</Label>
                <Input id="questionText" {...register("questionText")} placeholder="Optional description" />
              </div>

              <div className="space-y-2">
                <Label>Audio File</Label>
                {uploadedFile?.type.startsWith("audio") ? (
                  <div className="space-y-2">
                    <audio controls className="w-full">
                      <source src={uploadedFile.url} />
                      Your browser does not support audio playback.
                    </audio>
                    <Button type="button" variant="outline" size="sm" onClick={removeUploadedFile}>
                      <X className="mr-2 h-4 w-4" />
                      Remove Audio
                    </Button>
                  </div>
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="audio-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {uploading ? "Uploading..." : "Upload Audio"}
                    </Button>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">Or enter audio URL:</p>
                <Input {...register("mediaUrl")} placeholder="https://example.com/audio.mp3" type="url" />
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Answer Options</Label>
              <Button type="button" variant="outline" size="sm" onClick={addAnswer}>
                <Plus className="mr-1 h-3 w-3" />
                Add Answer
              </Button>
            </div>

            <div className="space-y-2">
              {answers.map((answer, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <Checkbox
                    id={`correct-${index}`}
                    checked={answer.isCorrect}
                    onCheckedChange={(checked) => updateAnswerCorrect(index, checked as boolean)}
                    className="mt-3"
                  />
                  <div className="flex-1">
                    <Input
                      value={answer.text}
                      onChange={(e) => updateAnswerText(index, e.target.value)}
                      placeholder={`Answer ${index + 1}`}
                    />
                  </div>
                  {answers.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAnswer(index)}
                      className="mt-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <p className="text-xs text-muted-foreground">Check the box to mark the correct answer(s)</p>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Question"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
