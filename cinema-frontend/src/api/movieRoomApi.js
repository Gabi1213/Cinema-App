import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

/* ---------- helpers ---------- */
function getAuthToken() {
    return localStorage.getItem("auth_token") || localStorage.getItem("token") || "";
}

function authHeaders() {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

// shared axios client
const client = axios.create({
    baseURL: `${API_BASE}/api`,
});

/* ---------- MovieRoom APIs ---------- */
/* Controller base: /api/movie-room */

/**
 * GET /api/movie-room
 * Returns: MovieRoomDto[]
 */
export async function getAllMovieRooms() {
    const res = await client.get("/movie-room", {
        headers: authHeaders(),
    });
    return res.data;
}

/**
 * GET /api/movie-room/filter/{cinemaId}
 * Returns: MovieRoomDto[]
 */
export async function getMovieRoomsByCinemaId(cinemaId) {
    if (cinemaId == null) {
        throw new Error("getMovieRoomsByCinemaId: cinemaId is required");
    }

    const res = await client.get(`/movie-room/filter/${cinemaId}`, {
        headers: authHeaders(),
    });
    return res.data;
}

/**
 * GET /api/movie-room/{id}
 * Returns: MovieRoomDto
 */
export async function getMovieRoomById(id) {
    if (id == null) {
        throw new Error("getMovieRoomById: id is required");
    }

    const res = await client.get(`/movie-room/${id}`, {
        headers: authHeaders(),
    });
    return res.data;
}

/**
 * POST /api/movie-room
 * Body: MovieRoomDto
 * Returns: MovieRoom (entity)
 */
export async function createMovieRoom(movieRoomDto) {
    const res = await client.post("/movie-room", movieRoomDto, {
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
        },
    });
    return res.data;
}

/**
 * PUT /api/movie-room/{id}
 * Body: MovieRoomDto (must include same id)
 * Returns: MovieRoom (entity)
 */
export async function updateMovieRoom(id, movieRoomDto) {
    if (id == null) {
        throw new Error("updateMovieRoom: id is required");
    }

    // backend validates id consistency
    const body = { ...(movieRoomDto ?? {}), id };

    const res = await client.put(`/movie-room/${id}`, body, {
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
        },
    });
    return res.data;
}

/**
 * DELETE /api/movie-room/{id}
 */
export async function deleteMovieRoom(id) {
    if (id == null) {
        throw new Error("deleteMovieRoom: id is required");
    }

    const res = await client.delete(`/movie-room/${id}`, {
        headers: authHeaders(),
    });
    return res.data;
}