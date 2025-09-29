"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Calendar, TrendingUp, Eye, Download } from "lucide-react"

const recentComparisons = [
  {
    id: 1,
    name: "Q4 Sales Data Comparison",
    files: ["sales_q4_2024.xlsx", "sales_q4_2023.xlsx"],
    date: "2024-01-15",
    status: "completed",
    differences: 247,
    similarity: 87,
  },
  {
    id: 2,
    name: "Employee Database Sync",
    files: ["employees_current.csv", "employees_backup.csv"],
    date: "2024-01-14",
    status: "completed",
    differences: 12,
    similarity: 98,
  },
  {
    id: 3,
    name: "Product Inventory Check",
    files: ["inventory_jan.xlsx", "inventory_dec.xlsx"],
    date: "2024-01-13",
    status: "processing",
    differences: null,
    similarity: null,
  },
]

export function RecentComparisons() {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Recent Comparisons
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentComparisons.map((comparison) => (
            <div
              key={comparison.id}
              className="flex items-center justify-between p-4 rounded-lg border border-border bg-accent/20 hover:bg-accent/40 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <FileText className="h-5 w-5 text-primary mt-0.5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-foreground">{comparison.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{comparison.files[0]}</span>
                    <span>vs</span>
                    <span>{comparison.files[1]}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{comparison.date}</span>
                    {comparison.status === "completed" && comparison.differences !== null && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {comparison.differences} differences
                        </span>
                        <span>•</span>
                        <span>{comparison.similarity}% similar</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={comparison.status === "completed" ? "default" : "secondary"} className="text-xs">
                  {comparison.status}
                </Badge>

                {comparison.status === "completed" && (
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {recentComparisons.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No comparisons yet</p>
              <p className="text-xs">Upload files above to get started</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
