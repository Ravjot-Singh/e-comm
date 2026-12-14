const STYLES = {
  paid: "border-success/30 bg-success/10 text-success",
  pending: "border-warning/50 bg-warning/15 text-base-content",
  failed: "border-error/30 bg-error/10 text-error",
};

const DOTS = {
  paid: "bg-success",
  pending: "bg-warning",
  failed: "bg-error",
};

/** Soft-tinted order status pill with a coloured dot. */
export function StatusBadge({ status, size = "sm" }) {
  const style = STYLES[status] ?? STYLES.failed;
  const dot = DOTS[status] ?? DOTS.failed;
  const pad = size === "lg" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold capitalize ${pad} ${style}`}>
      <span className={`size-1.5 rounded-full ${dot}`} aria-hidden />
      {status}
    </span>
  );
}
