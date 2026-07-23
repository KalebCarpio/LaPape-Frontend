import { cn } from "@/lib/utils";

const STEPS = [
  { key: "envio", number: "01", label: "Envío" },
  { key: "metodo-envio", number: "02", label: "Método de entrega" },
  { key: "pago", number: "03", label: "Pago" },
];

export default function CheckoutStepHeader({ currentStep }) {
  return (
    <div className="rounded-[28px] border border-[#F2E7C2] bg-[#FFFDF8] p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-3">
        {STEPS.map((step, index) => {
          const isActive = step.key === currentStep;
          const isComplete = STEPS.findIndex((item) => item.key === currentStep) > index;

          return (
            <div
              key={step.key}
              className={cn(
                "rounded-2xl border px-4 py-4",
                isActive
                  ? "border-[#FFD54F] bg-[#FFF4C7] shadow-[0_12px_24px_rgba(245,184,0,0.16)]"
                  : isComplete
                    ? "border-[#CDE5FF] bg-[#F5FAFF]"
                    : "border-[#ECE7D5] bg-white"
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold",
                    isActive
                      ? "bg-[#1F2933] text-white"
                      : isComplete
                        ? "bg-[#1D6FD1] text-white"
                        : "bg-[#F8F5EA] text-[#8B95A7]"
                  )}
                >
                  {step.number}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Paso {index + 1}</p>
                  <p className="text-sm font-semibold text-[#1F2933]">{step.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
