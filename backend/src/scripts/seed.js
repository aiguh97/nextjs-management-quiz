import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import dotenv from "dotenv"
import User from "../models/User.js"
import Quiz from "../models/Quiz.js"
import Question from "../models/Question.js"

dotenv.config()

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("MongoDB Connected")

    // Clear existing data
    await User.deleteMany()
    await Quiz.deleteMany()
    await Question.deleteMany()

    // Create admin user
    const adminPassword = await bcrypt.hash("admin123", 10)
    const admin = await User.create({
      name: "Admin",
      email: "admin@quiz.com",
      password: adminPassword,
      role: "admin",
    })

    // Create regular user
    const userPassword = await bcrypt.hash("user123", 10)
    const user = await User.create({
      name: "Test User",
      email: "user@quiz.com",
      password: userPassword,
      role: "user",
    })

    // Create sample quiz
    const quiz = await Quiz.create({
      title: "JavaScript Basics",
      description: "Test your knowledge of JavaScript fundamentals",
      timeLimit: 300,
      isActive: true,
      createdBy: admin._id,
    })

    // Create sample questions
    await Question.create([
      {
        quiz: quiz._id,
        questionText: "What is JavaScript?",
        questionType: "text",
        answers: [
          { text: "A programming language", isCorrect: true },
          { text: "A type of coffee", isCorrect: false },
          { text: "A framework", isCorrect: false },
          { text: "A database", isCorrect: false },
        ],
        order: 0,
      },
      {
        quiz: quiz._id,
        questionText: "Which keyword is used to declare a variable in JavaScript?",
        questionType: "text",
        answers: [
          { text: "var", isCorrect: true },
          { text: "variable", isCorrect: false },
          { text: "v", isCorrect: false },
          { text: "declare", isCorrect: false },
        ],
        order: 1,
      },
    ])

    console.log("Database seeded successfully")
    console.log("Admin: admin@quiz.com / admin123")
    console.log("User: user@quiz.com / user123")

    process.exit()
  } catch (error) {
    console.error("Error seeding database:", error)
    process.exit(1)
  }
}

seedDatabase()
