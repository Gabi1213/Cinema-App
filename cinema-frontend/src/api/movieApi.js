import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

function getAuthToken() {
  return localStorage.getItem("auth_token") || localStorage.getItem("token") || "";
}

function getSelectedCinemaName() {
  return localStorage.getItem("selected_cinema_name");
}

// Shared axios instance
const client = axios.create({
  baseURL: `${API_BASE}/api`,
});

function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * GET /api/movie-instances/by-date
 * Params:
 *  - date (required)
 *  - cinemaName (optional, read from localStorage)
 */
export async function getMovieInstancesByDate(date) {
  if (!date) throw new Error("getMovieInstancesByDate: date is required");

  const cinemaName = getSelectedCinemaName();

  const response = await client.get("/movie-instances/by-date", {
    params: {
      date,
      ...(cinemaName ? { cinemaName } : {}),
    },
    headers: authHeaders(),
  });

  return response.data;
}

/**
 * GET /api/movies/{id}
 */
export async function getMovieById(id) {
    if (id == null) throw new Error("getMovieById: id is required");

    const response = await client.get(`/movies/${id}`, {
        headers: authHeaders(),
    });

    return response.data;
}