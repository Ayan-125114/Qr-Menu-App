const DEFAULT_API_URL = import.meta.env.PROD ? "" : "http://localhost:5000";
const API_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(
  /\/$/,
  ""
);

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }

  return data;
}

// --- Menu API ---

export async function fetchMenu() {
  const items = await request("/api/menu");
  return items.map((item) => ({ ...item, id: item._id }));
}

export async function createMenuItem(payload) {
  const item = await request("/api/menu", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return { ...item, id: item._id };
}

export async function updateMenuItem(id, payload) {
  const item = await request(`/api/menu/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return { ...item, id: item._id };
}

export async function deleteMenuItem(id) {
  return request(`/api/menu/${id}`, {
    method: "DELETE",
  });
}

export async function seedSampleMenu() {
  const items = await request("/api/menu/seed", {
    method: "POST",
  });
  return items.map((item) => ({ ...item, id: item._id }));
}

// --- Orders API ---

export async function fetchOrders() {
  return request("/api/orders");
}

export async function createOrder(payload) {
  return request("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateOrderStatus(orderId, status) {
  return request(`/api/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
