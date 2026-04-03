"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { X } from "lucide-react";

interface InventoryCheckModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: any;
}

const InventoryCheckModal: React.FC<InventoryCheckModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedColumns, setSelectedColumns] = useState("all");

  const mockInventoryData = [
    {
      sku: "200-000-001-000168",
      productName: "GIỎ TRÁI CÂY H734A",
      quantity: 1,
      retailPrice: 799000,
      wholesalePrice: 0,
      totalInventory: 173.694,
      totalAvailable: 173.194,
      phuLoiInventory: 65,
      phuLoiAvailable: 64.5,
      ngoQuyenInventory: 26.09,
      ngoQuyenAvailable: 26.09,
      lai1Inventory: 19.58,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">
              Kiểm tra tồn kho
            </DialogTitle>
            <div className="flex items-center gap-3">
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả chi nhánh (5)</SelectItem>
                  <SelectItem value="phu-loi">Phú Lợi</SelectItem>
                  <SelectItem value="ngo-quyen">Ngô Quyền</SelectItem>
                  <SelectItem value="lai-1">Lái 1</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={selectedColumns}
                onValueChange={setSelectedColumns}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Cột hiển thị</SelectItem>
                  <SelectItem value="basic">Cơ bản</SelectItem>
                  <SelectItem value="detailed">Chi tiết</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">Mã SKU</TableHead>
                  <TableHead className="w-48">Tên sản phẩm</TableHead>
                  <TableHead className="w-20">Số lượng</TableHead>
                  <TableHead colSpan={2} className="text-center">
                    Chính sách giá
                  </TableHead>
                  <TableHead colSpan={2} className="text-center">
                    Tổng kho
                  </TableHead>
                  <TableHead colSpan={2} className="text-center">
                    Phú Lợi
                  </TableHead>
                  <TableHead colSpan={2} className="text-center">
                    Ngô Quyền
                  </TableHead>
                  <TableHead className="text-center">Lái 1</TableHead>
                </TableRow>
                <TableRow>
                  <TableHead></TableHead>
                  <TableHead></TableHead>
                  <TableHead></TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Giá bán lẻ
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Giá bán buôn
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Tồn kho
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Có thể bán
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Tồn kho
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Có thể bán
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Tồn kho
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Có thể bán
                  </TableHead>
                  <TableHead className="text-center text-sm font-normal">
                    Tồn kho
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockInventoryData.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono text-sm">
                      {item.sku}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.productName}
                    </TableCell>
                    <TableCell className="text-center">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.retailPrice.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.wholesalePrice.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.totalInventory.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.totalAvailable.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.phuLoiInventory.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.phuLoiAvailable.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.ngoQuyenInventory.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.ngoQuyenAvailable.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.lai1Inventory.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Thoát
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InventoryCheckModal;
