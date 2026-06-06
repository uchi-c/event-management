import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "./components/ui/sonner";
import { EventsProvider } from "./data/eventsStore";
import { AuthProvider } from "./data/authStore";

export default function App() {
  return (
    <AuthProvider>
      <EventsProvider>
        <RouterProvider router={router} />
        <Toaster />
      </EventsProvider>
    </AuthProvider>
  );
}
