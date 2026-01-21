import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getToken } from "../utils";

export function ProtectedRoute() {
    const token = getToken();
    const location = useLocation();

    if (!token) {
        // send user to login + remember where they tried to go
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <Outlet />;
}