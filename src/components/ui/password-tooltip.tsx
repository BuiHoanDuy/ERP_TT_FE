"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

export default function PasswordTooltip() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
      </TooltipTrigger>
      <TooltipContent
        side="right"
        sideOffset={6}
        className="max-w-[280px] break-words line-clamp-4 bg-blue-100 text-gray-800 "
      >
        Mật khẩu phải chứa ít nhất 8 ký tự, tối đa 128 ký tự, chứa ít nhất một
        chữ cái viết hoa, một chữ cái thường, một chữ số và 1 ký tự đặc biệt.
      </TooltipContent>
    </Tooltip>
  );
}
