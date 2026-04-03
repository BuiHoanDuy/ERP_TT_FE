"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import CKEditorComponent from "@/components/ui/ckeditor";

interface SupplementalProductInfoProps {
  productInfo: {
    specifications: string;
    brand: string;
    origin: string;
    storageCondition: string;
    preservationMethod: string;
    certification: string;
    description: string;
    note: string;
    status: string;
  };
  setProductInfo: React.Dispatch<React.SetStateAction<{
    specifications: string;
    brand: string;
    origin: string;
    storageCondition: string;
    preservationMethod: string;
    certification: string;
    description: string;
    note: string;
    status: string;
  }>>;
}

export function SupplementalProductInfo({
  productInfo,
  setProductInfo,
}: SupplementalProductInfoProps) {
  return (
    <div className="border rounded-lg">
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-t-lg">
        <h3 className="font-medium text-blue-900">
          THÔNG TIN SẢN PHẨM BỔ SUNG
        </h3>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium">Thông số kỹ thuật</Label>
          <Input
            placeholder="Nhập thông số kỹ thuật sản phẩm"
            className="mt-1"
            value={productInfo.specifications}
            onChange={(e) =>
              setProductInfo((p) => ({ ...p, specifications: e.target.value }))
            }
          />
        </div>
        <div>
          <Label className="text-sm font-medium">Nhãn hiệu</Label>
          <Input
            placeholder="Nhập nhãn hiệu sản phẩm"
            className="mt-1"
            value={productInfo.brand}
            onChange={(e) => setProductInfo((p) => ({ ...p, brand: e.target.value }))}
          />
        </div>
        <div>
          <Label className="text-sm font-medium">Điều kiện lưu trữ</Label>
          <Input
            placeholder="Nhập điều kiện lưu trữ sản phẩm"
            className="mt-1"
            value={productInfo.storageCondition}
            onChange={(e) =>
              setProductInfo((p) => ({ ...p, storageCondition: e.target.value }))
            }
          />
        </div>
        <div>
          <Label className="text-sm font-medium">Xuất xứ</Label>
          <Input
            placeholder="Nhập xuất xứ sản phẩm"
            className="mt-1"
            value={productInfo.origin}
            onChange={(e) => setProductInfo((p) => ({ ...p, origin: e.target.value }))}
          />
        </div>
        <div>
          <Label className="text-sm font-medium">Phương thức bảo quản</Label>
          <Input
            placeholder="Nhập phương thức bảo quản sản phẩm"
            className="mt-1"
            value={productInfo.preservationMethod}
            onChange={(e) =>
              setProductInfo((p) => ({ ...p, preservationMethod: e.target.value }))
            }
          />
        </div>
        <div>
          <Label className="text-sm font-medium">Giấy chứng nhận</Label>
          <Input
            placeholder="Nhập giấy chứng nhận sản phẩm"
            className="mt-1"
            value={productInfo.certification}
            onChange={(e) =>
              setProductInfo((p) => ({ ...p, certification: e.target.value }))
            }
          />
        </div>
        <div className="md:col-span-2">
          <Label className="text-sm font-medium">Mô tả bổ sung</Label>
          <CKEditorComponent
            value={productInfo.description}
            onChange={(html) =>
              setProductInfo((p) => ({ ...p, description: html }))
            }
            minHeight="220px"
            placeholder="Nhập mô tả bổ sung"
          />
        </div>
        <div className="md:col-span-2">
          <Label className="text-sm font-medium">Ghi chú bổ sung</Label>
          <Textarea
            placeholder="Nhập ghi chú bổ sung"
            className="mt-1"
            rows={3}
            value={productInfo.note}
            onChange={(e) => setProductInfo((p) => ({ ...p, note: e.target.value }))}
          />
        </div>
      </div>
    </div>
  );
}
