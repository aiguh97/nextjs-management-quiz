// API client for Express.js backend

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export class APIClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseURL}${endpoint}`

    const config: RequestInit = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      credentials: "include", // Important for cookies
    }

    const response = await fetch(url, config)

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Request failed" }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async register(email: string, password: string, name: string) {
    return this.request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    })
  }

  async logout() {
    return this.request("/api/auth/logout", {
      method: "POST",
    })
  }

  async getCurrentUser() {
    return this.request("/api/auth/me")
  }

  // Quiz endpoints
  async getQuizzes() {
    return this.request("/api/quizzes")
  }

  async getQuizById(id: string) {
    return this.request(`/api/quizzes/${id}`)
  }

  async createQuiz(data: { title: string; description: string; timeLimit: number }) {
    return this.request("/api/quizzes", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateQuiz(
    id: string,
    data: Partial<{ title: string; description: string; timeLimit: number; isActive: boolean }>,
  ) {
    return this.request(`/api/quizzes/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteQuiz(id: string) {
    return this.request(`/api/quizzes/${id}`, {
      method: "DELETE",
    })
  }

  // Question endpoints
  async getQuestionsByQuiz(quizId: string) {
    return this.request(`/api/questions/quiz/${quizId}`)
  }

  async createQuestion(data: {
    quizId: string
    questionText: string
    questionType: "text" | "image" | "audio"
    mediaUrl?: string
    answers: { text: string; isCorrect: boolean }[]
    order: number
  }) {
    // Transform quizId to quiz for backend
    const { quizId, ...rest } = data
    return this.request("/api/questions", {
      method: "POST",
      body: JSON.stringify({ quiz: quizId, ...rest }),
    })
  }

  async updateQuestion(
    id: string,
    data: Partial<{
      questionText: string
      questionType: "text" | "image" | "audio"
      mediaUrl?: string
      answers: { text: string; isCorrect: boolean }[]
    }>,
  ) {
    return this.request(`/api/questions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteQuestion(id: string) {
    return this.request(`/api/questions/${id}`, {
      method: "DELETE",
    })
  }

  // Quiz attempt endpoints
  async submitQuiz(data: {
    quizId: string
    answers: { questionId: string; selectedAnswerIndex: number }[]
    timeSpent: number
  }) {
    return this.request("/api/attempts/submit", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getAttemptHistory() {
    return this.request("/api/attempts/history")
  }

  async getQuizAttempts(quizId: string) {
    return this.request(`/api/attempts/quiz/${quizId}`)
  }

  async uploadFile(file: File) {
    const formData = new FormData()
    formData.append("file", file)

    const url = `${this.baseURL}/api/upload`
    const response = await fetch(url, {
      method: "POST",
      body: formData,
      credentials: "include",
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Upload failed" }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }
}

export const api = new APIClient(API_URL)
