import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "lucide-react";

const ADDED_MS = 1500;

/**
 * Button that calls `onAdd` exactly like a plain button, then shows a short
 * "Added ✓" confirmation. Clicking again while confirmed still adds again.
 */
export function AddToCartButton({ onAdd, label, icon: Icon, className = "", iconClassName = "size-4" }) {
  const [added, setAdded] = useState(false);
  const [pulse, setPulse] = useState(0);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleClick() {
    onAdd();
    setAdded(true);
    setPulse((n) => n + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), ADDED_MS);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`btn gap-1.5 transition-colors duration-300 ${added ? "btn-success" : "btn-primary"} ${className}`}
    >
      {added ? (
        <CheckIcon key={pulse} className={`${iconClassName} animate-pop`} strokeWidth={3} aria-hidden />
      ) : Icon ? (
        <Icon className={iconClassName} aria-hidden />
      ) : null}
      <span>{added ? "Added" : label}</span>
      <span className="sr-only" aria-live="polite">
        {added ? "Added to cart" : ""}
      </span>
    </button>
  );
}
