export function QuickAction({ label, onClick, icon }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D7E7FF] bg-white px-4 text-sm font-semibold text-[#1D6FD1] shadow-[0_10px_24px_rgba(15,23,42,0.05)] hover:-translate-y-[1px] hover:bg-[#F7FBFF] hover:border-[#9CC4FF]"
    >
      {icon}
      {label}
    </button>
  );
}
