"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  FileText,
  TrendingUp,
  Download,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  Minus,
  Edit,
} from "lucide-react"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ComparisonResultsProps {
  result: {
    summary: {
      totalRows: { file1: number; file2: number }
      totalColumns: { file1: number; file2: number }
      matchingRows: number
      differingRows: number
      similarityPercentage: number
    }
    differences: Array<{
      row: number
      column: string
      file1Value: any
      file2Value: any
      type: "added" | "removed" | "modified"
    }>
    columnComparison: Array<{
      column: string
      file1Present: boolean
      file2Present: boolean
      matchingValues: number
      differentValues: number
    }>
  }
  file1Name: string
  file2Name: string
  onNewComparison: () => void
}

export function ComparisonResults({ result, file1Name, file2Name, onNewComparison }: ComparisonResultsProps) {
  const [selectedTab, setSelectedTab] = useState("overview")

  const { summary, differences, columnComparison } = result

  const similarityData = [
    { name: "Matching", value: summary.matchingRows, color: "#22c55e" }, // Green for correct
    { name: "Different", value: summary.differingRows, color: "#ef4444" }, // Red for incorrect
  ]

  console.log('columnComparison: ', columnComparison);
  const columnData = columnComparison?.slice(0, 10).map((col) => {
  const trimmed = String(col?.column || "").trim(); // Ensures safe string
  return {
    name: trimmed.length > 15 ? trimmed.substring(0, 15) + "..." : trimmed,
    matching: col?.matchingValues ?? 0,
    different: col?.differentValues ?? 0,
  };
});


  const typeData = [
    { name: "Added", value: differences.filter((d) => d.type === "added").length, color: "#22c55e" }, // Green
    { name: "Removed", value: differences.filter((d) => d.type === "removed").length, color: "#ef4444" }, // Red
    { name: "Modified", value: differences.filter((d) => d.type === "modified").length, color: "#f59e0b" }, // Orange
  ]

  const totalCells = Math.max(
    summary.totalRows.file1 * summary.totalColumns.file1,
    summary.totalRows.file2 * summary.totalColumns.file2,
  )
  const matchingCells = Math.max(
    0,
    summary.matchingRows * Math.max(summary.totalColumns.file1, summary.totalColumns.file2) - differences.length,
  )
  const accuracyPercentage = totalCells > 0 ? Math.round((matchingCells / totalCells) * 100) : 0
  const errorPercentage = 100 - accuracyPercentage

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "added":
        return <Plus className="h-3 w-3 text-green-500" />
      case "removed":
        return <Minus className="h-3 w-3 text-red-500" />
      case "modified":
        return <Edit className="h-3 w-3 text-orange-500" />
      default:
        return null
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "added":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "removed":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "modified":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Comparison Results</h1>
          <p className="text-muted-foreground">
            {file1Name} vs {file2Name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button onClick={onNewComparison} size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            New Comparison
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Overall Match</p>
                <p className="text-2xl font-bold text-green-600">{summary.similarityPercentage}%</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Error Rate</p>
                <p className="text-2xl font-bold text-red-600">{errorPercentage}%</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Differences</p>
                <p className="text-2xl font-bold text-orange-600">{differences.length}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Correct Rows</p>
                <p className="text-2xl font-bold text-green-600">{summary.matchingRows}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Incorrect Rows</p>
                <p className="text-2xl font-bold text-red-600">{summary.differingRows}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="differences">Differences</TabsTrigger>
          <TabsTrigger value="columns">Columns</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Data Accuracy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={similarityData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {similarityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-4">
                  {similarityData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-muted-foreground">
                        {item.name}: {item.value} (
                        {item.name === "Matching" ? summary.similarityPercentage : errorPercentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Change Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={typeData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1f2937",
                          border: "1px solid #374151",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="value" fill="#6366f1" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">File Structure Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-foreground">{file1Name}</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Rows:</span>
                      <span className="text-sm font-medium">{summary.totalRows.file1}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Columns:</span>
                      <span className="text-sm font-medium">{summary.totalColumns.file1}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium text-foreground">{file2Name}</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Rows:</span>
                      <span className="text-sm font-medium">{summary.totalRows.file2}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Columns:</span>
                      <span className="text-sm font-medium">{summary.totalColumns.file2}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="differences" className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Detailed Differences ({differences.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-2">
                  {differences.slice(0, 100).map((diff, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-lg bg-accent/20 border border-border"
                    >
                      <div className="flex-shrink-0">{getTypeIcon(diff.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className={getTypeColor(diff.type)}>
                            {diff.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Row {diff.row}, Column {diff.column}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-muted-foreground">{file1Name}:</span>
                            <span
                              className={`ml-2 font-mono px-2 py-1 rounded ${
                                diff.type === "removed"
                                  ? "bg-red-500/20 text-red-400"
                                  : diff.type === "added"
                                    ? "bg-green-500/20 text-green-400"
                                    : "bg-orange-500/20 text-orange-400"
                              }`}
                            >
                              {diff.file1Value || "(empty)"}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">{file2Name}:</span>
                            <span
                              className={`ml-2 font-mono px-2 py-1 rounded ${
                                diff.type === "added"
                                  ? "bg-green-500/20 text-green-400"
                                  : diff.type === "removed"
                                    ? "bg-red-500/20 text-red-400"
                                    : "bg-orange-500/20 text-orange-400"
                              }`}
                            >
                              {diff.file2Value || "(empty)"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {differences.length > 100 && (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">
                        Showing first 100 differences. Export full report to see all {differences.length} differences.
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="columns" className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Column Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={columnData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="fill-muted-foreground" />
                    <YAxis className="fill-muted-foreground" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="matching" fill="#22c55e" name="Correct" />
                    <Bar dataKey="different" fill="#ef4444" name="Incorrect" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {columnComparison.map((col, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-accent/20 border border-border"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="font-medium text-foreground">{col?.column}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-muted-foreground">{col?.matchingValues} matching</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                          <span className="text-muted-foreground">{col?.differentValues} different</span>
                        </div>
                        <div className="flex gap-1">
                          {col?.file1Present && (
                            <Badge variant="outline" className="text-xs">
                              File 1
                            </Badge>
                          )}
                          {col?.file2Present && (
                            <Badge variant="outline" className="text-xs">
                              File 2
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="statistics" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Accuracy Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Cells Compared:</span>
                    <span className="text-sm font-medium">{totalCells}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Correct Cells:</span>
                    <span className="text-sm font-medium text-green-600">{matchingCells}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Incorrect Cells:</span>
                    <span className="text-sm font-medium text-red-600">{differences.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Data Accuracy:</span>
                    <span className="text-sm font-medium text-green-600">{accuracyPercentage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Error Rate:</span>
                    <span className="text-sm font-medium text-red-600">{errorPercentage}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Change Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Plus className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-muted-foreground">Added Values:</span>
                    </div>
                    <span className="text-sm font-medium text-green-600">
                      {differences.filter((d) => d.type === "added").length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Minus className="h-4 w-4 text-red-500" />
                      <span className="text-sm text-muted-foreground">Removed Values:</span>
                    </div>
                    <span className="text-sm font-medium text-red-600">
                      {differences.filter((d) => d.type === "removed").length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Edit className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-muted-foreground">Modified Values:</span>
                    </div>
                    <span className="text-sm font-medium text-yellow-600">
                      {differences.filter((d) => d.type === "modified").length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
