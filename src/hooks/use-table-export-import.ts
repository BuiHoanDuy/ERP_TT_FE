import * as XLSX from "xlsx";
import { toast } from "sonner";

interface UseTableExportImportOptions<T = any> {
  fileName?: string;
  sheetName?: string;
  title?: string;
  onImportSuccess?: (data: T[]) => void;
  onImportError?: (error: Error) => void;
  onExportSuccess?: () => void;
  onExportError?: (error: Error) => void;
}

export function useTableExportImport<T extends Record<string, any>>(
  options: UseTableExportImportOptions<T> = {}
) {
  const {
    fileName = "export",
    sheetName = "Sheet1",
    title = "Data Export",
    onImportSuccess,
    onImportError,
    onExportSuccess,
    onExportError,
  } = options;

  const handleExport = (data: T[]) => {
    try {
      if (data.length === 0) {
        toast.error("No data to export");
        return;
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();

      // Get headers from the first data item
      const headers = Object.keys(data[0]).map(
        (key) => key.charAt(0).toUpperCase() + key.slice(1)
      );

      // Create worksheet data
      const worksheetData = [
        [title], // Title row
        [`Generated on: ${new Date().toLocaleString()}`], // Date row
        [""], // Empty row
        headers, // Headers row
        ...data.map((row) => Object.values(row)), // Data rows
      ];

      // Create worksheet
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

      // Set column widths
      const colWidths = headers.map((header) => ({
        wch: Math.max(header.length, 15), // Minimum width of 15 characters
      }));
      worksheet["!cols"] = colWidths;

      // Style the title
      worksheet["A1"] = {
        v: title,
        s: {
          font: { sz: 16, bold: true },
          alignment: { horizontal: "center" },
        },
      };

      // Style the date
      worksheet["A2"] = {
        v: `Generated on: ${new Date().toLocaleString()}`,
        s: {
          font: { sz: 12, italic: true },
          alignment: { horizontal: "center" },
        },
      };

      // Style the headers
      const headerRow = 3;
      headers.forEach((header, index) => {
        const cellRef = XLSX.utils.encode_cell({ r: headerRow, c: index });
        worksheet[cellRef] = {
          v: header,
          s: {
            font: { bold: true },
            fill: { fgColor: { rgb: "CCCCCC" } },
            alignment: { horizontal: "center" },
          },
        };
      });

      // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      // Generate buffer
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      // Convert to Blob
      const blob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Create download link
      if (typeof window === "undefined" || typeof document === "undefined")
        return;

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName}-${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Xuất dữ liệu thành công!");
      onExportSuccess?.();
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Xuất dữ liệu thất bại. Vui lòng thử lại.");
      onExportError?.(error as Error);
    }
  };

  const handleImport = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as T[];

          onImportSuccess?.(jsonData);
          toast.success("Import successful!");
        } catch (error) {
          console.error("Import processing failed:", error);
          toast.error("Failed to process import file.");
          onImportError?.(error as Error);
        }
      };
      reader.readAsBinaryString(file);
    } catch (error) {
      console.error("Import failed:", error);
      toast.error("Import failed. Please try again.");
      onImportError?.(error as Error);
    }
  };

  return {
    handleExport,
    handleImport,
  };
}
