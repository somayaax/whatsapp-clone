import { useEffect, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const status = useAuthStore((s) => s.status);
  const loadSession = useAuthStore((s) => s.loadSession);

  useEffect(() => {
    if (status === "idle") {
      void loadSession();
    }
  }, [status, loadSession]);

  if (status === "idle" || status === "loading") {
    return null;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}
