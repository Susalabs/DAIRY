import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/auth";
import { useEffect, useState } from "react";
import { isTokenExpired } from "../utils/auth";

export default function ProtectedRoute() {
  const { accessToken, hydrateFromStorage } = useAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Hydrate auth state from localStorage
    const hydrate = async () => {
      await hydrateFromStorage();
      setIsHydrated(true);
    };
    hydrate();
  }, [hydrateFromStorage]);

  // Show loading while hydrating
  if (!isHydrated) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Check access token after hydration
  if (!accessToken || isTokenExpired(accessToken)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
