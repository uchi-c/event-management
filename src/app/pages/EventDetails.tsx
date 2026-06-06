import { useParams, Link, useNavigate } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Separator } from "../components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Calendar, MapPin, Users, Clock, Building2, Tag, ArrowLeft } from "lucide-react";
import { getEventImage } from "../data/eventImages";
import { format, parseISO } from "date-fns";
import { useEvents } from "../data/eventsStore";
import { toast } from "sonner";

export function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cancelEvent, events, registerForEvent } = useEvents();
  const event = events.find((e) => e.id === id);

  if (!event) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Card className="p-12 text-center">
          <p className="text-gray-600">Event not found.</p>
          <Link to="/events" className="mt-4 inline-block">
            <Button>Back to Events</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const registrationPercentage = (event.registered / event.capacity) * 100;
  const spotsLeft = event.capacity - event.registered;
  const attendees = Array.from({ length: Math.min(event.registered, 12) }, (_, index) => ({
    id: `${event.id}-${index + 1}`,
    name: `Attendee ${index + 1}`,
    email: `attendee${index + 1}@university.edu`,
  }));

  const handleRegister = async () => {
    try {
      const updated = await registerForEvent(event.id);

      if (!updated) {
        toast.error("Registration is not available for this event");
        return;
      }

      toast.success("Registration confirmed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    }
  };

  const handleCancelEvent = async () => {
    try {
      const updated = await cancelEvent(event.id);

      if (!updated) {
        toast.error("Event could not be cancelled");
        return;
      }

      toast.success("Event cancelled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Event could not be cancelled");
    }
  };

  const handleDownloadReport = () => {
    const rows = [
      ["Title", event.title],
      ["Status", event.status],
      ["Category", event.category],
      ["Date", event.date],
      ["Time", event.time],
      ["Location", event.location],
      ["Organizer", event.organizer],
      ["Capacity", String(event.capacity)],
      ["Registered", String(event.registered)],
      ["Spots Left", String(Math.max(spotsLeft, 0))],
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");

    link.href = url;
    link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-video w-full overflow-hidden bg-gray-100">
              <img
                src={getEventImage(event.image)}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{event.category}</Badge>
                    <Badge
                      variant={
                        event.status === "upcoming"
                          ? "default"
                          : event.status === "ongoing"
                          ? "destructive"
                          : "outline"
                      }
                    >
                      {event.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-3xl">{event.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">About This Event</h3>
                <p className="text-gray-600 leading-relaxed">{event.description}</p>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Date</p>
                    <p className="text-sm text-gray-600">
                      {format(parseISO(event.date), "EEEE, MMMM dd, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Time</p>
                    <p className="text-sm text-gray-600">{event.time}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-sm text-gray-600">{event.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Organizer</p>
                    <p className="text-sm text-gray-600">{event.organizer}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="h-5 w-5 text-gray-500" />
                  <h3 className="font-semibold">Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Registration</CardTitle>
              <CardDescription>
                {spotsLeft > 0
                  ? `${spotsLeft} spots remaining`
                  : "Event is full"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium">Capacity</span>
                  </div>
                  <span className="text-sm font-bold">
                    {event.registered} / {event.capacity}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      registrationPercentage >= 90
                        ? "bg-red-600"
                        : registrationPercentage >= 75
                        ? "bg-yellow-600"
                        : "bg-green-600"
                    }`}
                    style={{ width: `${registrationPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {registrationPercentage.toFixed(1)}% filled
                </p>
              </div>

              {event.status === "upcoming" && (
                <Button className="w-full" disabled={spotsLeft === 0} onClick={handleRegister}>
                  {spotsLeft === 0 ? "Event Full" : "Register Now"}
                </Button>
              )}

              {event.status === "ongoing" && (
                <Badge variant="destructive" className="w-full justify-center py-2">
                  Event in Progress
                </Badge>
              )}

              {event.status === "completed" && (
                <Badge variant="outline" className="w-full justify-center py-2">
                  Event Completed
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full" onClick={() => navigate(`/events/${event.id}/edit`)}>
                Edit Event
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    View Attendees
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Attendees</DialogTitle>
                    <DialogDescription>
                      Showing {attendees.length} of {event.registered} registered attendees.
                    </DialogDescription>
                  </DialogHeader>
                  {attendees.length === 0 ? (
                    <p className="text-sm text-gray-600">No attendees registered yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {attendees.map((attendee) => (
                        <div key={attendee.id} className="rounded-md border p-3">
                          <p className="font-medium">{attendee.name}</p>
                          <p className="text-sm text-gray-600">{attendee.email}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </DialogContent>
              </Dialog>
              <Button variant="outline" className="w-full" onClick={handleDownloadReport}>
                Download Report
              </Button>
              <Separator className="my-2" />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full" disabled={event.status === "cancelled"}>
                    {event.status === "cancelled" ? "Event Cancelled" : "Cancel Event"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this event?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will mark the event as cancelled across the dashboard, event list, and details page.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep Event</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancelEvent}>Cancel Event</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
