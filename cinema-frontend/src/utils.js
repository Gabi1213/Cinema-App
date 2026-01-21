const TOKEN_KEY = "auth_token";

export function setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

export function setCurrentUserId(userId){
    localStorage.setItem("current_user_id", userId);
}

export function getCurrentUserId(){
    return localStorage.getItem("current_user_id");
}

export function clearLocalStorage(){
    clearToken();
    localStorage.removeItem("current_user_id");
    localStorage.removeItem("selected_cinema_id");
    localStorage.removeItem("selected_cinema_name");
}

export function setCurrentCinemaId(cinemaId){
    localStorage.setItem("selected_cinema_id", cinemaId);
}

export function getCurrentCinemaId(){
    return localStorage.getItem("selected_cinema_id");
}

export function setCurrentCinemaName(cinemaName){
    localStorage.setItem("selected_cinema_name", cinemaName);
}

export function getCurrentCinemaName(){
    return localStorage.getItem("selected_cinema_name");
}