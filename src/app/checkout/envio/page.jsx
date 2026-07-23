"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Input from "@/components/Inputs";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import { checkoutGet, checkoutSet } from "@/lib/storage";
import { useAuth } from "@/components/AuthProvider";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";
import CheckoutStepHeader from "@/components/storefront/CheckoutStepHeader";

export default function EnvioPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState({
    nombre: "",
    tel: "",
    calle: "",
    colonia: "",
    cp: "",
    ciudad: "",
    estado: "",
  });

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    const frameId = window.requestAnimationFrame(() => {
      setForm((current) => ({
        ...current,
        nombre: current.nombre || user.nombre || "",
      }));
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [router, user]);

  const continuar = () => {
    if (!form.nombre || !form.tel || !form.calle || !form.colonia || !form.cp || !form.ciudad || !form.estado) {
      alert("Completa los datos de envío para continuar.");
      return;
    }
    const ck = checkoutGet();
    ck.address = { ...form };
    checkoutSet(ck);
    router.push("/checkout/metodo-envio");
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
          <CheckoutStepHeader currentStep="envio" />
          <StorefrontCard className="mt-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Paso 1</p>
              <h1 className="mt-2 text-3xl font-extrabold text-[#1F2933]">Datos de envío</h1>
              <p className="mt-3 text-sm leading-6 text-[#5B6472]">
                Usaremos esta información únicamente dentro del flujo visual actual del checkout.
              </p>
            </div>

            <div className="mt-8 grid gap-4">
              <Input label="Nombre completo" placeholder="Ej. Ana López" value={form.nombre} onChange={(event) => setForm((current) => ({ ...current, nombre: event.target.value }))} />
              <Input label="Teléfono" placeholder="Ej. 555 123 4567" value={form.tel} onChange={(event) => setForm((current) => ({ ...current, tel: event.target.value }))} />
              <Input label="Calle" placeholder="Ej. Av. Principal 123" value={form.calle} onChange={(event) => setForm((current) => ({ ...current, calle: event.target.value }))} />
              <Input label="Colonia" placeholder="Ej. Centro" value={form.colonia} onChange={(event) => setForm((current) => ({ ...current, colonia: event.target.value }))} />

              <div className="grid gap-4 sm:grid-cols-3">
                <Input label="Código postal" placeholder="CP" value={form.cp} onChange={(event) => setForm((current) => ({ ...current, cp: event.target.value }))} />
                <Input label="Ciudad" placeholder="Ciudad" value={form.ciudad} onChange={(event) => setForm((current) => ({ ...current, ciudad: event.target.value }))} />
                <Input label="Estado" placeholder="Estado" value={form.estado} onChange={(event) => setForm((current) => ({ ...current, estado: event.target.value }))} />
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-between">
              <SecondaryButton onClick={() => router.push("/carrito")}>
                <ArrowLeft size={16} />
                Volver al carrito
              </SecondaryButton>
              <PrimaryButton onClick={continuar}>
                Continuar
                <ArrowRight size={16} />
              </PrimaryButton>
            </div>
          </StorefrontCard>
        </StorefrontContainer>
      </StorefrontSection>
    </StorefrontLayout>
  );
}
