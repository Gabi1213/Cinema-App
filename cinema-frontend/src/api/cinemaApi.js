import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

function getAuthToken() {
  return localStorage.getItem("auth_token") || localStorage.getItem("token") || "";
}

function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Create a dedicated axios instance for the backend
const client = axios.create({
  baseURL: API_BASE,
});

// ---- Cinema APIs ----
// Controller base: /api/cinemas

/**
 * GET /api/cinemas
 * Returns: CinemaDto[]
 */
export async function getAllCinemas() {
  const res = await client.get("/api/cinemas", {
    headers: authHeaders(),
  });
  return res.data;
}

/**
 * GET /api/cinemas/{id}
 * Returns: CinemaDto
 */
export async function getCinemaById(id) {
  if (id == null) throw new Error("getCinemaById: id is required");
  const res = await client.get(`/api/cinemas/${id}`, {
    headers: authHeaders(),
  });
  return res.data;
}

/**
 * GET /api/cinemas/filter?capacity={capacity}
 * Returns: CinemaDto[]
 */
export async function getCinemasByCapacity(capacity) {
  if (capacity == null) throw new Error("getCinemasByCapacity: capacity is required");
  const res = await client.get("/api/cinemas/filter", {
    params: { capacity },
    headers: authHeaders(),
  });
  return res.data;
}

/**
 * POST /api/cinemas
 * Body: CinemaDto
 * Returns: Cinema (entity)
 */
export async function createCinema(cinemaDto) {
  const res = await client.post("/api/cinemas", cinemaDto, {
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });
  return res.data;
}

/**
 * PUT /api/cinemas/{id}
 * Body: CinemaDto (must include same id)
 * Returns: Cinema (entity)
 */
export async function updateCinema(id, cinemaDto) {
  if (id == null) throw new Error("updateCinema: id is required");
  const body = { ...(cinemaDto ?? {}), id };

  const res = await client.put(`/api/cinemas/${id}`, body, {
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });
  return res.data;
}

/**
 * DELETE /api/cinemas/{id}
 * Returns: void
 */
export async function deleteCinema(id) {
  if (id == null) throw new Error("deleteCinema: id is required");
  const res = await client.delete(`/api/cinemas/${id}`, {
    headers: authHeaders(),
  });
  return res.data;
}