import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { requireAuth } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { quizId, score, totalQuestions } = await request.json()

    if (!quizId || score === undefined || !totalQuestions) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO quiz_attempts (quiz_id, user_id, score, total_questions)
      VALUES (${quizId}, ${user.id}, ${score}, ${totalQuestions})
      RETURNING *
    `

    return NextResponse.json({ attempt: result[0] })
  } catch (error) {
    console.error("[v0] Create quiz attempt error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const quizId = searchParams.get("quizId")

    let attempts
    if (quizId) {
      attempts = await sql`
        SELECT qa.*, q.title as quiz_title
        FROM quiz_attempts qa
        JOIN quizzes q ON qa.quiz_id = q.id
        WHERE qa.user_id = ${user.id} AND qa.quiz_id = ${quizId}
        ORDER BY qa.completed_at DESC
      `
    } else {
      attempts = await sql`
        SELECT qa.*, q.title as quiz_title
        FROM quiz_attempts qa
        JOIN quizzes q ON qa.quiz_id = q.id
        WHERE qa.user_id = ${user.id}
        ORDER BY qa.completed_at DESC
        LIMIT 10
      `
    }

    return NextResponse.json({ attempts })
  } catch (error) {
    console.error("[v0] Get quiz attempts error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
