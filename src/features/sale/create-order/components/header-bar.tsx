"use client";

import React from "react";
import { Button } from "@/components/ui/button";

type HeaderBarProps = {
  title?: string;
  onExit?: () => void;
  onCreate?: () => void;
  createLabel?: string;
};

const HeaderBar: React.FC<HeaderBarProps> = ({
  title = "Tạo đơn hàng",
  onExit,
  onCreate,
  createLabel = "Tạo đơn hàng",
}) => {
  return (
    <div className="bg-blue-50 border-b border-blue-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" cursor={true} onClick={onExit}>
            Thoát
          </Button>
          <Button size="sm" variant="default" cursor={true} onClick={onCreate}>
            {createLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HeaderBar;
