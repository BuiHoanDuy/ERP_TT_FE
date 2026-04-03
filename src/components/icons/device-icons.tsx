import React from "react";
import { Icons } from "../icons";

interface DeviceTypeIconProps {
  type: string;
  size?: number;
  className?: string;
}

export const DeviceTypeIcon: React.FC<DeviceTypeIconProps> = ({
  type,
  size = 20,
  className,
}) => {
  if (type === "PC") {
    return <Icons.laptop size={size} className={className} />;
  }
  if (type === "Mobile") {
    return <Icons.smartphone size={size} className={className} />;
  }
  if (type === "Tablet") {
    return <Icons.tablet size={size} className={className} />;
  }
  // fallback icon
  return <Icons.laptop size={size} className={className} />;
};
