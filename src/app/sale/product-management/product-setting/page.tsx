import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function ProductSettingPage() {
  redirect("/sale/product-management/product-setting/units");
}
