import Link from "next/link";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontHero,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";

export default function ContactoPage() {
  return (
    <StorefrontLayout
      breadcrumbItems={[
        { label: "Inicio", href: "/" },
        { label: "Contacto" },
      ]}
    >
      <StorefrontSection className="pt-4">
        <StorefrontHero
          eyebrow="Atención al cliente"
          title="Estamos listos para ayudarte con tu próxima compra"
          description="Mantuvimos esta página ligera y coherente con el resto de la tienda para que el cliente encuentre apoyo, ubicación y seguimiento sin salir del mismo sistema visual."
          actions={
            <>
              <Link href="/catalogo">
                <PrimaryButton>Explorar catálogo</PrimaryButton>
              </Link>
              <Link href="/carrito">
                <SecondaryButton>Revisar carrito</SecondaryButton>
              </Link>
            </>
          }
          aside={
            <StorefrontCard className="border-[#DCEAFD] bg-[linear-gradient(135deg,#F5FAFF_0%,#FFFFFF_100%)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D6FD1]">Canales disponibles</p>
              <div className="mt-5 space-y-4 text-sm text-[#5B6472]">
                <div className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 text-[#1D6FD1]" />
                  <div>
                    <p className="font-semibold text-[#1F2933]">Correo</p>
                    <p>soporte@lapape.local</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 text-[#1D6FD1]" />
                  <div>
                    <p className="font-semibold text-[#1F2933]">Teléfono</p>
                    <p>Disponible durante horario comercial.</p>
                  </div>
                </div>
              </div>
            </StorefrontCard>
          }
        />
      </StorefrontSection>

      <StorefrontSection className="pt-0">
        <StorefrontContainer>
          <div className="grid gap-5 lg:grid-cols-3">
            {[
              {
                icon: MapPin,
                title: "Visítanos",
                text: "Consulta la sucursal disponible para recoger pedidos o resolver dudas de productos.",
              },
              {
                icon: Clock3,
                title: "Horario de atención",
                text: "Respuesta pensada para acompañar la compra y resolver dudas antes de finalizar el pedido.",
              },
              {
                icon: Mail,
                title: "Seguimiento",
                text: "Si ya completaste un checkout visual, puedes revisar tu historial desde Mis pedidos.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <StorefrontCard key={item.title} className="h-full p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF4C7] text-[#C47A00]">
                    <Icon size={20} />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-[#1F2933]">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#5B6472]">{item.text}</p>
                </StorefrontCard>
              );
            })}
          </div>
        </StorefrontContainer>
      </StorefrontSection>
    </StorefrontLayout>
  );
}
