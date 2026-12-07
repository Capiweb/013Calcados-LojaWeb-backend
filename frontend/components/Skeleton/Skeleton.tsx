"use client";

import React from "react";

interface SkeletonProps {
  variant?:
    | "text"
    | "circular"
    | "rectangular"
    | "card"
    | "productCard"
    | "button";
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
  animation?: "pulse" | "shimmer" | "wave";
}

const Skeleton: React.FC<SkeletonProps> = ({
  variant = "rectangular",
  width = "100%",
  height = "20px",
  count = 1,
  className = "",
  animation = "pulse",
}) => {
  const getAnimationClass = () => {
    switch (animation) {
      case "shimmer":
        return "animate-shimmer";
      case "wave":
        return "animate-pulse";
      case "pulse":
      default:
        return "animate-pulse";
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case "text":
        return "rounded-md";
      case "circular":
        return "rounded-full";
      case "button":
        return "rounded-lg h-10";
      case "card":
        return "rounded-lg";
      case "productCard":
        return "rounded-lg";
      case "rectangular":
      default:
        return "rounded-md";
    }
  };

  const baseClasses = `bg-gray-300 ${getAnimationClass()} ${getVariantClasses()} ${className}`;

  const widthClass = typeof width === "number" ? `w-[${width}px]` : width;
  const heightClass = typeof height === "number" ? `h-[${height}px]` : height;

  const elementClasses = `${baseClasses} ${widthClass} ${heightClass}`;

  if (count > 1) {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={elementClasses} />
        ))}
      </div>
    );
  }

  return <div className={elementClasses} />;
};

// Specialized Components
export const SkeletonProductCard: React.FC<{ count?: number }> = ({
  count = 1,
}) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-white rounded-lg p-4 space-y-4">
        <Skeleton variant="rectangular" height={200} />
        <Skeleton variant="text" height={24} width="80%" />
        <Skeleton variant="text" height={20} width="60%" />
        <div className="flex gap-2">
          <Skeleton variant="button" width="100%" />
          <Skeleton variant="button" width={50} />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className = "",
}) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton
        key={i}
        variant="text"
        height={20}
        width={i === lines - 1 ? "80%" : "100%"}
      />
    ))}
  </div>
);

export const SkeletonHeader: React.FC = () => (
  <div className="bg-white p-4 space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton variant="text" height={28} width={150} />
      <Skeleton variant="circular" width={40} height={40} />
    </div>
    <Skeleton variant="rectangular" height={100} />
  </div>
);

export const SkeletonLoader: React.FC<{
  type?: "product" | "text" | "header" | "fullPage";
}> = ({ type = "product" }) => {
  switch (type) {
    case "product":
      return <SkeletonProductCard count={3} />;
    case "text":
      return <SkeletonText lines={5} />;
    case "header":
      return <SkeletonHeader />;
    case "fullPage":
      return (
        <div className="space-y-6 p-6">
          <SkeletonHeader />
          <SkeletonProductCard count={6} />
        </div>
      );
    default:
      return <Skeleton />;
  }
};

export default Skeleton;
