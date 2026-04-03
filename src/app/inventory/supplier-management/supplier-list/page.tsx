import { SupplierPage } from "@/features/inventory/supplier-management/supplier-page";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Danh sách nhà cung cấp",
};

export default async function Page() {
  return <SupplierPage />;
}
