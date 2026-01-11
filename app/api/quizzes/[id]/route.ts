import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { requireAdmin, getCurrentUser } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const quizzes = await sql`
      SELECT * FROM quizzes WHERE id = ${id}
    `

    if (quizzes.length === 0) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    const questions = await sql`
      SELECT * FROM questions WHERE quiz_id = ${id} ORDER BY order_number
    `

    const questionsWithAnswers = await Promise.all(
      questions.map(async (question) => {
        const answers = await sql`
          SELECT * FROM answers WHERE question_id = ${question.id}
        `
        return { ...question, answers }
      }),
    )

    return NextResponse.json({
      quiz: quizzes[0],
      questions: questionsWithAnswers,
    })
  } catch (error) {
    console.error("[v0] Get quiz error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await requireAdmin()
    const { title, description, timeLimit, isActive } = await request.json()

    const result = await sql`
      UPDATE quizzes
      SET title = ${title}, description = ${description || null},
          time_limit = ${timeLimit || null}, is_active = ${isActive},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    return NextResponse.json({ quiz: result[0] })
  } catch (error) {
    console.error("[v0] Update quiz error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await requireAdmin()

    await sql`DELETE FROM quizzes WHERE id = ${id}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete quiz error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
