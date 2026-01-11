import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
    const { quizId, questionText, questionType, mediaUrl, answers } = await request.json()

    if (!quizId || !questionType) {
      return NextResponse.json({ error: "Quiz ID and question type are required" }, { status: 400 })
    }

    // Get the next order number
    const orderResult = await sql`
      SELECT COALESCE(MAX(order_number), 0) + 1 as next_order
      FROM questions
      WHERE quiz_id = ${quizId}
    `
    const nextOrder = orderResult[0].next_order

    // Create question
    const questionResult = await sql`
      INSERT INTO questions (quiz_id, question_text, question_type, media_url, order_number)
      VALUES (${quizId}, ${questionText || null}, ${questionType}, ${mediaUrl || null}, ${nextOrder})
      RETURNING *
    `

    const question = questionResult[0]

    // Create answers if provided
    if (answers && answers.length > 0) {
      for (const answer of answers) {
        await sql`
          INSERT INTO answers (question_id, answer_text, is_correct)
          VALUES (${question.id}, ${answer.text}, ${answer.isCorrect})
        `
      }
    }

    return NextResponse.json({ question })
  } catch (error) {
    console.error("[v0] Create question error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
