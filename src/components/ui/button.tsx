
import * as React from "react";
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "outline" | "default", size?: "sm" | "md" };
export function Button({ className = "", variant = "default", size = "md", ...props }: Props) {
  const v = variant === "outline" ? "border bg-white hover:bg-gray-50" : "bg-black text-white hover:bg-gray-900";
  const s = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2";
  return <button className={`inline-flex items-center rounded-xl ${v} ${s} transition ${className}`} {...props} />;
}
