import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "primary" | "secondary" | "ghost";
  fullScreen?: boolean;
  text?: string;
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-12 w-12",
};

const variantClasses = {
  default: "text-foreground",
  primary: "text-primary",
  secondary: "text-secondary",
  ghost: "text-muted-foreground",
};

export function Loading({
  size = "md",
  variant = "default",
  fullScreen = false,
  text,
  className,
  ...props
}: LoadingProps) {
  const containerClasses = cn(
    "flex flex-col items-center justify-center gap-2",
    fullScreen && "fixed inset-0 bg-background/80 backdrop-blur-sm z-50",
    className
  );

  const spinnerClasses = cn(
    "animate-spin",
    sizeClasses[size],
    variantClasses[variant]
  );

  return (
    <div className={containerClasses} {...props}>
      <Loader2 className={spinnerClasses} />
      {text && <p className={cn("text-sm", variantClasses[variant])}>{text}</p>}
    </div>
  );
}

// Full screen loading component
export function FullScreenLoading({
  text = "Đang tải...",
  ...props
}: Omit<LoadingProps, "fullScreen">) {
  return <Loading fullScreen text={text} {...props} />;
}

// Inline loading component
export function InlineLoading({
  text,
  ...props
}: Omit<LoadingProps, "fullScreen">) {
  return <Loading text={text} {...props} />;
}

// Button loading component
export function ButtonLoading({
  className,
  ...props
}: Omit<LoadingProps, "size" | "fullScreen">) {
  return <Loading size="sm" className={cn("mr-2", className)} {...props} />;
}
