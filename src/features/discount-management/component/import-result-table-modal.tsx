import React from "react";
import type { DiscountImportResult } from "@/types/discountExcel";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface ImportResultTableProps {
  results: DiscountImportResult[];
}

const ImportResultTable: React.FC<ImportResultTableProps> = ({ results }) => {
  return (
    <div className="overflow-x-auto">
      <Table className="w-full text-xs border-collapse min-w-[800px]">
        <TableHeader>
          <TableRow>
            <TableHead className="text-center px-1 py-2 w-8">STT</TableHead>
            <TableHead className="text-center px-1 py-2 w-24">
              Tên chiết khấu
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-20">
              Mã sản phẩm
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-16">Loại</TableHead>
            <TableHead className="text-center px-1 py-2 w-16">
              Giá trị
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-12">
              Số lượng tối thiểu
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-16">
              Ngày bắt đầu
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-16">
              Ngày kết thúc
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-16">
              Kết quả
            </TableHead>
            <TableHead className="text-center px-1 py-2 w-32">Lỗi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((row) => (
            <TableRow key={row.row}>
              <TableCell className="text-center align-top px-1 py-2">
                {row.row}
              </TableCell>
              <TableCell className="text-left align-top px-1 py-2">
                <div className="whitespace-normal break-words">{row.name}</div>
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                <div className="whitespace-normal break-words">
                  {row.productCode}
                </div>
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                <Badge variant="outline" className="text-xs px-1 py-0">
                  {row.discountType === "PERCENTAGE" ? "Phần trăm" : "Số tiền"}
                </Badge>
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                <div className="whitespace-normal break-words">
                  {row.discountType === "PERCENTAGE"
                    ? `${row.discountValue}%`
                    : `${row.discountValue.toLocaleString("vi-VN")} VNĐ`}
                </div>
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                {row.minQuantity}
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                <div className="whitespace-normal break-words">
                  {row.validFrom}
                </div>
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                <div className="whitespace-normal break-words">
                  {row.validTo}
                </div>
              </TableCell>
              <TableCell className="text-center align-top px-1 py-2">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                    row.success
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {row.success ? "Thành công" : "Thất bại"}
                </span>
              </TableCell>
              <TableCell className="text-left align-top px-1 py-2">
                {row.errors && row.errors.length > 0 ? (
                  <div className="whitespace-normal break-words text-xs text-red-600 leading-tight">
                    {row.errors.join("; ")}
                  </div>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ImportResultTable;
