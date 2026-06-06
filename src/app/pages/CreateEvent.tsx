import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { ArrowLeft } from "lucide-react";
import { categories } from "../data/mockEvents";
import { toast } from "sonner";
import { useEvents } from "../data/eventsStore";

export function CreateEvent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { createEvent, events, updateEvent } = useEvents();
  const existingEvent = id ? events.find((event) => event.id === id) : undefined;
  const isEditing = Boolean(id);
  const [date, setDate] = useState<string>(
    existingEvent ? existingEvent.date : ""
  );
  const [formData, setFormData] = useState(() => ({
    title: existingEvent?.title ?? "",
    description: existingEvent?.description ?? "",
    time: existingEvent?.time ?? "",
    location: existingEvent?.location ?? "",
    category: existingEvent?.category ?? "",
    capacity: existingEvent ? String(existingEvent.capacity) : "",
    organizer: existingEvent?.organizer ?? "",
    image: existingEvent?.image ?? "",
  }));

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title || !formData.description || !date || !formData.time || 
        !formData.location || !formData.category || !formData.capacity || !formData.organizer) {
      toast.error("Please fill in all required fields");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      date,
      time: formData.time,
      location: formData.location.trim(),
      category: formData.category,
      capacity: Number(formData.capacity),
      organizer: formData.organizer.trim(),
      image: formData.image?.trim(),
    };

    try {
      if (isEditing && id) {
        const updated = await updateEvent(id, payload);

        if (!updated) {
          toast.error("Event could not be updated");
          return;
        }

        toast.success("Event updated successfully");
        navigate(`/events/${id}`);
        return;
      }

      const created = await createEvent(payload);
      toast.success("Event created successfully");
      navigate(`/events/${created.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Event could not be saved");
    }
  };

  if (isEditing && !existingEvent) {
    return (
      <Card className="max-w-3xl p-12 text-center">
        <p className="text-gray-600">Event not found.</p>
        <Button className="mt-4" onClick={() => navigate("/events")}>
          Back to Events
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          {isEditing ? "Edit Event" : "Create New Event"}
        </h2>
        <p className="text-gray-600 mt-1">
          {isEditing ? "Update the details for this university event" : "Fill in the details to create a new university event"}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
            <CardDescription>
              Provide information about your event
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Event Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Annual Tech Symposium 2026"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your event, what attendees can expect, and any special highlights..."
                value={formData.description}
                onChange={handleInputChange}
                rows={5}
                required
              />
            </div>

            {/* Date and Time */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>
                  Event Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">
                  Event Time <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="time"
                  name="time"
                  type="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            {/* Location and Category */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="location">
                  Location <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="location"
                  name="location"
                  placeholder="e.g., Main Auditorium, Building A"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">
                  Category <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.filter((c) => c !== "All").map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Capacity and Organizer */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="capacity">
                  Capacity <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  placeholder="e.g., 500"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organizer">
                  Organizer <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="organizer"
                  name="organizer"
                  placeholder="e.g., Computer Science Department"
                  value={formData.organizer}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">
                Event Image <span className="text-gray-500">(URL or key)</span>
              </Label>
              <Input
                id="image"
                name="image"
                placeholder="e.g., https://... or career-fair"
                value={formData.image}
                onChange={handleInputChange}
              />
              <p className="text-xs text-gray-500">
                Enter a full image URL or one of the built-in image keys like
                <span className="font-medium"> tech-conference</span>,
                <span className="font-medium"> career-fair</span>, or
                <span className="font-medium"> music-festival</span>.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1">
                {isEditing ? "Save Changes" : "Create Event"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
