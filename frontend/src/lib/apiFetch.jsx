const API_BASE_URL = "http://127.0.0.1:8000";

export async function apiFetch(endpoint, options = {}) {
  let accessToken = localStorage.getItem("access_token");

  const makeRequest = (token) => {
    const headers = {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  };

  let response = await makeRequest(accessToken);

  // توکن هنوز معتبر است
  if (response.status !== 401) {
    return response;
  }

  const refreshToken = localStorage.getItem("refresh_token");

  // Refresh Token نداریم
  if (!refreshToken) {
    redirectToAuth();
    return;
  }

  const refreshResponse = await fetch(
    `${API_BASE_URL}/api/v1/users/token/refresh/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    }
  );

  // Refresh Token منقضی شده
  if (!refreshResponse.ok) {
    redirectToAuth();
    return;
  }

  const data = await refreshResponse.json();

  localStorage.setItem("access_token", data.access);

  // درخواست اصلی با Access Token جدید
  response = await makeRequest(data.access);

  return response;
}

function redirectToAuth() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");

  window.location.href = "/auth/";
}
