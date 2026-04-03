"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { IconTool, IconHome, IconArrowLeft } from "@tabler/icons-react";

export default function UnderConstruction() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center">
      <div className="mb-8">
        <IconTool className="w-24 h-24 text-muted-foreground mx-auto mb-4" />
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Đang Xây Dựng
        </h1>
        <p className="text-lg text-muted-foreground max-w-md mx-auto">
          Trang này đang được phát triển. Chúng tôi đang làm việc để mang đến
          cho bạn trải nghiệm tốt nhất.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          onClick={() => router.back()}
          variant="outline"
          size="lg"
          className="flex items-center gap-2"
        >
          <IconArrowLeft className="w-4 h-4" />
          Quay lại
        </Button>
        <Button
          onClick={() => router.push("/dashboard")}
          size="lg"
          className="flex items-center gap-2"
        >
          <IconHome className="w-4 h-4" />
          Về trang chủ
        </Button>
      </div>
    </div>
  );
}
