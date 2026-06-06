export const eventImages: Record<string, string> = {
  "tech-conference": "https://images.unsplash.com/photo-1761223976241-e9068813774b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWNoJTIwY29uZmVyZW5jZSUyMGF1ZGl0b3JpdW18ZW58MXx8fHwxNzc5OTU1NTgwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "career-fair": "https://images.unsplash.com/photo-1767974817923-7e36959bed68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqb2IlMjBmYWlyJTIwcmVjcnVpdG1lbnR8ZW58MXx8fHwxNzc5OTU1NTg0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "music-festival": "https://images.unsplash.com/photo-1582711012124-a56cf82307a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvdXRkb29yJTIwbXVzaWMlMjBmZXN0aXZhbHxlbnwxfHx8fDE3Nzk3ODUxMzR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "research-poster": "https://images.unsplash.com/photo-1771344488060-f6b32a503b34?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXNlYXJjaCUyMHBvc3RlciUyMHByZXNlbnRhdGlvbnxlbnwxfHx8fDE3Nzk5NTU1ODF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "sports-event": "https://images.unsplash.com/photo-1562506265-8de78e8c8f70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwc3BvcnRzJTIwc3RhZGl1bXxlbnwxfHx8fDE3Nzk5NTU1ODF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "networking-event": "https://images.unsplash.com/photo-1531058020387-3be344556be6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBuZXR3b3JraW5nJTIwZXZlbnR8ZW58MXx8fHwxNzc5ODgwMjM2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "sustainability-workshop": "https://images.unsplash.com/photo-1635321101901-7ac6eec3d371?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXN0YWluYWJpbGl0eSUyMHdvcmtzaG9wJTIwZW52aXJvbm1lbnR8ZW58MXx8fHwxNzc5OTU1NTgyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  "food-festival": "https://images.unsplash.com/photo-1638132704781-d1bdc0f43a6c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbnRlcm5hdGlvbmFsJTIwZm9vZCUyMGZlc3RpdmFsfGVufDF8fHx8MTc3OTk1NTU4Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
};

export function getEventImage(image: string | undefined) {
  if (!image) {
    return eventImages["tech-conference"];
  }

  return eventImages[image] ?? image;
}

export const eventImageOptions = Object.keys(eventImages).map((key) => ({
  value: key,
  label: key.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
}));
