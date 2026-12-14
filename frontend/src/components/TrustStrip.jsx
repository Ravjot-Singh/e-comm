import { CreditCardIcon, HeadphonesIcon, ShieldCheckIcon, TruckIcon } from "lucide-react";

const items = [
  {
    icon: TruckIcon,
    title: "Fulfillment",
    desc: "Structured catalog & inventory-ready model",
  },
  {
    icon: ShieldCheckIcon,
    title: "Secure pay",
    desc: "Encrypted payments and order confirmation",
  },
  {
    icon: CreditCardIcon,
    title: "Transparent",
    desc: "Prices in USD, tax where applicable",
  },
  {
    icon: HeadphonesIcon,
    title: "Human support",
    desc: "Order-scoped chat + optional video",
  },
];

export function TrustStrip() {
  return (
    <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-label="Why shop with us">
      {items.map(({ icon, title, desc }) => {
        const IconCmp = icon;
        return (
          <div key={title} className="group flex gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-base-300 bg-base-100 text-primary transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary/10">
              <IconCmp className="size-5" aria-hidden />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-base-content">{title}</h3>
              <p className="mt-0.5 text-sm text-base-content/60">{desc}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
