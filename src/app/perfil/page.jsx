"use client";

import Link from "next/link";
import { Mail, ShieldCheck, ShoppingBag, UserRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import RoleLayout from "@/components/RoleLayout";

export default function PerfilPage() {
  const { user } = useAuth();

  return (
    <RoleLayout
      requiredRole="CLIENTE"
      title="Perfil"
      subtitle="Consulta tus datos visibles dentro de esta experiencia de cliente."
      maxWidthClassName="max-w-5xl"
    >
      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <article className="rounded-[28px] border border-[#F2E7C2] bg-[linear-gradient(180deg,#FFF8DD_0%,#FFFFFF_100%)] p-6 shadow-[0_18px_34px_rgba(170,127,19,0.12)]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#1D6FD1] shadow-[0_12px_24px_rgba(15,23,42,0.08)]">
            <UserRound size={28} />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Mi cuenta</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#1F2933]">{user?.nombre || "Cliente La Pape"}</h2>
          <p className="mt-2 text-sm leading-6 text-[#5B6472]">
            Aquí puedes revisar los datos básicos disponibles para tu sesión actual y navegar a tus pedidos o al catálogo.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/perfil/pedidos">
              <PrimaryButton>Ver mis pedidos</PrimaryButton>
            </Link>
            <Link href="/catalogo">
              <SecondaryButton>Seguir comprando</SecondaryButton>
            </Link>
          </div>
        </article>

        <article className="grid gap-4">
          <div className="rounded-[28px] border border-[#E5ECF6] bg-white p-6 shadow-[0_16px_30px_rgba(15,23,42,0.06)]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B95A7]">Datos visibles</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#EFF3F8] bg-[#FCFDFE] px-4 py-4">
                <div className="flex items-center gap-3 text-[#1D6FD1]">
                  <Mail size={18} />
                  <span className="text-sm font-semibold text-[#1F2933]">Correo</span>
                </div>
                <p className="mt-2 text-sm text-[#5B6472]">{user?.correo || user?.email || "No disponible"}</p>
              </div>
              <div className="rounded-2xl border border-[#EFF3F8] bg-[#FCFDFE] px-4 py-4">
                <div className="flex items-center gap-3 text-[#1D6FD1]">
                  <ShieldCheck size={18} />
                  <span className="text-sm font-semibold text-[#1F2933]">Rol</span>
                </div>
                <p className="mt-2 text-sm text-[#5B6472]">{user?.rol || user?.role || "CLIENTE"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#F2E7C2] bg-[#FFFDF8] p-6 shadow-[0_16px_30px_rgba(15,23,42,0.05)]">
            <div className="flex items-center gap-3 text-[#C47A00]">
              <ShoppingBag size={18} />
              <p className="text-sm font-semibold text-[#1F2933]">Experiencia unificada</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#5B6472]">
              Esta vista comparte la misma línea visual que catálogo, detalle, carrito y checkout para que tu recorrido se sienta continuo.
            </p>
          </div>
        </article>
      </section>
    </RoleLayout>
  );
}
