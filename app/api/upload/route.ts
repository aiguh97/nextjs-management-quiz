import { type NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const fileType = file.type
    const validImageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    const validAudioTypes = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg"]

    if (!validImageTypes.includes(fileType) && !validAudioTypes.includes(fileType)) {
      return NextResponse.json(
        { error: "Invalid file type. Only images and audio files are allowed." },
        { status: 400 },
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Maximum size is 10MB." }, { status: 400 })
    }

    // Convert file to base64 data URL for storage
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString("base64")
    const dataUrl = `data:${file.type};base64,${base64}`

    return NextResponse.json({
      url: dataUrl,
      type: validImageTypes.includes(fileType) ? "image" : "audio",
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
