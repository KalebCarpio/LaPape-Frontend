"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, FileText, Truck } from "lucide-react";
import { SecondaryButton } from "@/components/Buttons";
import RoleLayout from "@/components/RoleLayout";
import { ordersGet } from "@/lib/storage";

export default function PedidoDetallePage() {
  const params = useParams();
  const folio = params?.folio;
  const order = useMemo(() => {
    return ordersGet().find((item) => item.folio === folio) || null;
  }, [folio]);

  return (
    <RoleLayout
      requiredRole="CLIENTE"
      title={order ? `Pedido ${order.folio}` : "Pedido"}
      subtitle="Detalle del historial guardado en esta sesión local."
      maxWidthClassName="max-w-5xl"
    >
      {!order ? (
        <div className="rounded-[28px] border border-dashed border-[#D8E0EA] bg-[#FCFDFE] p-8 text-sm text-[#5B6472]">
          Pedido no encontrado.
        </div>
      ) : (
        <section className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1fr,0.9fr]">
            <article className="rounded-[28px] border border-[#E6ECF3] bg-white p-6 shadow-[0_14px_30px_rgba(15,23,42,0.05)]">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#1D6FD1]">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Pedido</p>
                  <h2 className="text-xl font-bold text-[#1F2933]">{order.folio}</h2>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#FCFDFE] px-4 py-3 border border-[#EFF3F8]">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Fecha</p>
                  <p className="mt-1 text-sm text-[#1F2933]">{new Date(order.date).toLocaleString()}</p>
                </div>
                <div className="rounded-2xl bg-[#FCFDFE] px-4 py-3 border border-[#EFF3F8]">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Estado</p>
                  <p className="mt-1 text-sm font-semibold text-[#1D6FD1]">{order.status}</p>
                </div>
              </div>
            </article>

            <article className="rounded-[28px] border border-[#F2E7C2] bg-[#FFFDF8] p-6 shadow-[0_14px_30px_rgba(15,23,42,0.05)]">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF4C7] text-[#C47A00]">
                  <Truck size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Entrega</p>
                  <h2 className="text-xl font-bold text-[#1F2933]">{order.shippingMethod?.toUpperCase() || "Sin método"}</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#5B6472]">
                {order.address?.calle}, {order.address?.colonia}, {order.address?.cp}, {order.address?.ciudad}, {order.address?.estado}
              </p>
              <p className="mt-4 text-lg font-bold text-[#1F2933]">Total: ${order.total}</p>
            </article>
          </div>

          <article className="rounded-[28px] border border-[#E6ECF3] bg-white p-6 shadow-[0_14px_30px_rgba(15,23,42,0.05)]">
            <h2 className="text-xl font-bold text-[#1F2933]">Productos</h2>
            <div className="mt-5 space-y-3">
              {order.items?.map((item, index) => (
                <div key={`${item.title || item.titulo}-${index}`} className="flex flex-col gap-2 rounded-2xl border border-[#EFF3F8] bg-[#FCFDFE] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-[#1F2933]">{item.title || item.titulo}</p>
                    <p className="mt-1 text-sm text-[#5B6472]">Cantidad: {item.quantity || item.qty || 1}</p>
                  </div>
                  <p className="text-sm font-semibold text-[#1D6FD1]">${item.price || item.precio}</p>
                </div>
              ))}
            </div>
          </article>

          <Link href="/perfil/pedidos">
            <SecondaryButton>
              <ArrowLeft size={16} />
              Volver a mis pedidos
            </SecondaryButton>
          </Link>
        </section>
      )}
    </RoleLayout>
  );
}
