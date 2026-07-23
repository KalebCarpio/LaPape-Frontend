"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FileText, ShoppingBag } from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton } from "@/components/Buttons";
import { ordersGet } from "@/lib/storage";

export default function PerfilPedidosPage() {
  const orders = useMemo(() => ordersGet(), []);

  return (
    <RoleLayout
      requiredRole="CLIENTE"
      title="Mis pedidos"
      subtitle="Consulta el historial generado durante esta experiencia local."
      maxWidthClassName="max-w-5xl"
    >
      <section className="space-y-5">
        {orders.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-[#D8E0EA] bg-[#FCFDFE] p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4C7] text-[#C47A00]">
              <ShoppingBag size={24} />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-[#1F2933]">Aún no hay pedidos guardados</h2>
            <p className="mt-2 text-sm text-[#5B6472]">
              Completa un checkout simulado para ver aquí tu historial.
            </p>
            <div className="mt-6">
              <Link href="/catalogo">
                <PrimaryButton>Ir al catálogo</PrimaryButton>
              </Link>
            </div>
          </div>
        ) : (
          orders
            .slice()
            .reverse()
            .map((order) => (
              <Link
                key={order.folio}
                href={`/perfil/pedidos/${order.folio}`}
                className="block rounded-[28px] border border-[#E6ECF3] bg-white p-5 shadow-[0_14px_30px_rgba(15,23,42,0.05)] hover:border-[#B8D5FF] hover:bg-[#FCFEFF]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#1D6FD1]">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-[#1F2933]">{order.folio}</h2>
                      <p className="mt-1 text-sm text-[#5B6472]">
                        {new Date(order.date).toLocaleString()} · {order.items?.length || 0} producto(s)
                      </p>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-[#1D6FD1]">Total: ${Number(order.total || 0).toFixed(2)}</div>
                </div>
              </Link>
            ))
        )}
      </section>
    </RoleLayout>
  );
}
