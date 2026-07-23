"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin, Package, Truck } from "lucide-react";
import { SecondaryButton } from "@/components/Buttons";
import { checkoutGet, checkoutSet } from "@/lib/storage";
import { useAuth } from "@/components/AuthProvider";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";
import CheckoutStepHeader from "@/components/storefront/CheckoutStepHeader";

const OPTIONS = [
  {
    key: "estandar",
    label: "Envío estándar",
    description: "Entrega estimada de 3 a 5 días hábiles.",
    icon: Truck,
  },
  {
    key: "expres",
    label: "Envío exprés",
    description: "Entrega prioritaria de 24 a 48 horas.",
    icon: Package,
  },
  {
    key: "pickup",
    label: "Retiro en sucursal",
    description: "Recoge tu pedido directamente en punto de venta.",
    icon: MapPin,
  },
];

export default function MetodoEnvioPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [router, user]);

  const elegir = (method) => {
    const ck = checkoutGet();
    ck.shippingMethod = method;
    checkoutSet(ck);
    router.push("/checkout/pago");
  };

  return (
    <StorefrontLayout
      breadcrumbItems={[
        { label: "Inicio", href: "/" },
        { label: "Carrito", href: "/carrito" },
        { label: "Checkout" },
      ]}
    >
      <StorefrontSection className="pt-4">
        <StorefrontContainer className="max-w-4xl">
          <CheckoutStepHeader currentStep="metodo-envio" />
          <StorefrontCard className="mt-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Paso 2</p>
              <h1 className="mt-2 text-3xl font-extrabold text-[#1F2933]">Método de entrega</h1>
              <p className="mt-3 text-sm leading-6 text-[#5B6472]">
                Elige cómo quieres recibir tu pedido dentro de esta experiencia visual de compra.
              </p>
            </div>

            <div className="mt-8 grid gap-4">
              {OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => elegir(option.key)}
                    className="flex w-full items-start gap-4 rounded-[26px] border border-[#E8EDF5] bg-white p-5 text-left shadow-[0_12px_24px_rgba(15,23,42,0.05)] hover:border-[#B8D5FF] hover:bg-[#FAFCFF]"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF4C7] text-[#C47A00]">
                      <Icon size={20} />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-[#1F2933]">{option.label}</p>
                      <p className="mt-1 text-sm text-[#5B6472]">{option.description}</p>
                    </div>
                    <ArrowRight size={18} className="ml-auto mt-1 text-[#1D6FD1]" />
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <SecondaryButton onClick={() => router.push("/checkout/envio")}>
                <ArrowLeft size={16} />
                Volver a envío
              </SecondaryButton>
            </div>
          </StorefrontCard>
        </StorefrontContainer>
      </StorefrontSection>
    </StorefrontLayout>
  );
}
