"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, History, FileText } from "lucide-react";
import { productPrice } from "@/types/productPrice";

interface CellActionProps {
  data: productPrice;
  onHistory?: (data: productPrice) => void;
  onDetails?: (data: productPrice) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onHistory,
  onDetails,
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Mở menu</span>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onHistory?.(data)}>
          <History className="mr-2 h-4 w-4" />
          Lịch sử giá
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDetails?.(data)}>
          <FileText className="mr-2 h-4 w-4" />
          Chi tiết giá
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
