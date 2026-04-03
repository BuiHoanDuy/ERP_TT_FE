"use client";

import { FilterIcon } from "lucide-react";

export default function QuotationsTabPage() {
  return (
    <div className="bg-gray-50">
      <div>
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
              <FilterIcon className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Tính năng báo giá đang được phát triển
            </h3>
            <p className="text-muted-foreground">
              Chúng tôi đang xây dựng tính năng quản lý báo giá cho khách hàng.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
