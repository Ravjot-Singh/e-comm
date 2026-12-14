import { Show, SignInButton, useAuth, UserButton } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from '../lib/api';
import { Link, NavLink } from 'react-router';
import {
  LogInIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  StoreIcon,
} from "lucide-react";
import { useCart } from "../store/cart.js";
import { ThemeMenu } from "./ThemeMenu.jsx";

const navLinkClass = ({ isActive }) =>
  `btn btn-ghost btn-sm md:btn-md relative gap-2 font-medium after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary after:transition-transform after:duration-300 ${
    isActive ? "text-base-content after:scale-x-100" : "text-base-content/70 after:scale-x-0"
  }`;

function Navbar() {

  const { getToken, isSignedIn } = useAuth();
  const cartCount = useCart((s)=> s.items.reduce((n , line) => n+line.quantity , 0));

  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch("/api/me", { getToken: getToken }),
    enabled: isSignedIn
  });

  const role = meData?.user?.role;



  return (
    <header className="sticky top-0 z-50 border-b border-base-300/80 bg-base-100/80 backdrop-blur-lg backdrop-saturate-150">
      <div className="navbar mx-auto min-h-16 max-w-7xl gap-2 px-4 md:px-6">
        <div className="flex-1">
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-field px-1 py-1"
            aria-label="COMMN home"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-content shadow-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              <StoreIcon className="size-5" aria-hidden />
            </span>
            <span className="font-mono text-lg font-bold leading-none tracking-[0.18em] text-base-content">
              COMMN
            </span>
          </Link>
        </div>

        <nav className="flex items-center gap-0.5 md:gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <ShoppingBagIcon className="size-5" aria-hidden />
            <span className="hidden sm:inline">Shop</span>
          </NavLink>

          <Show when={"signed-in"}>
            <NavLink to="/orders" className={navLinkClass}>
              <PackageIcon className="size-5" aria-hidden />
              <span className="hidden sm:inline">Orders</span>
            </NavLink>

            {role === "admin" ? (
              <NavLink to="/admin" className={navLinkClass}>
                <SettingsIcon className="size-5 text-secondary" aria-hidden />
                <span className="hidden sm:inline">Admin</span>
              </NavLink>
            ) : null}
          </Show>

          <NavLink
            to="/cart"
            className={navLinkClass}
            aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
          >
            <span className="relative">
              <ShoppingCartIcon className="size-5" aria-hidden />
              {cartCount > 0 ? (
                <span
                  key={cartCount}
                  className="animate-bump absolute -right-2.5 -top-2.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold leading-none text-primary-content ring-2 ring-base-100"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </span>
            <span className="hidden sm:inline">Cart</span>
          </NavLink>

          <ThemeMenu />

          <Show when={"signed-out"}>
            <SignInButton mode="modal">
              <button type="button" className="btn btn-primary btn-sm ml-1 gap-1.5 px-3">
                <LogInIcon className="size-4" aria-hidden />
                <span className="hidden sm:inline">Sign in</span>
              </button>
            </SignInButton>
          </Show>

          <Show when={"signed-in"}>
            <div className="ml-1 flex items-center gap-2 border-l border-base-300 pl-3">
              <UserButton
                appearance={{ elements: { avatarBox: "h-9 w-9 ring-2 ring-base-300" } }}
              />
              {role === "support" || role === "admin" ? (
                <span className="badge badge-sm hidden border-primary/30 bg-primary/10 font-mono text-[10px] uppercase tracking-wider text-primary md:inline-flex">
                  {role}
                </span>
              ) : null}
            </div>
          </Show>
        </nav>
      </div>
    </header>
  );
}

export default Navbar
