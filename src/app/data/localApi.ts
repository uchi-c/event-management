import type { User } from "@supabase/supabase-js";
import type { Event } from "./mockEvents";

const LOCAL_USER_KEY = "university-events-local-user";

export const isLocalApiEnabled =
  (import.meta.env.VITE_ENABLE_LOCAL_DB as string | undefined) !== "false";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Local database request failed.");
  }

  return response.json() as Promise<T>;
}

export async function isLocalApiAvailable() {
  if (!isLocalApiEnabled) {
    return false;
  }

  try {
    await request<{ ok: boolean }>("/local-db");
    return true;
  } catch {
    return false;
  }
}

export const localEventsApi = {
  list: () => request<Event[]>("/events"),
  create: (event: Omit<Event, "id" | "registered" | "status" | "tags" | "image"> & {
    tags?: string[];
    image?: string;
  }) =>
    request<Event>("/events", {
      method: "POST",
      body: JSON.stringify(event),
    }),
  update: (
    id: string,
    event: Omit<Event, "id" | "registered" | "status" | "tags" | "image"> & {
      tags?: string[];
      image?: string;
    }
  ) =>
    request<Event>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(event),
    }),
  register: (id: string) =>
    request<Event>(`/events/${id}/register`, {
      method: "POST",
    }),
  cancel: (id: string) =>
    request<Event>(`/events/${id}/cancel`, {
      method: "POST",
    }),
};

export function loadLocalUser() {
  try {
    const stored = window.localStorage.getItem(LOCAL_USER_KEY);
    return stored ? (JSON.parse(stored) as User) : null;
  } catch {
    return null;
  }
}

export function saveLocalUser(user: User | null) {
  if (user) {
    window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
    return;
  }

  window.localStorage.removeItem(LOCAL_USER_KEY);
}

export const localAuthApi = {
  signIn: async (email: string, password: string) => {
    const { user } = await request<{ user: User }>("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    saveLocalUser(user);
    return user;
  },
  signUp: async (input: { email: string; password: string; fullName: string }) => {
    const { user } = await request<{ user: User }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(input),
    });
    saveLocalUser(user);
    return user;
  },
  signOut: async () => {
    saveLocalUser(null);
  },
};
