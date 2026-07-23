"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import useUser from "@/hooks/useUser";
import { useCart } from "@/components/CartProvider";
import { getHeaderNavItems, roleLabel as getRoleLabel } from "@/lib/access-control";
import {
  UserPlus,
  LogIn,
  ShoppingCart,
  Search,
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import { PrimaryButton, SecondaryButton } from "./Buttons";

const normalizeRole = (rol) => (rol || "").toUpperCase();

/** Badge de marca (cuando está logueado no navega) */
function BrandBadge({ isAuth }) {
  const Wrapper = isAuth ? "div" : Link;
  const wrapperProps = isAuth ? {} : { href: "/" };

  return (
    <Wrapper {...wrapperProps} className="flex items-center group cursor-pointer">
      <div
        className="
          h-16 w-16 md:h-20 md:w-20
          rounded-2xl md:rounded-3xl
          p-2 md:p-3
          bg-gradient-to-br from-[#FFD54F] to-[#FFB300]
          shadow-xl ring-2 ring-[#FFD54F]/20
          overflow-hidden
          transition-all duration-300 
          group-hover:shadow-2xl group-hover:scale-[1.06] group-hover:ring-[#FFD54F]/40
        "
      >
        <div className="w-full h-full bg-white/90 rounded-xl flex items-center justify-center p-1">
          <Image
            src="/logo-lapape.jpg"
            alt="La Pape - Papelería Creativa"
            width={112}
            height={112}
            sizes="(max-width: 768px) 64px, 112px"
            quality={100}
            className="h-full w-full object-contain drop-shadow-sm"
            priority
          />
        </div>
      </div>
    </Wrapper>
  );
}

export default function Header({ isAuth, user, onSignOut }) {
  const pathname = usePathname();
  const { user: storedUser, signOut } = useUser();
  const { itemCount, hydrated } = useCart();
  const resolvedUser = user ?? storedUser;
  const resolvedIsAuth =
    typeof isAuth === "boolean" ? isAuth : Boolean(resolvedUser);
  const handleSignOut = onSignOut || signOut || (() => {});

  const role = normalizeRole(resolvedUser?.rol || resolvedUser?.role);
  const navItems = getHeaderNavItems(resolvedIsAuth ? resolvedUser : null);
  const showCartLink = !resolvedIsAuth || role === "CLIENTE" || !role;

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (event, item) => {
    const sectionId = item.href === "/catalogo#home-section"
      ? "home-section"
      : item.href === "/catalogo#catalog-section"
        ? "catalog-section"
        : "";

    if (!sectionId) return;

    if (pathname === "/catalogo") {
      event.preventDefault();
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${sectionId}`);
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#F3E8C7] bg-white/85 backdrop-blur-xl shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-6">
          {/* Logo */}
          <BrandBadge isAuth={resolvedIsAuth} />

          {/* Nav principal (desktop) */}
          <nav className="hidden lg:flex items-center gap-8 ml-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                className="font-semibold text-[#334155] hover:text-[#1D6FD1] transition-colors relative py-2 group"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 h-0.5 w-0 rounded-full bg-[#1D6FD1] group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>

          {/* Búsqueda (desktop) */}
          <div className="hidden md:flex items-center gap-3 flex-1 max-w-md mx-4">
            <div className="relative flex-1">
              <label className="flex items-center gap-3 h-12 px-4 rounded-full border border-[#E2E8F0] bg-white/95 shadow-[0_8px_24px_rgba(15,23,42,0.04)] hover:border-[#B8D5FF] focus-within:border-[#1D6FD1] focus-within:ring-4 focus-within:ring-[#1D6FD1]/10">
                <Search size={18} className="text-[#94A3B8]" />
                <input
                  className="outline-none flex-1 bg-transparent text-[#1C1C1C] placeholder-[#94A3B8]"
                  placeholder="Buscar productos..."
                />
              </label>
            </div>
          </div>

          {/* Acciones derecha */}
          <div className="flex items-center gap-3">
            {/* Carrito (solo público/cliente) */}
            {showCartLink && (
              <Link
                href="/carrito"
                className="relative rounded-full border border-[#F4E3A6] bg-[#FFF9E6] p-3 text-[#1C1C1C] shadow-[0_10px_24px_rgba(245,184,0,0.12)] hover:bg-[#FFD54F]"
              >
                <ShoppingCart size={20} />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EC5DBB] text-white text-xs rounded-full flex items-center justify-center font-bold shadow-sm">
                  {hydrated ? itemCount : 0}
                </span>
              </Link>
            )}

            {/* Si NO está autenticado: botones Entrar/Registro */}
            {!resolvedIsAuth ? (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/login" className="cursor-pointer">
                  <SecondaryButton className="flex items-center gap-2 px-4 py-2 hover:scale-[1.02] transition">
                    <LogIn size={16} />
                    <span>Entrar</span>
                  </SecondaryButton>
                </Link>
                <Link href="/registro" className="cursor-pointer">
                  <PrimaryButton className="flex items-center gap-2 px-4 py-2 hover:scale-[1.02] transition">
                    <UserPlus size={16} />
                    <span>Registro</span>
                  </PrimaryButton>
                </Link>
              </div>
            ) : (
              // Si está autenticado: píldora de rol + menú
              <div className="hidden md:flex items-center gap-2 relative">
                {/* Píldora con rol */}
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D7E7FF] bg-white px-3 text-[#1D6FD1] shadow-[0_10px_24px_rgba(15,23,42,0.05)] hover:bg-[#F7FBFF] transition cursor-pointer"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#EAF4FF] text-[#1D6FD1] text-xs font-bold">
                    {String(resolvedUser?.nombre || "P")
                      .slice(0, 1)
                      .toUpperCase()}
                  </span>
                  <span className="text-xs font-bold">
                    {getRoleLabel(resolvedUser?.rol || resolvedUser?.role)}
                  </span>
                  <ChevronDown size={16} />
                </button>

                {/* Menú desplegable */}
                {menuOpen && (
                  <div
                    className="absolute right-0 top-12 z-50 w-56 rounded-3xl border border-[#F1E7C8] bg-white py-2 shadow-[0_22px_50px_rgba(15,23,42,0.12)]"
                    role="menu"
                  >
                    <Link
                      href={role === "CLIENTE" ? "/cliente" : "/perfil"}
                      className="flex items-center gap-3 px-4 py-2 text-[#1C1C1C] hover:bg-[#FFF5D6] transition"
                      onClick={() => setMenuOpen(false)}
                    >
                      <User size={16} /> Ver perfil
                    </Link>
                    <Link
                      href="/configuracion"
                      className="flex items-center gap-3 px-4 py-2 text-[#1C1C1C] hover:bg-[#FFF5D6] transition"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Settings size={16} /> Configuración
                    </Link>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        handleSignOut();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-[#E53935] hover:bg-[#FFE8E7] transition"
                    >
                      <LogOut size={16} /> Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Botón menú móvil */}
            <button
              className="md:hidden p-2 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#FFF9E6] transition-colors cursor-pointer"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-label="Abrir menú"
            >
              <Menu size={20} className="text-[#1C1C1C]" />
            </button>
          </div>
        </div>

        {/* Menú móvil */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 space-y-4 rounded-[28px] border border-[#F1E7C8] bg-white p-6 shadow-[0_22px_50px_rgba(15,23,42,0.12)]">
            <div className="flex items-center gap-3 h-12 px-4 rounded-full border border-[#E2E8F0] bg-white">
              <Search size={18} className="text-[#94A3B8]" />
              <input
                className="outline-none flex-1 text-[#1C1C1C] placeholder-[#94A3B8] bg-transparent"
                placeholder="Buscar productos..."
              />
            </div>

            <nav className="space-y-3">
              {[...navItems, ...(showCartLink ? [{ href: "/carrito", label: "Carrito" }] : [])].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    handleNavClick(event, item);
                    setIsMenuOpen(false);
                  }}
                  className="block font-semibold text-[#333333] hover:text-[#4A90E2] transition-colors py-2 border-b border-[#F0F0F0]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {!resolvedIsAuth ? (
              <div className="flex flex-col gap-3 pt-2">
                <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                  <SecondaryButton className="w-full flex items-center justify-center gap-2 py-3 cursor-pointer">
                    <LogIn size={16} />
                    Iniciar sesión
                  </SecondaryButton>
                </Link>
                <Link href="/registro" onClick={() => setIsMenuOpen(false)}>
                  <PrimaryButton className="w-full flex items-center justify-center gap-2 py-3 cursor-pointer">
                    <UserPlus size={16} />
                    Crear cuenta
                  </PrimaryButton>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href={role === "CLIENTE" ? "/cliente" : "/perfil"}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#FFF5D6]"
                >
                  <User size={16} /> Ver perfil
                </Link>
                <Link
                  href="/configuracion"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#FFF5D6]"
                >
                  <Settings size={16} /> Configuración
                </Link>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleSignOut();
                  }}
                  className="flex items-center gap-3 px-2 py-2 rounded-lg text-[#E53935] hover:bg-[#FFE8E7]"
                >
                  <LogOut size={16} /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
