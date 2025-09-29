"use client"

import { useState } from "react"
import { FileUploadArea } from "@/components/file-upload-area"
import { DashboardHeader } from "@/components/dashboard-header"
import { RecentComparisons } from "@/components/recent-comparisons"
import { ComparisonTrigger } from "@/components/comparison-trigger"
import { ComparisonResults } from "@/components/comparison-results"

export default function DashboardPage() {
  const [file1, setFile1] = useState<File | null>(null)
  const [file2, setFile2] = useState<File | null>(null)
  const [comparisonResult, setComparisonResult] = useState<any>(null)

  const handleFileUpload = (file: File, fileType: "primary" | "secondary") => {
    if (fileType === "primary") {
      setFile1(file)
    } else {
      setFile2(file)
    }
    // Reset comparison result when files change
    setComparisonResult(null)
  }

  const handleComparisonComplete = (result: any) => {
    setComparisonResult(result)
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">File Comparison Dashboard</h1>
            <p className="text-muted-foreground">
              Upload your Excel and CSV files to start comparing data with advanced analytics.
            </p>
          </div>

          {/* File Upload Section */}
          <div className="grid lg:grid-cols-2 gap-8">
            <FileUploadArea
              title="Upload First File"
              description="Select your primary Excel or CSV file"
              acceptedTypes=".xlsx,.xls,.csv"
              fileType="primary"
              onFileUpload={(file) => handleFileUpload(file, "primary")}
              uploadedFile={file1}
            />
            <FileUploadArea
              title="Upload Second File"
              description="Select the file to compare against"
              acceptedTypes=".xlsx,.xls,.csv"
              fileType="secondary"
              onFileUpload={(file) => handleFileUpload(file, "secondary")}
              uploadedFile={file2}
            />
          </div>

          {/* Comparison Trigger */}
          <ComparisonTrigger file1={file1} file2={file2} onComparisonComplete={handleComparisonComplete} />

          {comparisonResult && (
            <ComparisonResults
              result={comparisonResult}
              file1Name={file1?.name || "File 1"}
              file2Name={file2?.name || "File 2"}
              onNewComparison={() => {
                setComparisonResult(null)
                setFile1(null)
                setFile2(null)
              }}
            />
          )}

          {!comparisonResult && <RecentComparisons />}
        </div>
      </main>
    </div>
  )
}
