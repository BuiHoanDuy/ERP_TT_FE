import React from "react";

export default function PageContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 pb-4 md:px-6 overflow-auto">
      {children}
    </div>
  );
}
