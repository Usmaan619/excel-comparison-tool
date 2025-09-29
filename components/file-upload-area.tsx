"use client"

import { useState, useCallback, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, X, CheckCircle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUploadAreaProps {
  title: string
  description: string
  acceptedTypes: string
  fileType: "primary" | "secondary"
  onFileUpload?: (file: File) => void
  uploadedFile?: File | null
}

export function FileUploadArea({
  title,
  description,
  acceptedTypes,
  fileType,
  onFileUpload,
  uploadedFile: externalFile,
}: FileUploadAreaProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(externalFile || null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")

  // Sync with external file state
  useEffect(() => {
    setUploadedFile(externalFile || null)
  }, [externalFile])

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (file) {
        setUploadedFile(file)
        setIsUploading(true)
        setUploadStatus("idle")

        // Simulate upload progress
        let progress = 0
        const interval = setInterval(() => {
          progress += Math.random() * 30
          if (progress >= 100) {
            progress = 100
            clearInterval(interval)
            setIsUploading(false)
            setUploadStatus("success")
            onFileUpload?.(file)
          }
          setUploadProgress(progress)
        }, 200)
      }
    },
    [onFileUpload],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "text/csv": [".csv"],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
  })

  const removeFile = () => {
    setUploadedFile(null)
    setUploadProgress(0)
    setUploadStatus("idle")
    onFileUpload?.(null as any)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <Card className="border-border bg-card">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          {!uploadedFile ? (
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-accent/50",
              )}
            >
              <input {...getInputProps()} />
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Upload className="h-6 w-6 text-primary" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    {isDragActive ? "Drop your file here" : "Drag & drop your file here"}
                  </p>
                  <p className="text-xs text-muted-foreground">or click to browse files</p>
                </div>
                <div className="text-xs text-muted-foreground">
                  Supports: Excel (.xlsx, .xls) and CSV files
                  <br />
                  Maximum file size: 50MB
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50 border border-border">
                <div className="flex-shrink-0">
                  <FileText className="h-5 w-5 text-primary mt-0.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground truncate">{uploadedFile.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(uploadedFile.size)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {uploadStatus === "success" && <CheckCircle className="h-4 w-4 text-green-500" />}
                      {uploadStatus === "error" && <AlertCircle className="h-4 w-4 text-destructive" />}
                      <Button variant="ghost" size="sm" onClick={removeFile} className="h-6 w-6 p-0">
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {isUploading && (
                    <div className="mt-2">
                      <Progress value={uploadProgress} className="h-1" />
                      <p className="text-xs text-muted-foreground mt-1">Uploading... {Math.round(uploadProgress)}%</p>
                    </div>
                  )}

                  {uploadStatus === "success" && (
                    <p className="text-xs text-green-600 mt-1">File uploaded successfully</p>
                  )}
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => getRootProps().onClick?.({} as any)}
              >
                <Upload className="h-4 w-4 mr-2" />
                Replace File
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
