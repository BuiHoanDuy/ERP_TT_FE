import { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";

export interface PasswordInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ hasError = false, ...props }, ref) => {
    const [show, setShow] = useState(false);

    return (
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          ref={ref}
          {...props}
          className={`w-full px-4 py-2 rounded-lg pr-10 border 
            ${hasError ? "border-red-500 text-black" : "border-gray-300"} 
            focus:ring-2 focus:ring-green-700 
            [appearance:textfield] [&::-ms-reveal]:hidden [&::-webkit-credentials-auto-fill-button]:hidden
            ${props.className ?? ""}`}
          autoComplete="new-password"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          tabIndex={-1}
        >
          {show ? <Eye /> : <EyeOff />}
        </button>
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
