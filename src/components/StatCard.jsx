export default function StatCard({ title, desc, icon, href }) {
  return (
    <a
      href={href}
      className="group block rounded-[26px] border border-[#E6ECF3] bg-white p-5 shadow-[0_14px_30px_rgba(15,23,42,0.05)] hover:border-[#B8D5FF] hover:bg-[#FCFEFF]"
    >
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#EAF4FF] text-[#1D6FD1]">
          {icon}
        </div>
        <div>
          <h4 className="font-bold text-[#1C1C1C]">{title}</h4>
          <p className="text-sm text-[#5B6472]">{desc}</p>
        </div>
      </div>
      <div className="pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D6FD1] opacity-0 transition-opacity group-hover:opacity-100">
        Ver más →
      </div>
    </a>
  );
}
