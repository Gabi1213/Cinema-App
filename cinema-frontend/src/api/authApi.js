const API_BASE = "http://localhost:8080";

async function handleResponse(res){
    const contentType = res.headers.get("content-type") ?? "";

    if (!res.ok) {
        // backend returns plain text messages sometimes
        const errorText = contentType.includes("application/json")
            ? JSON.stringify(await res.json())
            : await res.text();
        throw new Error(errorText || `Request failed (${res.status})`);
    }

    // login returns JSON, register returns text in your controller
    if (contentType.includes("application/json")) {
        return (await res.json());
    }

    return (await res.text());
}

export async function loginApi(body) {
    const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    return handleResponse(res);
}

export async function registerApi(body) {
    const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    // returns: "User registered successfully" or error text
    return handleResponse(res);
}