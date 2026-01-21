import axios from "axios";

const API_URL = "http://localhost:8080/api/movie-instances";

export const getMovieInstancesByDate = async (date) => {
    const response = await axios.get(`${API_URL}/by-date`, {
        params: { date }
    });
    return response.data;
};