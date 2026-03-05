import * as React from "react";
import { cn } from "./utils";

interface HeadingCardProps {
  title: string;
  subtitle?: string;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  variant?: "default" | "large" | "small";
  align?: "left" | "center" | "right";
}

/**
 * HeadingCard - A consistent heading component used across all pages
 * 
 * Features:
 * - Same white background as Card components
 * - Auto-adjusts text color based on background (dark text on light background)
 * - Supports main heading and optional subheading
 * - Responsive and accessible
 */
export function HeadingCard({
  title,
  subtitle,
  className,
  titleClassName,
  subtitleClassName,
  variant = "default",
  align = "center",
}: HeadingCardProps) {
  // Determine text color based on background
  // Since we use white background (#ffffff), we use dark text (#000000)
  const textColor = "#000000"; // Dark text for white background
  const subtitleColor = "#4b5563"; // Slightly lighter for subtitle

  // Variant-based sizing
  const titleSizeClasses = {
    large: "text-5xl lg:text-6xl",
    default: "text-4xl lg:text-5xl",
    small: "text-2xl lg:text-3xl",
  };

  const subtitleSizeClasses = {
    large: "text-xl lg:text-2xl",
    default: "text-lg lg:text-xl",
    small: "text-base lg:text-lg",
  };

  // Alignment classes
  const alignClasses = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-gray-200 shadow-[0_25px_65px_rgba(122,31,61,0.08)]",
        "px-6 py-4 mb-6",
        "w-full",
        alignClasses[align],
        className
      )}
      style={{
        backgroundColor: "#ffffff",
        color: textColor,
      }}
    >
      <h1
        className={cn(
          "font-bold leading-tight mb-2",
          titleSizeClasses[variant],
          titleClassName
        )}
        style={{
          color: textColor,
        }}
      >
        {title}
      </h1>
      {subtitle && (
        <p
          className={cn(
            "font-normal leading-relaxed",
            subtitleSizeClasses[variant],
            subtitleClassName
          )}
          style={{
            color: subtitleColor,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

