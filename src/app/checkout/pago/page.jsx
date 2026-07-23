"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CreditCard, Landmark, Store } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import { checkoutGet, checkoutSet } from "@/lib/storage";
import { getCartItems, getCartSummary } from "@/lib/cart";
import { formatCurrency } from "@/lib/pricing";
import { useAuth } from "@/components/AuthProvider";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";
import CheckoutStepHeader from "@/components/storefront/CheckoutStepHeader";

const METHODS = [
  {
    key: "tarjeta",
    label: "Tarjeta",
    description: "Simulación visual para tarjetas de débito o crédito.",
    icon: CreditCard,
  },
  {
    key: "transferencia",
    label: "Transferencia",
    description: "Opción demostrativa para transferencia bancaria.",
    icon: Landmark,
  },
  {
    key: "tienda",
    label: "Pago en tienda",
    description: "Reserva visual para liquidar directamente en sucursal.",
    icon: Store,
  },
];

export default function PagoPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState("tarjeta");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const summary = useMemo(() => getCartSummary(getCartItems()), []);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [router, user]);

  const pagar = async () => {
    const ck = checkoutGet();
    if (!ck.address || !ck.shippingMethod) {
      router.push("/checkout/error");
      return;
    }

    setLoading(true);
    setMessage("");
    checkoutSet({ ...ck, paymentMethod: selectedMethod });
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setLoading(false);
    setMessage("Método de pago inválido o no disponible. Los pagos en línea están temporalmente deshabilitados.");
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
          <CheckoutStepHeader currentStep="pago" />
          <StorefrontCard className="mt-6">
            <div className="grid gap-8 lg:grid-cols-[1.05fr,0.95fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Paso 3</p>
                <h1 className="mt-2 text-3xl font-extrabold text-[#1F2933]">Método de pago</h1>
                <p className="mt-3 text-sm leading-6 text-[#5B6472]">
                  Esta pantalla es visual y no procesa pagos reales. Puedes recorrer la experiencia completa de cliente sin generar ventas ni pedidos reales.
                </p>

                <div className="mt-8 grid gap-4">
                  {METHODS.map((method) => {
                    const Icon = method.icon;
                    const isActive = selectedMethod === method.key;
                    return (
                      <button
                        key={method.key}
                        type="button"
                        onClick={() => setSelectedMethod(method.key)}
                        className={`rounded-[26px] border p-5 text-left shadow-[0_12px_24px_rgba(15,23,42,0.05)] ${
                          isActive ? "border-[#B8D5FF] bg-[#F7FBFF]" : "border-[#E8EDF5] bg-white"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${isActive ? "bg-[#EAF4FF] text-[#1D6FD1]" : "bg-[#FFF4C7] text-[#C47A00]"}`}>
                            <Icon size={20} />
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-[#1F2933]">{method.label}</p>
                            <p className="mt-1 text-sm text-[#5B6472]">{method.description}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="rounded-[28px] border border-[#F2E7C2] bg-[#FFFDF8] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B95A7]">Resumen visual</p>
                  <div className="mt-4 space-y-3 text-sm text-[#5B6472]">
                    <div className="flex justify-between">
                      <span>Productos</span>
                      <span>{summary.itemCount} pieza(s)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total del carrito</span>
                      <span className="font-semibold text-[#1F2933]">{formatCurrency(summary.subtotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row">
                <PrimaryButton onClick={pagar} disabled={loading}>
                  {loading ? "Procesando..." : "Confirmar pago"}
                </PrimaryButton>
                <SecondaryButton onClick={() => router.push("/checkout/metodo-envio")}>
                  <ArrowLeft size={16} />
                  Atrás
                </SecondaryButton>
              </div>
              <SecondaryButton onClick={() => router.push("/carrito")}>Volver al carrito</SecondaryButton>
            </div>

            {message ? (
              <div className="mt-6 rounded-2xl border border-[#FECACA] bg-[#FFF1F2] p-4 text-sm text-[#BE123C]">
                {message}
              </div>
            ) : null}
          </StorefrontCard>
        </StorefrontContainer>
      </StorefrontSection>
    </StorefrontLayout>
  );
}
