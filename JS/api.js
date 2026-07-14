const API = "http://192.168.29.116:5001";

export async function signup(data) {
    return fetch(`${API}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
}
