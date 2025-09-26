export interface Question {
  id: string
  text: string
  type: "text" | "textarea" | "multiple-choice"
  options?: string[]
  required: boolean
}

export interface Response {
  questionId: string
  answer: string
  timestamp: Date
}

export interface PreScreen {
  id: string
  title: string
  description: string
  context: string
  questions: Question[]
  responses?: Response[]
  score?: number
  status: "draft" | "active" | "completed"
  createdAt: Date
  completedAt?: Date
}

export interface ExpertProfile {
  name: string
  email: string
  completedAt: Date
}
