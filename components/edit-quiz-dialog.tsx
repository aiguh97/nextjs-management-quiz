"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { api } from "@/lib/api"

const quizSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  timeLimit: z.string().optional(),
  isActive: z.boolean(),
})

type QuizFormData = z.infer<typeof quizSchema>

interface Quiz {
  _id: string
  title: string
  description: string
  timeLimit: number
  isActive: boolean
}

interface EditQuizDialogProps {
  quiz: Quiz
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditQuizDialog({ quiz, open, onOpenChange, onSuccess }: EditQuizDialogProps) {
  const [loading, setLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: quiz.title,
      description: quiz.description || "",
      timeLimit: quiz.timeLimit ? String(Math.floor(quiz.timeLimit / 60)) : "",
      isActive: quiz.isActive,
    },
  })

  const isActive = watch("isActive")

  const onSubmit = async (data: QuizFormData) => {
    setLoading(true)
    try {
      await api.updateQuiz(quiz._id, {
        title: data.title,
        description: data.description,
        timeLimit: data.timeLimit ? Number.parseInt(data.timeLimit) * 60 : undefined,
        isActive: data.isActive,
      })

      toast.success("Quiz updated successfully")
      onSuccess()
    } catch (error) {
      console.error("[v0] Update quiz error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to update quiz")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Quiz</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Quiz Title</Label>
            <Input id="title" {...register("title")} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register("description")} rows={3} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
            <Input id="timeLimit" type="number" {...register("timeLimit")} />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="isActive">Active Status</Label>
            <Switch id="isActive" checked={isActive} onCheckedChange={(checked) => setValue("isActive", checked)} />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
