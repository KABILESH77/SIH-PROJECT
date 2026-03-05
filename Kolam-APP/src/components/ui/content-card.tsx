import * as React from "react";
import { cn } from "./utils";

interface ContentCardProps {
  title: string;
  subtitle?: string;
  content?: string | React.ReactNode;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  contentClassName?: string;
  variant?: "default" | "large" | "small";
  align?: "left" | "center" | "right";
}

/**
 * ContentCard - A unified component for headings, subheadings, and content paragraphs
 * 
 * Features:
 * - Same white background as Card components
 * - Auto-adjusts text color based on background (dark text on light background)
 * - Supports main heading, optional subheading, and optional content paragraphs
 * - Responsive and accessible
 * - No transparency, opacity, filters, or backdrop effects
 */
export function ContentCard({
  title,
  subtitle,
  content,
  className,
  titleClassName,
  subtitleClassName,
  contentClassName,
  variant = "default",
  align = "center",
}: ContentCardProps) {
  // Determine text color based on background
  // Since we use white background (#ffffff), we use dark text (#000000)
  const textColor = "#000000"; // Dark text for white background
  const subtitleColor = "#4b5563"; // Slightly lighter for subtitle
  const contentColor = "#374151"; // Medium gray for content paragraphs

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

  const contentSizeClasses = {
    large: "text-lg lg:text-xl",
    default: "text-base lg:text-lg",
    small: "text-sm lg:text-base",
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
        "px-6 py-6 mb-6",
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
          "font-bold leading-tight mb-3",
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
            "font-normal leading-relaxed mb-4",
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
      {content && (
        <div
          className={cn(
            "font-normal leading-relaxed",
            contentSizeClasses[variant],
            contentClassName
          )}
          style={{
            color: contentColor,
          }}
        >
          {typeof content === "string" ? <p>{content}</p> : content}
        </div>
      )}
    </div>
  );
}

