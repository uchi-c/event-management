import { Navigate, Outlet, useLocation } from "react-router";
import { Calendar } from "lucide-react";
import { useAuth } from "../data/authStore";

export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-gray-600">
          <Calendar className="h-5 w-5 text-blue-600 animate-pulse" />
          <span className="text-sm font-medium">Loading workspace</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
