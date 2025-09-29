import { type NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

interface ComparisonResult {
  summary: {
    totalRows: { file1: number; file2: number };
    totalColumns: { file1: number; file2: number };
    matchingRows: number;
    differingRows: number;
    similarityPercentage: number;
  };
  differences: Array<{
    row: number;
    column: string;
    file1Value: any;
    file2Value: any;
    type: "added" | "removed" | "modified";
  }>;
  columnComparison: Array<{
    column: string;
    file1Present: boolean;
    file2Present: boolean;
    matchingValues: number;
    differentValues: number;
  }>;
}

// function parseFile(file: File): Promise<any[][]> {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = (e) => {
//       try {
//         const data = e.target?.result;
//         if (!data) throw new Error("No data found");

//         if (file.name.endsWith(".csv")) {
//           // Parse CSV
//           const text = data as string;
//           const rows = text
//             .split("\n")
//             .map((row) =>
//               row.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""))
//             );
//           resolve(rows.filter((row) => row.some((cell) => cell !== "")));
//         } else {
//           // Parse Excel
//           const workbook = XLSX.read(data, { type: "array" });
//           const sheetName = workbook.SheetNames[0];
//           const worksheet = workbook.Sheets[sheetName];
//           const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
//           resolve(jsonData as any[][]);
//         }
//       } catch (error) {
//         reject(error);
//       }
//     };

//     if (file.name.endsWith(".csv")) {
//       reader.readAsText(file);
//     } else {
//       reader.readAsArrayBuffer(file);
//     }
//   });
// }
async function parseFile(file: File): Promise<any[][]> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (file.name.endsWith(".csv")) {
    const text = buffer.toString("utf-8");
    const rows = text
      .split("\n")
      .map((row) =>
        row.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""))
      );
    return rows.filter((row) => row.some((cell) => cell !== ""));
  } else {
    // Parse Excel
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    return jsonData as any[][];
  }
}

function compareData(data1: any[][], data2: any[][]): ComparisonResult {
  const maxRows = Math.max(data1.length, data2.length);
  const maxCols = Math.max(
    Math.max(...data1.map((row) => row.length)),
    Math.max(...data2.map((row) => row.length))
  );

  const differences: ComparisonResult["differences"] = [];
  let matchingRows = 0;
  let differingRows = 0;

  // Get column headers (assuming first row contains headers)
  const headers1 = data1[0] || [];
  const headers2 = data2[0] || [];
  const allHeaders = Array.from(new Set([...headers1, ...headers2]));

  // Column comparison
  const columnComparison: ComparisonResult["columnComparison"] = allHeaders.map(
    (header) => {
      const col1Index = headers1.indexOf(header);
      const col2Index = headers2.indexOf(header);

      let matchingValues = 0;
      let differentValues = 0;

      if (col1Index !== -1 && col2Index !== -1) {
        // Compare values in this column
        for (let i = 1; i < maxRows; i++) {
          const val1 = data1[i]?.[col1Index];
          const val2 = data2[i]?.[col2Index];

          if (val1 === val2) {
            matchingValues++;
          } else {
            differentValues++;
          }
        }
      }

      return {
        column: header,
        file1Present: col1Index !== -1,
        file2Present: col2Index !== -1,
        matchingValues,
        differentValues,
      };
    }
  );

  // Row-by-row comparison
  for (let i = 0; i < maxRows; i++) {
    const row1 = data1[i] || [];
    const row2 = data2[i] || [];
    let rowHasDifferences = false;

    for (let j = 0; j < maxCols; j++) {
      const val1 = row1[j];
      const val2 = row2[j];
      const columnName = allHeaders[j] || `Column ${j + 1}`;

      if (val1 !== val2) {
        rowHasDifferences = true;
        let type: "added" | "removed" | "modified" = "modified";

        if (val1 === undefined || val1 === "") type = "added";
        else if (val2 === undefined || val2 === "") type = "removed";

        differences.push({
          row: i + 1,
          column: columnName,
          file1Value: val1,
          file2Value: val2,
          type,
        });
      }
    }

    if (rowHasDifferences) {
      differingRows++;
    } else if (i < Math.min(data1.length, data2.length)) {
      matchingRows++;
    }
  }

  const totalComparableRows = Math.min(data1.length, data2.length);
  const similarityPercentage =
    totalComparableRows > 0
      ? Math.round((matchingRows / totalComparableRows) * 100)
      : 0;

  return {
    summary: {
      totalRows: { file1: data1.length, file2: data2.length },
      totalColumns: { file1: headers1.length, file2: headers2.length },
      matchingRows,
      differingRows,
      similarityPercentage,
    },
    differences: differences.slice(0, 1000), // Limit to first 1000 differences
    columnComparison,
  };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file1 = formData.get("file1") as File;
    const file2 = formData.get("file2") as File;

    if (!file1 || !file2) {
      return NextResponse.json(
        { error: "Both files are required" },
        { status: 400 }
      );
    }

    const [data1, data2] = await Promise.all([
      parseFile(file1),
      parseFile(file2),
    ]);

    const result = compareData(data1, data2);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Comparison error:", error);
    return NextResponse.json(
      { error: "Failed to compare files" },
      { status: 500 }
    );
  }
}
