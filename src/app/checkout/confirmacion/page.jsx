"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";

function ConfirmacionContent() {
  const router = useRouter();
  const search = useSearchParams();
  const folio = search.get("folio") || "LP-XXXXXX";

  return (
    <StorefrontSection className="pt-6">
      <StorefrontContainer className="max-w-3xl">
        <StorefrontCard className="text-center">
          <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-[#EAFBF3] text-[#059669]">
            <CheckCircle2 size={34} />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Compra registrada</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#1F2933]">¡Gracias por tu compra!</h1>
          <p className="mt-3 text-sm leading-6 text-[#5B6472]">
            Tu folio visual es <span className="font-semibold text-[#1F2933]">{folio}</span>. Puedes seguir comprando o revisar tu historial de pedidos.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <PrimaryButton onClick={() => router.push("/perfil/pedidos")}>
              <ShoppingBag size={16} />
              Ver mis pedidos
            </PrimaryButton>
            <SecondaryButton onClick={() => router.push("/catalogo")}>Seguir comprando</SecondaryButton>
          </div>
        </StorefrontCard>
      </StorefrontContainer>
    </StorefrontSection>
  );
}

export default function ConfirmacionPage() {
  return (
    <StorefrontLayout
      breadcrumbItems={[
        { label: "Inicio", href: "/" },
        { label: "Checkout", href: "/checkout/pago" },
        { label: "Confirmación" },
      ]}
    >
      <Suspense fallback={<StorefrontSection><StorefrontContainer className="max-w-3xl"><StorefrontCard>Cargando confirmación…</StorefrontCard></StorefrontContainer></StorefrontSection>}>
        <ConfirmacionContent />
      </Suspense>
    </StorefrontLayout>
  );
}
