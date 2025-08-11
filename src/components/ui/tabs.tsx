
import * as React from "react";
export function Tabs({ defaultValue, children, className = "" }: { defaultValue: string; children: React.ReactNode; className?: string }) {
  const [value, setValue] = React.useState(defaultValue);
  return <div className={className} data-current-tab={value}>{React.Children.map(children as any, (child: any) => React.cloneElement(child, { current: value, setValue }))}</div>;
}
export function TabsList({ children, className = "", current, setValue }: any) {
  return <div className={`mb-2 inline-grid grid-cols-3 gap-2 p-1 border rounded-2xl ${className}`}>{React.Children.map(children as any, (child: any) => React.cloneElement(child, { current, setValue }))}</div>;
}
export function TabsTrigger({ children, current, setValue, value, className = "" }: any) {
  const active = value === current;
  return <button onClick={() => setValue(value)} className={`px-3 py-1.5 rounded-xl text-sm ${active ? "bg-black text-white" : "bg-white border" } ${className}`}>{children}</button>;
}
export function TabsContent({ children, current, value, className = "" }: any) {
  if (value !== current) return null;
  return <div className={className}>{children}</div>;
}
