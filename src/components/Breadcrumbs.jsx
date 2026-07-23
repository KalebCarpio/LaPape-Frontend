import Link from "next/link";

export default function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#F1E7C8] bg-white/85 px-4 py-2 text-sm shadow-[0_10px_24px_rgba(15,23,42,0.05)]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;

          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="font-medium text-[#1D6FD1] hover:text-[#1557A8]"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? "font-semibold text-[#1F2933]" : "text-[#7A8190]"}>
                  {item.label}
                </span>
              )}

              {!isLast && <span className="text-[#B7BFCB]">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
