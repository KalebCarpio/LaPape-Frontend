"use client";

export default function Input({
  label,
  type = "text",
  placeholder,
  className = "",
  ...props
}) {
  return (
    <label className="flex flex-col gap-2 w-full">
      <span className="text-sm font-medium text-[#334155]">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className={[
          "h-12 rounded-2xl px-4 outline-none border",
          "text-[#1C1C1C]",
          "placeholder:text-[#94A3B8]",
          "caret-[#1C1C1C]",
          "bg-white shadow-[0_8px_20px_rgba(15,23,42,0.04)]",
          "focus:border-[#1D6FD1] focus:ring-4 focus:ring-[#1D6FD1]/10",
          className,
        ].join(" ")}
        style={{ borderColor: "#E2E8F0" }}
        {...props}
      />
    </label>
  );
}
