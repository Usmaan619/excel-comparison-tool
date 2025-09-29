"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { GitCompare, Loader2, AlertCircle } from "lucide-react"

interface ComparisonTriggerProps {
  file1: File | null
  file2: File | null
  onComparisonComplete: (result: any) => void
}

export function ComparisonTrigger({ file1, file2, onComparisonComplete }: ComparisonTriggerProps) {
  const [isComparing, setIsComparing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleCompare = async () => {
    if (!file1 || !file2) {
      setError("Please upload both files before comparing")
      return
    }

    setIsComparing(true)
    setProgress(0)
    setError(null)

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev
          return prev + Math.random() * 20
        })
      }, 200)

      const formData = new FormData()
      formData.append("file1", file1)
      formData.append("file2", file2)

      const response = await fetch("/api/compare", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        throw new Error("Comparison failed")
      }

      const result = await response.json()
      onComparisonComplete(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred during comparison")
    } finally {
      setIsComparing(false)
      setProgress(0)
    }
  }

  const canCompare = file1 && file2 && !isComparing

  return (
    <Card className="border-border bg-card">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              {isComparing ? (
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              ) : (
                <GitCompare className="h-6 w-6 text-primary" />
              )}
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              {isComparing ? "Comparing Files..." : "Ready to Compare"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isComparing
                ? "Analyzing differences and generating insights"
                : "Upload both files and click compare to start analysis"}
            </p>
          </div>

          {isComparing && (
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-center text-muted-foreground">
                {progress < 30 && "Parsing files..."}
                {progress >= 30 && progress < 70 && "Analyzing data structure..."}
                {progress >= 70 && progress < 90 && "Identifying differences..."}
                {progress >= 90 && "Generating report..."}
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <Button onClick={handleCompare} disabled={!canCompare} className="w-full" size="lg">
            {isComparing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Comparing Files...
              </>
            ) : (
              <>
                <GitCompare className="h-4 w-4 mr-2" />
                Compare Files
              </>
            )}
          </Button>

          {!file1 || !file2 ? (
            <p className="text-xs text-center text-muted-foreground">
              {!file1 && !file2 && "Upload both files to enable comparison"}
              {file1 && !file2 && "Upload the second file to compare"}
              {!file1 && file2 && "Upload the first file to compare"}
            </p>
          ) : (
            <div className="text-xs text-center text-muted-foreground space-y-1">
              <p>Files ready:</p>
              <p className="font-medium">
                {file1.name} vs {file2.name}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
