"use client";

import { PromotionDetailPage } from "@/features/promotion-management/promotion-setup/promotion-detail/promotion-detail-page";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function PageWrapper() {
  useEffect(() => {
    document.title = "Chi tiết khuyến mãi";
  }, []);

  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const id = params.id;
  const name = searchParams.get("name") ?? "";
  const type = searchParams.get("type") ?? "";

  return <PromotionDetailPage id={id} name={name} type={type} />;
}
