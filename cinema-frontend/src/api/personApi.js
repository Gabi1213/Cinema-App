import axios from "axios";

const API_URL = "http://localhost:8080/api";

export async function getPersonDetails(userId) {
    const response = await axios.get(
        `${API_URL}/persons/byUserId/${userId}`,
    );
    return response.data;
}

export async function updatePersonDetails(personData) {
    const response = await axios.put(
        `${API_URL}/persons/${personData.id}`,
        {...personData}
    );
    return response.data;
}