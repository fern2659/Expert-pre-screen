"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { PreScreen } from "@/lib/types"
import { getPreScreen } from "@/lib/storage"
import { calculateScore, getScoreLabel } from "@/lib/scoring"

interface ResultsPageProps {
  params: {
    id: string
  }
}

export default function ResultsPage({ params }: ResultsPageProps) {
  const router = useRouter()
  const [preScreen, setPreScreen] = useState<PreScreen | null>(null)
  const [showShareDialog, setShowShareDialog] = useState(false)

  useEffect(() => {
    const screen = getPreScreen(params.id)
    if (!screen) {
      router.push("/")
      return
    }
    if (screen.status !== "completed") {
      router.push(`/screen/${params.id}`)
      return
    }
    setPreScreen(screen)
  }, [params.id, router])

  const copyShareLink = () => {
    const url = `${window.location.origin}/screen/${params.id}`
    navigator.clipboard.writeText(url)
    setShowShareDialog(true)
    setTimeout(() => setShowShareDialog(false), 2000)
  }

  const exportResults = () => {
    if (!preScreen || !preScreen.responses) return

    const scoringResult = calculateScore(preScreen.questions, preScreen.responses)
    const scoreLabel = getScoreLabel(scoringResult.percentage)

    const exportData = {
      title: preScreen.title,
      description: preScreen.description,
      completedAt: preScreen.completedAt,
      score: {
        percentage: scoringResult.percentage,
        label: scoreLabel.label,
        breakdown: scoringResult.breakdown,
      },
      responses: preScreen.questions.map((question) => {
        const response = preScreen.responses?.find((r) => r.questionId === question.id)
        return {
          question: question.text,
          answer: response?.answer || "No answer provided",
          type: question.type,
        }
      }),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `expert-screening-results-${params.id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!preScreen || !preScreen.responses) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <span className="text-4xl mb-4 block">🧠</span>
          <p className="text-muted-foreground">Loading results...</p>
        </div>
      </div>
    )
  }

  const scoringResult = calculateScore(preScreen.questions, preScreen.responses)
  const scoreLabel = getScoreLabel(scoringResult.percentage)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  ← Dashboard
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <span className="text-xl">🧠</span>
                <h1 className="text-xl font-bold text-foreground">Assessment Results</h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={copyShareLink}>
                🔗 {showShareDialog ? "Copied!" : "Share"}
              </Button>
              <Button variant="outline" size="sm" onClick={exportResults}>
                📥 Export
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-8">
          {/* Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">{preScreen.title}</CardTitle>
                  <CardDescription>{preScreen.description}</CardDescription>
                </div>
                <Badge variant="secondary" className={`text-lg px-4 py-2 ${scoreLabel.color}`}>
                  {scoreLabel.label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Overall Score</span>
                      <span className="text-2xl font-bold text-primary">{scoringResult.percentage}%</span>
                    </div>
                    <Progress value={scoringResult.percentage} className="h-3" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <span>📅</span>
                      <span className="text-muted-foreground">
                        Completed:{" "}
                        {preScreen.completedAt ? new Date(preScreen.completedAt).toLocaleDateString() : "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>⏱️</span>
                      <span className="text-muted-foreground">{preScreen.questions.length} questions</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-medium">Score Breakdown</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Completeness</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={scoringResult.breakdown.completeness} className="w-20 h-2" />
                        <span className="text-sm font-medium w-8">{scoringResult.breakdown.completeness}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Depth</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={scoringResult.breakdown.depth} className="w-20 h-2" />
                        <span className="text-sm font-medium w-8">{scoringResult.breakdown.depth}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Specificity</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={scoringResult.breakdown.specificity} className="w-20 h-2" />
                        <span className="text-sm font-medium w-8">{scoringResult.breakdown.specificity}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Relevance</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={scoringResult.breakdown.relevance} className="w-20 h-2" />
                        <span className="text-sm font-medium w-8">{scoringResult.breakdown.relevance}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Responses */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Detailed Responses</h2>
            {preScreen.questions.map((question, index) => {
              const response = preScreen.responses?.find((r) => r.questionId === question.id)
              return (
                <Card key={question.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                    <CardDescription className="whitespace-pre-wrap">{question.text}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <h4 className="font-medium text-foreground mb-2">Response</h4>
                      <p className="text-foreground whitespace-pre-wrap">{response?.answer || "No answer provided"}</p>
                    </div>
                    {response?.answer && (
                      <div className="mt-4 flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>Word count: {response.answer.split(/\s+/).length}</span>
                        <span>
                          Answered: {response.timestamp ? new Date(response.timestamp).toLocaleString() : "N/A"}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center space-x-4">
            <Link href="/dashboard">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
            <Link href="/create">
              <Button>Create New Screen</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
