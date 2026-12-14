import { Link } from "react-router";
import { HeadphonesIcon, StoreIcon } from "lucide-react";
import { TrustStrip } from "./TrustStrip";

const linkClass = "text-base-content/70 transition-colors hover:text-primary";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-base-300 bg-base-200">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="border-b border-base-300 py-10">
          <TrustStrip />
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-content">
                <StoreIcon className="size-4" aria-hidden />
              </span>
              <span className="font-mono text-base font-bold tracking-[0.18em] text-base-content">
                COMMN
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-base-content/60">
              Curated hardware and workspace tools. Paid orders include priority support; chat with
              our team and join a video call when we share a link.
            </p>
          </div>

          <div>
            <h3 className="mono-label text-base-content/45">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className={linkClass}>
                  All products
                </Link>
              </li>
              <li>
                <Link to="/cart" className={linkClass}>
                  Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className={linkClass}>
                  Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mono-label text-base-content/45">Support</h3>
            <ul className="mt-4 space-y-2 text-sm text-base-content/65">
              <li className="flex items-start gap-2">
                <HeadphonesIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <span>Order-scoped chat after payment; video links shared in-thread.</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mono-label text-base-content/45">Company</h3>
            <p className="mt-4 text-sm text-base-content/60">
              Built for teams who care about clear specs, fast fulfillment, and human support when
              it matters.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-base-300 py-6 sm:flex-row">
          <p className="text-xs text-base-content/50">
            © {new Date().getFullYear()} CommN Supply
          </p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-base-content/40">
            All prices in USD
          </p>
        </div>
      </div>
    </footer>
  );
}
