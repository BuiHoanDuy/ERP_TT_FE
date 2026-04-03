"use client";
import { Button } from "@/components/ui/button";
import { Session } from "@/types/user-sessions";
import { useRouter } from "next/navigation";

interface CellActionProps {
  data: Session;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const router = useRouter();
  const handleManage = () => {
    router.push(`/system/user-management/user-session/${data.id}`);
  };
  return (
    <Button variant="outline" className="h-8 px-4" onClick={handleManage}>
      Quản lý
    </Button>
  );
};
