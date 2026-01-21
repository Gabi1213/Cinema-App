import { createBrowserRouter, Navigate } from "react-router-dom";

import { AuthLayout } from "./layouts/AuthLayout";
import { AppLayout } from "./layouts/AppLayout";

import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import SchedulePage from "./pages/SchedulePage";
import {ProfilePage} from "./pages/ProfilePage";
import {ProtectedRoute} from "./components/ProtectedRoute";

export const router = createBrowserRouter([
    // Public/auth pages (no header)
    {
        element: <AuthLayout />,
        children: [
            { path: "/login", element: <LoginPage /> },
            { path: "/register", element: <RegisterPage /> },
            { path: "/", element: <Navigate to="/login" replace /> },
        ],
    },

    // App pages (with header)
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    { path: "/dashboard", element: <SchedulePage /> },
                    { path: "/profile", element: <ProfilePage /> },
                    // add more protected routes here
                ],
            },
        ],
    },

    // fallback
    { path: "*", element: <Navigate to="/login" replace /> },
]);