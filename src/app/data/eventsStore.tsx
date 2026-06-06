import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { mockEvents, type Event } from "./mockEvents";
import { supabase } from "./supabase";
import { isLocalApiAvailable, localEventsApi } from "./localApi";

type EventInput = Omit<Event, "id" | "registered" | "status" | "tags" | "image"> & {
  tags?: string[];
  image?: string;
};

interface EventsContextValue {
  events: Event[];
  createEvent: (event: EventInput) => Promise<Event>;
  updateEvent: (id: string, event: EventInput) => Promise<Event | undefined>;
  registerForEvent: (id: string) => Promise<Event | undefined>;
  cancelEvent: (id: string) => Promise<Event | undefined>;
}

const STORAGE_KEY = "university-events";
const EventsContext = createContext<EventsContextValue | undefined>(undefined);

interface EventRow {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  capacity: number;
  registered: number;
  image: string;
  organizer: string;
  status: Event["status"];
  tags: string[];
}

function loadEvents() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed: Event[] | null = stored ? (JSON.parse(stored) as Event[]) : null;

    if (!parsed) {
      return mockEvents;
    }

    // Normalize stored events: ensure `image` is present. Prefer existing value,
    // otherwise try to find a matching mock event by id/title, fallback to default.
    const normalized = parsed.map((e) => {
      if (e.image && e.image.trim()) return e;

      const matchById = mockEvents.find((m) => m.id === e.id);
      if (matchById) {
        return { ...e, image: matchById.image };
      }

      const matchByTitle = mockEvents.find((m) => m.title === e.title);
      if (matchByTitle) {
        return { ...e, image: matchByTitle.image };
      }

      return { ...e, image: "tech-conference" };
    });

    return normalized;
  } catch {
    return mockEvents;
  }
}

function createTags(category: string, title: string) {
  const titleTags = title
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z]/g, ""))
    .filter((word) => word.length > 4)
    .slice(0, 2);

  return Array.from(new Set([category, ...titleTags]));
}

function fromRow(row: EventRow): Event {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date,
    time: row.time,
    location: row.location,
    category: row.category,
    capacity: row.capacity,
    registered: row.registered,
    image: row.image,
    organizer: row.organizer,
    status: row.status,
    tags: row.tags,
  };
}

function toRowInput(event: EventInput) {
  return {
    title: event.title,
    description: event.description,
    date: event.date,
    time: event.time,
    location: event.location,
    category: event.category,
    capacity: event.capacity,
    image: event.image?.trim() || "tech-conference",
    organizer: event.organizer,
    tags: event.tags?.length ? event.tags : createTags(event.category, event.title),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>(loadEvents);
  const [useLocalApi, setUseLocalApi] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialEvents() {
      // Always check for local API availability first
      const available = await isLocalApiAvailable();

      if (!isMounted) {
        return;
      }

      if (available) {
        setUseLocalApi(true);
        try {
          const remoteEvents = await localEventsApi.list();
          if (isMounted) {
            setEvents(remoteEvents);
          }
        } catch (error) {
          console.error("Failed to load events from local API:", error);
        }
        return;
      }

      // Fallback to Supabase if local API is not available
      if (supabase) {
        const { data, error } = await supabase
          .from("events")
          .select("*")
          .order("date", { ascending: true });

        if (!isMounted || error || !data) {
          return;
        }

        setEvents((data as EventRow[]).map(fromRow));
      }
    }

    void loadInitialEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }, [events]);

  const value = useMemo<EventsContextValue>(
    () => ({
      events,
      createEvent: async (event) => {
        if (useLocalApi) {
          const created = await localEventsApi.create(event);
          setEvents((current) => [created, ...current]);
          return created;
        }

        if (supabase) {
          const { data, error } = await supabase
            .from("events")
            .insert(toRowInput(event))
            .select()
            .single();

          if (error || !data) {
            throw new Error(error?.message ?? "Event could not be created.");
          }

          const created = fromRow(data as EventRow);
          setEvents((current) => [created, ...current]);
          return created;
        }

        const created: Event = {
          ...event,
          id: crypto.randomUUID(),
          registered: 0,
          status: "upcoming",
          image: event.image?.trim() || "tech-conference",
          tags: event.tags?.length ? event.tags : createTags(event.category, event.title),
        };

        setEvents((current) => [created, ...current]);
        return created;
      },
      updateEvent: async (id, event) => {
        if (useLocalApi) {
          const updated = await localEventsApi.update(id, event);
          setEvents((current) => current.map((existing) => (existing.id === id ? updated : existing)));
          return updated;
        }

        if (supabase) {
          const { data, error } = await supabase
            .from("events")
            .update(toRowInput(event))
            .eq("id", id)
            .select()
            .single();

          if (error || !data) {
            throw new Error(error?.message ?? "Event could not be updated.");
          }

          const updated = fromRow(data as EventRow);
          setEvents((current) => current.map((existing) => (existing.id === id ? updated : existing)));
          return updated;
        }

        let updated: Event | undefined;
        setEvents((current) =>
          current.map((existing) => {
            if (existing.id !== id) {
              return existing;
            }

            updated = {
              ...existing,
              ...event,
              image: event.image?.trim() || existing.image,
              tags: event.tags?.length ? event.tags : createTags(event.category, event.title),
            };

            return updated;
          })
        );

        return updated;
      },
      registerForEvent: async (id) => {
        const event = events.find((item) => item.id === id);

        if (!event || event.status !== "upcoming" || event.registered >= event.capacity) {
          return undefined;
        }

        if (useLocalApi) {
          const updated = await localEventsApi.register(id);
          setEvents((current) => current.map((item) => (item.id === id ? updated : item)));
          return updated;
        }

        if (supabase) {
          const { data, error } = await supabase
            .from("events")
            .update({ registered: event.registered + 1 })
            .eq("id", id)
            .select()
            .single();

          if (error || !data) {
            throw new Error(error?.message ?? "Registration could not be saved.");
          }

          const updated = fromRow(data as EventRow);
          setEvents((current) => current.map((item) => (item.id === id ? updated : item)));
          return updated;
        }

        const updated = {
          ...event,
          registered: event.registered + 1,
        };

        setEvents((current) => current.map((item) => (item.id === id ? updated : item)));
        return updated;
      },
      cancelEvent: async (id) => {
        if (useLocalApi) {
          const updated = await localEventsApi.cancel(id);
          setEvents((current) => current.map((event) => (event.id === id ? updated : event)));
          return updated;
        }

        if (supabase) {
          const { data, error } = await supabase
            .from("events")
            .update({ status: "cancelled" })
            .eq("id", id)
            .select()
            .single();

          if (error || !data) {
            throw new Error(error?.message ?? "Event could not be cancelled.");
          }

          const updated = fromRow(data as EventRow);
          setEvents((current) => current.map((event) => (event.id === id ? updated : event)));
          return updated;
        }

        let updated: Event | undefined;
        setEvents((current) =>
          current.map((event) => {
            if (event.id !== id) {
              return event;
            }

            updated = {
              ...event,
              status: "cancelled",
            };

            return updated;
          })
        );

        return updated;
      },
    }),
    [events, useLocalApi]
  );

  return <EventsContext.Provider value={value}>{children}</EventsContext.Provider>;
}

export function useEvents() {
  const context = useContext(EventsContext);

  if (!context) {
    throw new Error("useEvents must be used inside EventsProvider.");
  }

  return context;
}
