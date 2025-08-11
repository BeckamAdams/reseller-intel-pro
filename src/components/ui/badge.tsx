
import * as React from "react";
type Props = React.HTMLAttributes<HTMLSpanElement> & { variant?: "secondary" | "default" };
export function Badge({ className = "", variant = "default", ...props }: Props) {
  const v = variant === "secondary" ? "bg-gray-100 text-gray-700 border" : "bg-black text-white";
  return <span className={`inline-flex items-center rounded-xl px-2.5 py-1 text-xs ${v} ${className}`} {...props} />;
}
