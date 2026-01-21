import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

function getAuthToken() {
  return localStorage.getItem("auth_token") || localStorage.getItem("token") || "";
}

function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Shared axios instance
const client = axios.create({
  baseURL: `${API_BASE}/api`,
});

// ---- Reservation APIs ----
// Controller base: /api/reservations

/**
 * interface ReservationDto {
 *     id: number;
 *     tickets: string;
 *     customer_id: number;
 *     movie_instance_id: number;
 * }
 */

/**
 * GET /api/reservations
 * Returns: ReservationDto[]
 */
export async function getAllReservations() {
  const res = await client.get("/reservations", {
    headers: authHeaders(),
  });
  return res.data;
}

/**
 * GET /api/reservations/{id}
 * Returns: ReservationDto
 */
export async function getReservationById(id) {
  if (id == null) throw new Error("getReservationById: id is required");
  const res = await client.get(`/reservations/${id}`, {
    headers: authHeaders(),
  });
  return res.data;
}

/**
 * POST /api/reservations
 * Body: ReservationDto (supports 'tickets' as comma-separated seat numbers)
 * Returns: Reservation (entity)
 */
export async function createReservation(reservationDto) {
  const res = await client.post("/reservations", reservationDto, {
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });
  return res.data;
}

/**
 * PUT /api/reservations/{id}
 * Body: ReservationDto (supports 'tickets' as comma-separated seat numbers; must include same id)
 * Returns: Reservation (entity)
 */
export async function updateReservation(id, reservationDto) {
  if (id == null) throw new Error("updateReservation: id is required");

  // Ensure body contains the same id as the path (matches your controller validation)
  const body = { ...(reservationDto ?? {}), id };

  const res = await client.put(`/reservations/${id}`, body, {
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });
  return res.data;
}

/**
 * DELETE /api/reservations/{id}
 * Returns: void
 */
export async function deleteReservation(id) {
  if (id == null) throw new Error("deleteReservation: id is required");
  const res = await client.delete(`/reservations/${id}`, {
    headers: authHeaders(),
  });
  return res.data;
}