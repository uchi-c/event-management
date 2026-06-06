import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Dashboard } from "./pages/Dashboard";
import { Events } from "./pages/Events";
import { EventDetails } from "./pages/EventDetails";
import { CreateEvent } from "./pages/CreateEvent";
import { Login } from "./pages/Login";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  { path: "/login", Component: Login },
  {
    Component: ProtectedRoute,
    children: [
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: Dashboard },
          { path: "events", Component: Events },
          { path: "events/:id", Component: EventDetails },
          { path: "create", Component: CreateEvent },
          { path: "events/:id/edit", Component: CreateEvent },
          { path: "*", Component: NotFound },
        ],
      },
    ],
  },
]);
