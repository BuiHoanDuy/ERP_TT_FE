import { PositionActionPage } from "@/features/position-management/action-form/form";
import { Metadata } from "next";

interface PageProps {
  params: Promise<{
    action: "create" | "edit";
    id?: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { action } = await params;
  const title =
    action === "create" ? "Thêm mới chức danh" : "Chỉnh sửa chức danh";
  return { title };
}

export default async function Page({ params }: PageProps) {
  const { action, id } = await params;

  return (
    <PositionActionPage
      mode={action === "create" ? "add" : "edit"}
      positionId={action === "edit" ? id : undefined}
    />
  );
}
