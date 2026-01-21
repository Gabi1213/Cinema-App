import { Outlet } from "react-router-dom";
import Header from "../components/Header";

export function AppLayout() {
    return (
        <div style={{ minHeight: "100vh" }}>
            <Header />
            <main
              style={{
                padding: 16,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div style={{ width: "100%", maxWidth: 1200 }}>
                <Outlet />
              </div>
            </main>
        </div>
    );
}