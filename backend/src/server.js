import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import dotenv from "dotenv"
import { connectDatabase } from "./config/database.js"

// Routes
import authRoutes from "./routes/auth.routes.js"
import quizRoutes from "./routes/quiz.routes.js"
import questionRoutes from "./routes/question.routes.js"
import attemptRoutes from "./routes/attempt.routes.js"
import uploadRoutes from "./routes/upload.routes.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ extended: true, limit: "50mb" }))
app.use(cookieParser())

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/quizzes", quizRoutes)
app.use("/api/questions", questionRoutes)
app.use("/api/attempts", attemptRoutes)
app.use("/api/upload", uploadRoutes)

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase()

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error("Failed to start server:", error)
    process.exit(1)
  }
}

startServer()
