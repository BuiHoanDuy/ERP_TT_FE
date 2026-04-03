"use client";
import { cn } from "@/lib/utils";

export interface Step {
  id: number;
  title: string;
  description: string;
  icon?: React.ReactNode;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

export function StepIndicator({
  steps,
  currentStep,
  className,
}: StepIndicatorProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between w-full relative",
        className
      )}
    >
      {steps.map((step, index) => {
        const isActive = step.id === currentStep;
        const isCompleted = step.id < currentStep;
        const isUpcoming = step.id > currentStep;

        return (
          <div
            key={step.id}
            className="flex flex-col items-center flex-1 relative"
          >
            {/* Connector Line - moved before the circle */}
            {index < steps.length - 1 && (
              <div
                className={cn("absolute top-4 h-0.5 z-0 transition-colors", {
                  "bg-blue-600": isCompleted,
                  "bg-gray-300": !isCompleted,
                })}
                style={{
                  left: "50%",
                  right: `calc(-100% + 50%)`,
                  transform: "translateY(-50%)",
                }}
              />
            )}

            {/* Step Circle */}
            <div
              className={cn(
                "w-8 h-8 rounded-full border-2 flex items-center justify-center mb-2 transition-colors relative z-10 bg-white",
                {
                  "bg-blue-600 border-blue-600 text-white":
                    isActive || isCompleted,
                  "border-gray-300 bg-white text-gray-400": isUpcoming,
                }
              )}
            >
              {isCompleted ? (
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : step.icon ? (
                step.icon
              ) : (
                <span className="text-sm font-medium">{step.id}</span>
              )}
            </div>

            {/* Step Title */}
            <div
              className={cn(
                "text-xs font-medium text-center mb-1 transition-colors",
                {
                  "text-blue-600": isActive || isCompleted,
                  "text-gray-400": isUpcoming,
                }
              )}
            >
              {step.title}
            </div>

            {/* Step Description */}
            <div
              className={cn("text-xs text-center transition-colors", {
                "text-blue-600": isActive || isCompleted,
                "text-gray-400": isUpcoming,
              })}
            >
              {step.description}
            </div>
          </div>
        );
      })}
    </div>
  );
}
