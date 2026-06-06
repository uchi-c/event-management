import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Calendar, Users, TrendingUp, MapPin } from "lucide-react";
import { getEventImage } from "../data/eventImages";
import { Link } from "react-router";
import { format, parseISO } from "date-fns";
import { useEvents } from "../data/eventsStore";

export function Dashboard() {
  const { events } = useEvents();
  const upcomingEvents = events
    .filter((e) => e.status === "upcoming")
    .slice(0, 4);

  const totalEvents = events.length;
  const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);
  const totalRegistered = events.reduce((sum, e) => sum + e.registered, 0);
  const upcomingCount = events.filter((e) => e.status === "upcoming").length;

  const stats = [
    {
      title: "Total Events",
      value: totalEvents,
      icon: Calendar,
      description: `${upcomingCount} upcoming`,
      color: "text-blue-600",
    },
    {
      title: "Total Registrations",
      value: totalRegistered.toLocaleString(),
      icon: Users,
      description: `${totalCapacity.toLocaleString()} capacity`,
      color: "text-green-600",
    },
    {
      title: "Attendance Rate",
      value: `${totalCapacity ? Math.round((totalRegistered / totalCapacity) * 100) : 0}%`,
      icon: TrendingUp,
      description: "Average fill rate",
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-gray-600 mt-1">
          Overview of your event management system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-gray-600 mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Upcoming Events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">Upcoming Events</h3>
          <Link to="/events">
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {upcomingEvents.map((event) => (
            <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video w-full overflow-hidden bg-gray-100">
                <img
                  src={getEventImage(event.image)}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-1">{event.title}</CardTitle>
                  <Badge variant="secondary">{event.category}</Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {event.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(parseISO(event.date), "MMM dd, yyyy")} at {event.time}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span className="line-clamp-1">{event.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="h-4 w-4" />
                  <span>
                    {event.registered} / {event.capacity} registered
                  </span>
                </div>
                <div className="pt-2">
                  <Link to={`/events/${event.id}`}>
                    <Button className="w-full">View Details</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
