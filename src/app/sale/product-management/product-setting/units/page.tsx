import { UomPageClient } from "@/features/product-setting/uom/uom-page";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Đơn vị sản phẩm",
};

export default function UnitsPage() {
  return (
    <div className="container mx-auto min-w-full pt-2 pb-8">
      <UomPageClient />
    </div>
  );
}
