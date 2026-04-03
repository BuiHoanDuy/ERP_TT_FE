// src/components/modal/ImportResultTable.tsx
import React from "react";
import type { UserImportResult } from "@/types/userExcel";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

interface ImportResultTableProps {
  results: UserImportResult[];
}

const ImportResultTable: React.FC<ImportResultTableProps> = ({ results }) => {
  return (
    <Table className="w-full text-xs md:text-sm border-collapse">
      <TableHeader>
        <TableRow>
          <TableHead className="text-center px-3 py-2">STT</TableHead>
          <TableHead className="text-center px-3 py-2">Tên đăng nhập</TableHead>
          <TableHead className="text-center px-3 py-2">Email</TableHead>
          <TableHead className="text-center px-3 py-2">Kết quả</TableHead>
          <TableHead className="text-center px-3 py-2">Lỗi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((row) => (
          <TableRow key={row.row}>
            <TableCell className="text-center align-top truncate max-w-[40px] px-3 py-2">
              {row.row}
            </TableCell>
            <TableCell className="text-left align-top truncate max-w-[200px] px-3 py-2">
              {row.userName}
            </TableCell>
            <TableCell className="text-left align-top truncate max-w-[200px] px-3 py-2">
              {row.email}
            </TableCell>
            <TableCell className="text-center align-top w-24 px-3 py-2">
              <span
                className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${row.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
              >
                {row.success ? "Thành công" : "Thất bại"}
              </span>
            </TableCell>
            <TableCell className="text-left align-top break-words whitespace-normal text-xs text-red-600 leading-snug md:max-w-[220px] px-3 py-2">
              {row.errors && row.errors.length > 0
                ? row.errors.join("; ")
                : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default ImportResultTable;
