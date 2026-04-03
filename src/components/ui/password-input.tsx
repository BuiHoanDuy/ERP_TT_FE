import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import * as React from "react";

interface PasswordInputWithToggleProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  show: boolean;
  setShow: (show: boolean) => void;
}

export function PasswordInputWithToggle({
  show,
  setShow,
  className,
  ...props
}: PasswordInputWithToggleProps) {
  return (
    <>
      <div className="relative">
        <Input
          type={show ? "text" : "password"}
          className={`pr-10 focus:outline-none focus:ring-0 focus:border-transparent ${className}`}
          {...props}
        />
        <button
          type="button"
          tabIndex={-1}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          onClick={() => setShow(!show)}
        >
          {show ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>
      </div>

      <style jsx global>{`
        input[type="password"]::-ms-reveal,
        input[type="password"]::-webkit-credentials-auto-fill-button,
        input[type="password"]::-webkit-clear-button {
          display: none !important;
        }
      `}</style>
    </>
  );
}
