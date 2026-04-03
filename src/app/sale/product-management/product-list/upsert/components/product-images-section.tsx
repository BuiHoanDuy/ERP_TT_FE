"use client";
import { FileUpload } from "@/components/ui/image-upload";
import { Label } from "@/components/ui/label";

interface ProductImagesSectionProps {
  mainImageFiles: File[];
  setMainImageFiles: (files: File[]) => void;
  auxiliaryImageFiles: File[];
  setAuxiliaryImageFiles: (files: File[]) => void;
  productDetail?: any;
}

export function ProductImagesSection({
  mainImageFiles,
  setMainImageFiles,
  auxiliaryImageFiles,
  setAuxiliaryImageFiles,
  productDetail,
}: ProductImagesSectionProps) {
  return (
    <div className="space-y-6 lg:col-span-1">
      <div>
        <Label className="text-sm font-medium ml-33">
          Ảnh sản phẩm
        </Label>
        <div className="mt-2 w-[240px] ml-15">
          <FileUpload
            value={mainImageFiles}
            onValueChange={setMainImageFiles}
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            variant="image-card"
            slots={1}
            cardHeight={200}
            initialUrls={
              (productDetail as any)?.data?.thumbnailUrl
                ? [(productDetail as any).data.thumbnailUrl]
                : undefined
            }
          />
        </div>
      </div>
      <div>
        <div className="mt-2 w-[360px]">
          <FileUpload
            value={auxiliaryImageFiles}
            onValueChange={setAuxiliaryImageFiles}
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            variant="image-card"
            slots={3}
            cardHeight={96}
            initialUrls={(productDetail as any)?.data?.imageUrls}
          />
        </div>
      </div>
    </div>
  );
}
