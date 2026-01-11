import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { requireAdmin, getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let quizzes
    if (user.role === "admin") {
      quizzes = await sql`
        SELECT q.*, u.name as creator_name,
          (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as question_count
        FROM quizzes q
        LEFT JOIN users u ON q.created_by = u.id
        ORDER BY q.created_at DESC
      `
    } else {
      quizzes = await sql`
        SELECT q.id, q.title, q.description, q.time_limit,
          (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as question_count
        FROM quizzes q
        WHERE q.is_active = true
        ORDER BY q.created_at DESC
      `
    }

    return NextResponse.json({ quizzes })
  } catch (error) {
    console.error("[v0] Get quizzes error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin()
    const { title, description, timeLimit } = await request.json()

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO quizzes (title, description, time_limit, created_by)
      VALUES (${title}, ${description || null}, ${timeLimit || null}, ${user.id})
      RETURNING *
    `

    return NextResponse.json({ quiz: result[0] })
  } catch (error) {
    console.error("[v0] Create quiz error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
