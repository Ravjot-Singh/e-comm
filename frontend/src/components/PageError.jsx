import { Link } from "react-router";
import { AlertCircleIcon } from "lucide-react";

export function PageError({ message, action }) {
  return (
    <div className="flex flex-col items-center rounded-box border border-base-300 bg-base-100 px-6 py-12 text-center" role="alert">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-error/10 text-error">
        <AlertCircleIcon className="size-6" aria-hidden />
      </span>
      <p className="max-w-md text-base-content/70">{message}</p>
      {action ? (
        <Link to={action.to} className="btn btn-primary btn-sm mt-4">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}