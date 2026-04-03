"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import {
  X,
  Keyboard,
  Receipt,
  CreditCard,
  Search,
  User,
  Percent,
  Gift,
  Package,
  QrCode,
  Monitor,
  Printer,
  RotateCcw,
  Trash2,
  Home,
  ArrowUp,
  ArrowDown,
  ArrowRight,
} from "lucide-react";

interface ShortcutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  {
    category: "Thao tác trên đơn hàng",
    icon: Receipt,
    shortcuts: [
      { key: "F1", description: "Thanh toán đơn hàng", icon: CreditCard },
      { key: "F2", description: "Nhập tiền khách đưa", icon: Receipt },
      { key: "F3", description: "Tìm kiếm sản phẩm", icon: Search },
      { key: "F4", description: "Tìm kiếm khách hàng", icon: User },
      { key: "F6", description: "Nhập chiết khấu đơn hàng", icon: Percent },
      { key: "F7", description: "Chọn hình thức thanh toán", icon: CreditCard },
      { key: "F8", description: "Thêm khuyến mãi đơn hàng", icon: Gift },
      { key: "F9", description: "Thêm dịch vụ vào đơn hàng", icon: Package },
      {
        key: "F10",
        description: "Chuyển đổi các hình thức quét mã vạch",
        icon: QrCode,
      },
    ],
  },
  {
    category: "Thao tác chuyển đổi/ in đơn",
    icon: Printer,
    shortcuts: [
      {
        key: "F11",
        description: "Hiển thị chế độ toàn màn hình",
        icon: Monitor,
      },
      { key: "Alt + 1", description: "In đơn hàng trước", icon: Printer },
      {
        key: "Alt + X",
        description: "Đổi phương thức thanh toán",
        icon: RotateCcw,
      },
      {
        key: "Alt + 2",
        description: "Chuyển đổi qua lại giữa các đơn hàng",
        icon: RotateCcw,
      },
      { key: "Alt + 3", description: "Đóng đơn hàng đang thao tác", icon: X },
      {
        key: "Alt + 4",
        description: "Xóa toàn bộ sản phẩm trong đơn hàng đang thao tác",
        icon: Trash2,
      },
      { key: "Alt + 5", description: "Hỗ trợ chọn lô tự động", icon: Package },
    ],
  },
  {
    category: "Thao tác trên sản phẩm",
    icon: Package,
    shortcuts: [
      {
        key: "Tab",
        description: "Chuyển đổi vị trí con trỏ trên các ô",
        icon: ArrowRight,
      },
      {
        key: "Home",
        description: "Di chuyển con trỏ về ô số lượng",
        icon: Home,
      },
      {
        key: "Esc",
        description: "Ngắt thao tác thủ công trên ô số lượng sản phẩm",
        icon: X,
      },
      {
        key: "↑",
        description: "Tăng số lượng/Di chuyển lên các thuộc tính lựa chọn",
        icon: ArrowUp,
      },
      {
        key: "Enter",
        description: "Tại ô nhập số lượng, di chuyển xuống sản phẩm bên dưới",
        icon: ArrowDown,
      },
      {
        key: "↓",
        description: "Giảm số lượng/Di chuyển xuống các thuộc tính lựa chọn",
        icon: ArrowDown,
      },
      {
        key: "Shift",
        description: "Tại ô nhập số lượng, di chuyển lên sản phẩm bên trên",
        icon: ArrowUp,
      },
    ],
  },
];

export default function ShortcutModal({ isOpen, onClose }: ShortcutModalProps) {
  return (
    <Modal
      title=""
      description=""
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-6xl max-h-[95vh] overflow-hidden"
    >
      <div className="w-full h-full flex flex-col">
        {/* Header - Compact */}
        <div className="text-center pb-3 border-b flex-shrink-0">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <Keyboard className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Chú thích phím tắt
            </h2>
          </div>
          <p className="text-sm text-gray-600">
            Danh sách các phím tắt hỗ trợ trong hệ thống POS của Hoàn Duy Webiste
          </p>
        </div>

        {/* Shortcuts by Category - Grid Layout */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4">
          {SHORTCUTS.map((category, categoryIndex) => {
            const CategoryIcon = category.icon;
            return (
              <div key={categoryIndex} className="space-y-3">
                {/* Category Header */}
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <div className="p-1.5 bg-gray-100 rounded-lg">
                    <CategoryIcon className="h-4 w-4 text-gray-600" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    {category.category}
                  </h3>
                </div>

                {/* Shortcuts List - Compact */}
                <div className="space-y-2">
                  {category.shortcuts.map((shortcut, shortcutIndex) => {
                    const ShortcutIcon = shortcut.icon;
                    return (
                      <div
                        key={shortcutIndex}
                        className="flex items-center gap-2 p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
                      >
                        {/* Icon */}
                        <div className="flex-shrink-0 p-1 bg-white rounded shadow-sm">
                          <ShortcutIcon className="h-3 w-3 text-gray-600" />
                        </div>

                        {/* Key */}
                        <div className="flex-shrink-0">
                          <kbd className="px-2 py-1 bg-gray-200 text-gray-800 font-mono text-xs rounded border border-gray-300">
                            {shortcut.key}
                          </kbd>
                        </div>

                        {/* Description */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-700 leading-tight">
                            {shortcut.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer - Compact */}
        <div className="pt-3 border-t text-center flex-shrink-0">
          <p className="text-xs text-gray-500">
            Nhấn{" "}
            <kbd className="px-1.5 py-0.5 bg-gray-200 text-gray-700 font-mono text-xs rounded border">
              Esc
            </kbd>{" "}
            để đóng
          </p>
        </div>
      </div>
    </Modal>
  );
}
