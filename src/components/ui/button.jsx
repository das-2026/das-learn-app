import * as React from "react";

const variantClasses = {
  default: "bg-slate-950 text-white hover:bg-slate-800",
  outline: "border border-slate-200 bg-white text-slate-950 hover:bg-slate-100",
  ghost: "hover:bg-slate-100 text-slate-950",
};

export function Button({
  children,
  variant = "default",
  className = "",
  disabled,
  onClick,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:pointer-events-none ${variantClasses[variant] ?? variantClasses.default} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
