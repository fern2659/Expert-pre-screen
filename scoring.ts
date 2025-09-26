import type { Question, Response } from "./types"

export interface ScoringResult {
  totalScore: number
  maxScore: number
  percentage: number
  breakdown: {
    completeness: number
    depth: number
    specificity: number
    relevance: number
  }
}

export function calculateScore(questions: Question[], responses: Response[]): ScoringResult {
  const responseMap = new Map(responses.map((r) => [r.questionId, r]))

  let totalScore = 0
  const maxScore = questions.length * 100 // 100 points per question

  let completenessScore = 0
  let depthScore = 0
  let specificityScore = 0
  let relevanceScore = 0

  questions.forEach((question) => {
    const response = responseMap.get(question.id)

    if (!response || !response.answer.trim()) {
      return // 0 points for unanswered questions
    }

    const answer = response.answer.trim()

    // Completeness (25 points): Did they answer?
    completenessScore += 25

    // Depth (25 points): Length and detail
    const wordCount = answer.split(/\s+/).length
    if (wordCount >= 50) depthScore += 25
    else if (wordCount >= 20) depthScore += 15
    else if (wordCount >= 10) depthScore += 10
    else depthScore += 5

    // Specificity (25 points): Numbers, dates, company names, technical terms
    let specificityPoints = 0
    if (/\d+/.test(answer)) specificityPoints += 8 // Contains numbers
    if (/\b(years?|months?|weeks?|days?)\b/i.test(answer)) specificityPoints += 5 // Time references
    if (/\b[A-Z][a-z]+ [A-Z][a-z]+\b/.test(answer)) specificityPoints += 7 // Proper nouns (companies, names)
    if (answer.length > 200) specificityPoints += 5 // Detailed response
    specificityScore += Math.min(specificityPoints, 25)

    // Relevance (25 points): Keywords related to expertise
    const expertiseKeywords = [
      "experience",
      "project",
      "team",
      "lead",
      "manage",
      "develop",
      "implement",
      "architecture",
      "design",
      "solution",
      "problem",
      "challenge",
      "result",
      "technology",
      "framework",
      "language",
      "tool",
      "methodology",
      "process",
    ]

    const keywordMatches = expertiseKeywords.filter((keyword) => answer.toLowerCase().includes(keyword)).length

    relevanceScore += Math.min(keywordMatches * 3, 25)

    totalScore += completenessScore + depthScore + specificityScore + relevanceScore
  })

  return {
    totalScore,
    maxScore,
    percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
    breakdown: {
      completeness: Math.round(completenessScore / questions.length),
      depth: Math.round(depthScore / questions.length),
      specificity: Math.round(specificityScore / questions.length),
      relevance: Math.round(relevanceScore / questions.length),
    },
  }
}

export function getScoreLabel(percentage: number): { label: string; color: string } {
  if (percentage >= 85) return { label: "Expert", color: "text-green-400" }
  if (percentage >= 70) return { label: "Proficient", color: "text-blue-400" }
  if (percentage >= 55) return { label: "Competent", color: "text-yellow-400" }
  if (percentage >= 40) return { label: "Developing", color: "text-orange-400" }
  return { label: "Novice", color: "text-red-400" }
}
