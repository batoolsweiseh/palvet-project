import { supabase } from './supabase';

const BASE_URL = "/api";



// Helper to get headers
const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');

    const userId = localStorage.getItem('userId');
    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    if (userId) {

        headers["X-User-Id"] = userId;
    }

    return headers;
};

// Global Response Handler
const handleResponse = async (response) => {
    // Don't automatically logout on 401 - let components handle it
    // This prevents automatic logout when there are temporary API issues
    if (response.status === 401) {
        console.warn('[API] 401 Unauthorized - Authentication error');
        const text = await response.text();
        throw new Error(text || 'Unauthorized');
    }

    const text = await response.text();
    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${text}`);
    }

    try {
        return JSON.parse(text);
    } catch (e) {
        return text;
    }
};

export const api = {
    get: async (endpoint, options = {}) => {
        const url = endpoint.startsWith("http")
            ? endpoint
            : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

        const authHeaders = getAuthHeaders();
        const headers = { ...authHeaders, ...options.headers };
        delete headers["Content-Type"]; // GET requests don't need Content-Type

        const response = await fetch(url, { ...options, headers });
        return handleResponse(response);
    },

    post: async (endpoint, data) => {
        const url = endpoint.startsWith("http")
            ? endpoint
            : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
        const response = await fetch(url, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    },

    put: async (endpoint, data) => {
        const url = endpoint.startsWith("http")
            ? endpoint
            : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
        const response = await fetch(url, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    },

    delete: async (endpoint, id) => {
        // ID is optional if embedded in endpoint, but best practice is to pass it.
        // If passed, we append it.

        let url = endpoint.startsWith("http")
            ? endpoint
            : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

        if (id) {
            const separator = url.includes('?') ? '&' : '?';
            url = `${url}${separator}id=${id}`;
        }

        const headers = getAuthHeaders();

        const response = await fetch(url, {
            method: "DELETE",
            headers: headers
        });
        return handleResponse(response);
    },

    upload: async (endpoint, formData) => {
        const url = endpoint.startsWith("http")
            ? endpoint
            : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

        const token = localStorage.getItem('authToken');
        const headers = {};
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: formData
        });
        return handleResponse(response);
    },

    // Supabase Helpers (Like Athar Project)
    from: (table) => {
        return supabase.from(table);
    },

    // Legacy Image URL Helper (Update to use Supabase Storage if needed)
    getImageUrl: (path) => {
        if (!path) return null;
        if (path.startsWith('http') || path.startsWith('data:')) return path;

        // If it starts with a Supabase URL, return as is
        if (path.includes('supabase.co')) return path;

        // If it already has the project prefix, keep it (Vite will proxy it)
        if (path.startsWith('/pets-project/')) return path;

        // If it starts with /uploads, prepend the project root
        if (path.startsWith('/uploads/')) {
            return `/pets-project/php-backend${path}`;
        }

        // If it doesn't have a leading slash, assume it's relative to uploads
        if (!path.startsWith('/')) {
            return `/pets-project/php-backend/uploads/${path}`;
        }

        return path;
    }
};
