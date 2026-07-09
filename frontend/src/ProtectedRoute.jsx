import { useAuth } from "@clerk/react";
import { Navigate, Outlet } from "react-router";
import PageLoader from "./components/PageLoader";

export default function ProtectedRoute() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <PageLoader />;
  }

  if (!isSignedIn) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}