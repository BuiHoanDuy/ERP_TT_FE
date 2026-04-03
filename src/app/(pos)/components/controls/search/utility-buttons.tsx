import React from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { QrCode } from "lucide-react";

interface UtilityButtonsProps {
  onQrCodeClick?: () => void;
}

export default function UtilityButtons({ onQrCodeClick }: UtilityButtonsProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            variant="outline"
            className="h-8 w-8 border-white/60 bg-transparent text-white hover:bg-white/10"
            onClick={onQrCodeClick}
          >
            <QrCode className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Quét mã vạch</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
