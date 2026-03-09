"use client";

import { SVGProps } from "react";

interface FalSpinnerProps extends SVGProps<SVGSVGElement> {
  size?: "sm" | "md" | "lg";
}

export default function FalSpinner({ size = "md", className = "", ...props }: FalSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
      role="img"
      className={`animate-spin ${sizeClasses[size]} ${className}`}
      {...props}
    >
      <path
        stroke="currentColor"
        strokeOpacity={0.3}
        strokeWidth={2}
        d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
      <path stroke="currentColor" strokeWidth={2} d="M21 12a9 9 0 0 1-9 9" />
    </svg>
  );
}
