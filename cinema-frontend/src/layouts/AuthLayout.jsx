import { Outlet } from "react-router-dom";

export function AuthLayout() {
    return (
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
            <div style={{ width: 360 }}>
                <Outlet />
            </div>
        </div>
    );
}