"use client"

import { useState, useCallback } from "react"
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle, Download, Trash2, Eye, EyeOff } from "lucide-react"
import * as XLSX from "xlsx"

const ExcelComparator = () => {
  const [file1, setFile1] = useState(null)
  const [file2, setFile2] = useState(null)
  const [data1, setData1] = useState(null)
  const [data2, setData2] = useState(null)
  const [comparison, setComparison] = useState(null)
  const [selectedSheet1, setSelectedSheet1] = useState("")
  const [selectedSheet2, setSelectedSheet2] = useState("")
  const [sheets1, setSheets1] = useState([])
  const [sheets2, setSheets2] = useState([])
  const [loading, setLoading] = useState(false)
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false)
  const [comparisonStats, setComparisonStats] = useState(null)

  const handleFileUpload = useCallback(async (file, fileNumber) => {
    if (!file) return

    setLoading(true)
    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: "array" })
      const sheetNames = workbook.SheetNames

      if (fileNumber === 1) {
        setFile1(file)
        setSheets1(sheetNames)
        setSelectedSheet1(sheetNames[0] || "")

        if (sheetNames[0]) {
          const worksheet = workbook.Sheets[sheetNames[0]]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" })
          setData1(jsonData)
        }
      } else {
        setFile2(file)
        setSheets2(sheetNames)
        setSelectedSheet2(sheetNames[0] || "")

        if (sheetNames[0]) {
          const worksheet = workbook.Sheets[sheetNames[0]]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" })
          setData2(jsonData)
        }
      }
    } catch (error) {
      console.error("Error reading file:", error)
      alert("Error reading Excel file. Please make sure it's a valid Excel file.")
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSheetChange = useCallback(
    async (sheetName, fileNumber) => {
      if (!sheetName) return

      setLoading(true)
      try {
        const file = fileNumber === 1 ? file1 : file2
        const arrayBuffer = await file.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: "array" })
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" })

        if (fileNumber === 1) {
          setSelectedSheet1(sheetName)
          setData1(jsonData)
        } else {
          setSelectedSheet2(sheetName)
          setData2(jsonData)
        }
      } catch (error) {
        console.error("Error reading sheet:", error)
      } finally {
        setLoading(false)
      }
    },
    [file1, file2],
  )

  const compareData = useCallback(() => {
    if (!data1 || !data2) return

    setLoading(true)
    const maxRows = Math.max(data1.length, data2.length)
    const maxCols = Math.max(Math.max(...data1.map((row) => row.length)), Math.max(...data2.map((row) => row.length)))

    const comparisonResult = []
    let differences = 0
    let matches = 0
    let totalCells = 0

    for (let i = 0; i < maxRows; i++) {
      const row = []
      const row1 = data1[i] || []
      const row2 = data2[i] || []

      for (let j = 0; j < maxCols; j++) {
        const cell1 = row1[j] || ""
        const cell2 = row2[j] || ""
        const isDifferent = String(cell1) !== String(cell2)

        if (isDifferent) differences++
        else matches++
        totalCells++

        row.push({
          value1: cell1,
          value2: cell2,
          isDifferent,
          isEmpty: cell1 === "" && cell2 === "",
        })
      }
      comparisonResult.push(row)
    }

    setComparison(comparisonResult)
    setComparisonStats({
      differences,
      matches,
      totalCells,
      accuracy: totalCells > 0 ? ((matches / totalCells) * 100).toFixed(2) : 0,
    })
    setLoading(false)
  }, [data1, data2])

  const exportComparison = () => {
    if (!comparison) return

    const exportData = []
    comparison.forEach((row, rowIndex) => {
      const exportRow = {}
      row.forEach((cell, colIndex) => {
        const colLetter = XLSX.utils.encode_col(colIndex)
        exportRow[`${colLetter}_File1`] = cell.value1
        exportRow[`${colLetter}_File2`] = cell.value2
        exportRow[`${colLetter}_Status`] = cell.isDifferent ? "DIFFERENT" : "SAME"
      })
      exportData.push(exportRow)
    })

    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Comparison")
    XLSX.writeFile(wb, "excel_comparison_result.xlsx")
  }

  const clearAll = () => {
    setFile1(null)
    setFile2(null)
    setData1(null)
    setData2(null)
    setComparison(null)
    setSelectedSheet1("")
    setSelectedSheet2("")
    setSheets1([])
    setSheets2([])
    setComparisonStats(null)
    setShowDifferencesOnly(false)
  }

  const getVisibleRows = () => {
    if (!comparison) return []
    if (!showDifferencesOnly) return comparison

    return comparison.filter((row) => row.some((cell) => cell.isDifferent && !cell.isEmpty))
  }

  const FileUploadCard = ({ fileNumber, file, sheets, selectedSheet, onFileUpload, onSheetChange }) => (
    <div className="bg-white rounded-xl shadow-lg border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors p-6">
      <div className="text-center">
        <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold mb-4">File {fileNumber}</h3>

        {!file ? (
          <div>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => onFileUpload(e.target.files[0], fileNumber)}
              className="hidden"
              id={`file-${fileNumber}`}
            />
            <label
              htmlFor={`file-${fileNumber}`}
              className="cursor-pointer inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Upload className="mr-2 h-4 w-4" />
              Choose Excel File
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center text-green-600">
              <CheckCircle className="mr-2 h-5 w-5" />
              <span className="font-medium">{file.name}</span>
            </div>

            {sheets.length > 1 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Sheet:</label>
                <select
                  value={selectedSheet}
                  onChange={(e) => onSheetChange(e.target.value, fileNumber)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {sheets.map((sheet) => (
                    <option key={sheet} value={sheet}>
                      {sheet}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Excel File Comparator</h1>
          <p className="text-xl text-gray-600">Compare two Excel files and identify differences</p>
        </div>

        {/* File Upload Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <FileUploadCard
            fileNumber={1}
            file={file1}
            sheets={sheets1}
            selectedSheet={selectedSheet1}
            onFileUpload={handleFileUpload}
            onSheetChange={handleSheetChange}
          />
          <FileUploadCard
            fileNumber={2}
            file={file2}
            sheets={sheets2}
            selectedSheet={selectedSheet2}
            onFileUpload={handleFileUpload}
            onSheetChange={handleSheetChange}
          />
        </div>

        {/* Action Buttons */}
        {file1 && file2 && (
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={compareData}
              disabled={loading}
              className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {loading ? "Comparing..." : "Compare Files"}
            </button>
            <button
              onClick={clearAll}
              className="flex items-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear All
            </button>
          </div>
        )}

        {/* Comparison Stats */}
        {comparisonStats && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-semibold mb-4">Comparison Results</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{comparisonStats.matches}</div>
                <div className="text-sm text-gray-600">Matches</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{comparisonStats.differences}</div>
                <div className="text-sm text-gray-600">Differences</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{comparisonStats.totalCells}</div>
                <div className="text-sm text-gray-600">Total Cells</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{comparisonStats.accuracy}%</div>
                <div className="text-sm text-gray-600">Accuracy</div>
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={() => setShowDifferencesOnly(!showDifferencesOnly)}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {showDifferencesOnly ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                {showDifferencesOnly ? "Show All Rows" : "Show Only Differences"}
              </button>
              <button
                onClick={exportComparison}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Results
              </button>
            </div>
          </div>
        )}

        {/* Comparison Table */}
        {comparison && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 bg-gray-50 border-b">
              <h3 className="text-lg font-semibold">Comparison View</h3>
              <p className="text-sm text-gray-600 mt-1">Red cells indicate differences between files</p>
            </div>

            <div className="overflow-auto max-h-96">
              <table className="w-full">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border">
                      Row
                    </th>
                    {comparison[0]?.map((_, colIndex) => (
                      <th
                        key={colIndex}
                        className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border"
                      >
                        {XLSX.utils.encode_col(colIndex)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getVisibleRows().map((row, rowIndex) => {
                    const actualRowIndex = showDifferencesOnly ? comparison.findIndex((r) => r === row) : rowIndex

                    return (
                      <tr key={actualRowIndex} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-sm font-medium text-gray-900 border bg-gray-50">
                          {actualRowIndex + 1}
                        </td>
                        {row.map((cell, colIndex) => (
                          <td
                            key={colIndex}
                            className={`px-3 py-2 text-sm border ${
                              cell.isDifferent && !cell.isEmpty ? "bg-red-100 text-red-900" : "text-gray-900"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="font-medium">
                                {String(cell.value1 || "").substring(0, 50)}
                                {String(cell.value1 || "").length > 50 && "..."}
                              </div>
                              {cell.isDifferent && (
                                <div className="text-xs text-gray-600 border-t pt-1">
                                  {String(cell.value2 || "").substring(0, 50)}
                                  {String(cell.value2 || "").length > 50 && "..."}
                                </div>
                              )}
                            </div>
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!file1 && !file2 && (
          <div className="bg-blue-50 rounded-xl p-6 mt-8">
            <div className="flex items-start">
              <AlertCircle className="flex-shrink-0 h-5 w-5 text-blue-600 mt-0.5 mr-3" />
              <div>
                <h4 className="text-blue-900 font-medium mb-2">How to use:</h4>
                <ul className="text-blue-800 space-y-1 text-sm">
                  <li>• Upload two Excel files (.xlsx, .xls, or .csv) using the upload buttons above</li>
                  <li>• Select sheets to compare if files have multiple sheets</li>
                  <li>• Click "Compare Files" to analyze differences</li>
                  <li>• View detailed comparison with highlighted differences</li>
                  <li>• Export comparison results as Excel file</li>
                  <li>• Use "Show Only Differences" to filter rows with changes</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ExcelComparator
