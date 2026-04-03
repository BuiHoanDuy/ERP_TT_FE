"use client";

import CodePage from "@/features/system/setting-management/code-type/code/code-page";
import { useEffect } from "react";

export default function CodeTypeManagementPage() {
  useEffect(() => {
    document.title = "Quản lý Code";
  }, []);

  return <CodePage />;
}
