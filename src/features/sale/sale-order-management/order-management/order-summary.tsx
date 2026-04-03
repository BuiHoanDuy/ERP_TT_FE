"use client";

import { Card, CardContent } from "@/components/ui/card";
import { SummaryOrders } from "@/types/order";

interface OrderSummaryProps {
  summaryData?: SummaryOrders;
  isLoading?: boolean;
  error?: any;
}

export function OrderSummary({
  summaryData,
  isLoading = false,
  error,
}: OrderSummaryProps) {
  const statusConfig = [
    {
      status: "PLD",
      label: "Chờ duyệt",
      color: "bg-gray-100 text-blue-600",
    },
    {
      status: "PND",
      label: "Chờ thanh toán",
      color: "bg-gray-100 text-blue-600",
    },
    {
      status: "PACK",
      label: "Chờ đóng gói",
      color: "bg-gray-100 text-blue-600",
    },
    {
      status: "WFP",
      label: "Chờ lấy hàng",
      color: "bg-gray-100 text-blue-600",
    },
    {
      status: "SHP",
      label: "Đang giao hàng",
      color: "bg-gray-100 text-blue-600",
    },
    {
      status: "PKD",
      label: "Đã đóng gói",
      color: "bg-gray-100 text-blue-600",
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-start bg-gray-100 h-20 grid items-center">
          <h1 className="text-xl font-bold text-gray-900 pl-4">
            DANH SÁCH ĐƠN HÀNG
          </h1>
          <p className="text-sm text-gray-600 pl-4">Đang tải dữ liệu...</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border border-gray-200">
          {[...Array(6)].map((_, index) => (
            <Card
              key={index}
              className="border border-gray-200 shadow-sm hover:shadow-md transition rounded-none h-24 flex items-center justify-center"
            >
              <CardContent className="p-0 flex flex-col items-center justify-center text-center">
                <div className="animate-pulse bg-gray-200 h-4 w-16 mb-2"></div>
                <div className="animate-pulse bg-gray-200 h-6 w-20"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex justify-start bg-gray-100 h-20 grid items-center">
          <h1 className="text-xl font-bold text-gray-900 pl-4">
            DANH SÁCH ĐƠN HÀNG
          </h1>
          <p className="text-sm text-red-600 pl-4">Lỗi khi tải dữ liệu</p>
        </div>
      </div>
    );
  }

  const month = summaryData?.month || new Date().getMonth() + 1;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-start bg-gray-100 h-20 grid items-center">
        <h1 className="text-xl font-bold text-gray-900 pl-4">
          DANH SÁCH ĐƠN HÀNG
        </h1>
        <p className="text-sm text-gray-600 pl-4">Đây là danh sách đơn hàng</p>
      </div>

      {/* Title với tháng */}
      <div className="flex items-center justify-start gap-2">
        <h2 className="text-lg font-semibold">
          ĐƠN HÀNG CẦN XỬ LÝ THÁNG {month}
        </h2>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {statusConfig.map((config) => {
          const statusData = summaryData?.totalAmount?.find(
            (item) => item.status === config.status
          );

          const amountVND = statusData?.amountVND || 0;
          const amountUSD = statusData?.amountUSD || 0;
          const quantityOrder = statusData?.quantityOrder || 0;

          return (
            <Card
              key={config.status}
              className="border border-gray-200 shadow-sm hover:shadow-md transition rounded-none h-24 flex flex-col"
            >
              {/* Title cố định */}
              <div className="flex flex-col items-center justify-center gap-1 p-2 flex-shrink-0 pt-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    {config.label}
                  </span>
                  <span
                    className={`text-[11px] ${config.color} px-2 py-0.5 rounded-full font-semibold`}
                  >
                    {quantityOrder}
                  </span>
                </div>

                {/* Số tiền hiển thị ngay dưới label */}
                <div className="text-xs font-bold text-gray-900 space-y-1 text-center">
                  {amountVND > 0 && (
                    <div>{amountVND.toLocaleString("vi-VN")} VNĐ</div>
                  )}
                  {amountUSD > 0 && (
                    <div>{amountUSD.toLocaleString("vi-VN")} USD</div>
                  )}
                  {amountVND === 0 && amountUSD === 0 && <div>0 VNĐ</div>}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
