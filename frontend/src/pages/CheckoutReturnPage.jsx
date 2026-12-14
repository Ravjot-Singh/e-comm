import { Link, useSearchParams } from "react-router";
import { useCart } from "../store/cart.js";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { CheckCircle2Icon, PackageIcon } from "lucide-react";

function CheckoutReturnPage() {

    const clearCart = useCart((s) => s.clear);
    const [params] = useSearchParams();
    const checkoutId = params.get("checkout_id");

    const queryClient = useQueryClient();

    useEffect(() => {

        clearCart();
        queryClient.invalidateQueries({ queryKey: ["orders"] });

    }, [queryClient, clearCart]);


    return (
        <div className="mx-auto max-w-lg rounded-box border border-base-300 bg-base-100 px-6 py-12 text-center sm:px-10">
            <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary ring-8 ring-primary/5">
                <CheckCircle2Icon className="size-9 animate-pop" aria-hidden />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">Thanks for your order</h1>

            <p className="mt-4 leading-relaxed text-base-content/70">
                Your order is created after payment is confirmed. Open it from your orders list for{" "}
                <strong className="text-base-content">support chat</strong> (it appears there as{" "}
                <strong className="text-base-content">paid</strong>). We&apos;ll send video invites in that
                thread when needed.
            </p>

            {checkoutId ? (
                <p className="mt-4 inline-block rounded-field bg-base-200 px-3 py-1.5 font-mono text-xs text-base-content/55">Checkout: {checkoutId}</p>
            ) : null}

            <Link to="/orders" className="btn btn-primary mt-8 gap-2">
                <PackageIcon className="size-4" aria-hidden />
                View orders
            </Link>
        </div>
    );
}

export default CheckoutReturnPage
