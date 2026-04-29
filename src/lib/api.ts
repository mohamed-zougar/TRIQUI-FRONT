// URL de notre serveur backend Express Local
const API_URL = "http://localhost:5000/api";

export const authAPI = {
  register: async (userData: any) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Sign up failed.");
    }

    return data;
  },

  login: async (credentials: { identifier: string; password: string }) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed.");
    }

    if (data.token) {
      localStorage.setItem("triqi_token", data.token);
      localStorage.setItem("triqi_user", JSON.stringify(data.user));
    }

    return data;
  },

  completeProfile: async (payload: any) => {
    const response = await fetch(`${API_URL}/auth/complete-profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Profile completion failed.");
    }

    if (data.token) {
      localStorage.setItem("triqi_token", data.token);
      localStorage.setItem("triqi_user", JSON.stringify(data.user));
    }

    return data;
  },

  forgotPassword: async (email: string) => {
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      const detail = data.providerError
        ? `${data.message || "Failed to send code."} ${data.providerError}`
        : data.message;
      throw new Error(detail || "Failed to send code.");
    }

    return data;
  },

  verifyOTP: async (email: string, code: string) => {
    const response = await fetch(`${API_URL}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Invalid code.");
    }

    return data;
  },

  resetPassword: async (token: string, password: string) => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Password reset failed.");
    }

    return data;
  },

  logout: () => {
    localStorage.removeItem("triqi_token");
    localStorage.removeItem("triqi_user");
  },

  getProfile: async () => {
    const token = localStorage.getItem("triqi_token");
    if (!token) throw new Error("You are not authenticated.");

    const response = await fetch(`${API_URL}/auth/profile`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || "Unable to fetch profile.");

    if (data.user) {
      localStorage.setItem("triqi_user", JSON.stringify(data.user));
    }

    return data;
  },

  updateProfile: async (profileData: any) => {
    const token = localStorage.getItem("triqi_token");
    if (!token) throw new Error("You are not authenticated.");

    const response = await fetch(`${API_URL}/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || "Unable to update profile.");

    if (data.user) {
      localStorage.setItem("triqi_user", JSON.stringify(data.user));
    }

    return data;
  },

  getToken: () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("triqi_token");
  },

  getUser: () => {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("triqi_user");
    return user ? JSON.parse(user) : null;
  },
};

// ---------------------------
// Posts API
// ---------------------------
export const postsAPI = {
  listClientPosts: async () => {
    const response = await fetch(`${API_URL}/posts/client`, { method: "GET" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch client posts.");
    return data.posts || [];
  },

  listShipperPosts: async () => {
    const response = await fetch(`${API_URL}/posts/shipper`, { method: "GET" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch shipper posts.");
    return data.posts || [];
  },

  // ✅ NEW: Get ONE shipper post by id
  getShipperPostById: async (id: string | number) => {
    const response = await fetch(`${API_URL}/posts/shipper/${id}`, { method: "GET" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch shipper post.");
    return data.post;
  },

  // ✅ NEW: Get ONE client post by id (optionnel)
  getClientPostById: async (id: string | number) => {
    const response = await fetch(`${API_URL}/posts/client/${id}`, { method: "GET" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch client post.");
    return data.post;
  },

  createClientPost: async (postData: {
    description?: string;
    weight?: number | string;
    volume?: number | string;
    origin_wilaya: string;
    destination: string;
    phone?: string;
    image?: string | null;
  }) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("triqi_token") : null;

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(`${API_URL}/posts/client`, {
      method: "POST",
      headers,
      body: JSON.stringify(postData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to create client post.");
    return data.post;
  },

  createShipperPost: async (postData: {
    origin_wilaya: string;
    destination: string;
    wilaya_passage?: any;
    type?: string;
    weight?: number | string;
    volume?: number | string;
    phone?: string;
    description?: string;
    image?: string | null;
  }) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("triqi_token") : null;

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(`${API_URL}/posts/shipper`, {
      method: "POST",
      headers,
      body: JSON.stringify(postData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to create shipper post.");
    return data.post;
  },

  deleteClientPost: async (id: string | number) => {
    const token = authAPI.getToken();
    if (!token) throw new Error("You are not authenticated.");

    const response = await fetch(`${API_URL}/posts/client/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json().catch(() => ({} as any));
    if (!response.ok) throw new Error(data.message || "Failed to delete client post.");
    return true;
  },

  deleteShipperPost: async (id: string | number) => {
    const token = authAPI.getToken();
    if (!token) throw new Error("You are not authenticated.");

    const response = await fetch(`${API_URL}/posts/shipper/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json().catch(() => ({} as any));
    if (!response.ok) throw new Error(data.message || "Failed to delete shipper post.");
    return true;
  },
  
};