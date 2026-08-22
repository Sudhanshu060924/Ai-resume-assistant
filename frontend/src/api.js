const API_URL = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || data?.detail || "Something went wrong");
  }

  return data;
}

export const api = {
  chat: (message, history) =>
    request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message, history }),
    }),
  feedback: (feedback) =>
    request("/api/feedback", {
      method: "POST",
      body: JSON.stringify({ feedback }),
    }),
};
