import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import { cn } from "@/lib/utils";

export function StorefrontContainer({ className = "", children }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function StorefrontSection({ className = "", containerClassName = "", children }) {
  return (
    <section className={cn("py-8 sm:py-10", className)}>
      <StorefrontContainer className={containerClassName}>{children}</StorefrontContainer>
    </section>
  );
}

export function StorefrontCard({ className = "", children }) {
  return (
    <div
      className={cn(
        "rounded-[30px] border border-[#F2E7C2] bg-white/95 p-6 shadow-[0_20px_48px_rgba(15,23,42,0.08)] backdrop-blur-sm sm:p-8",
        className
      )}
    >
      {children}
    </div>
  );
}

export function StorefrontHero({ eyebrow, title, description, actions, aside, className = "" }) {
  return (
    <StorefrontCard
      className={cn(
        "overflow-hidden border-[#F1D890] bg-[linear-gradient(135deg,#FFF7DB_0%,#FFFCF1_42%,#FFFFFF_100%)]",
        className
      )}
    >
      <div className={cn("grid gap-8 lg:grid-cols-[1.05fr,0.95fr] lg:items-center", aside ? "" : "lg:grid-cols-1")}>
        <div>
          {eyebrow ? (
            <p className="inline-flex rounded-full bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight text-[#1F2933] sm:text-5xl">{title}</h1>
          {description ? <p className="mt-4 max-w-2xl text-base leading-7 text-[#5B6472] sm:text-lg">{description}</p> : null}
          {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {aside ? <div>{aside}</div> : null}
      </div>
    </StorefrontCard>
  );
}

export default function StorefrontLayout({
  children,
  breadcrumbItems = [],
  sectionClassName = "",
  containerClassName = "",
}) {
  return (
    <>
      <Header />
      {breadcrumbItems.length ? (
        <section className="pt-6">
          <StorefrontContainer className={containerClassName}>
            <Breadcrumbs items={breadcrumbItems} />
          </StorefrontContainer>
        </section>
      ) : null}
      <main className={cn("pb-14", sectionClassName)}>{children}</main>
    </>
  );
}
