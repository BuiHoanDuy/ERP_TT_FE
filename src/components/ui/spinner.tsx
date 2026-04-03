import { Loader2 } from "lucide-react";

/**
 * Component hiển thị spinner khi đang tải
 */
export function Spinner() {
  return <Loader2 className="h-4 w-4 animate-spin" />;
}
