export interface Event {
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
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  tags: string[];
}

export const mockEvents: Event[] = [
  {
    id: "1",
    title: "Annual Tech Symposium 2026",
    description: "Join us for an exciting day of technology talks, workshops, and networking opportunities. Industry leaders will share insights on AI, blockchain, and emerging technologies.",
    date: "2026-06-15",
    time: "09:00 AM",
    location: "Main Auditorium, Building A",
    category: "Technology",
    capacity: 500,
    registered: 342,
    image: "tech-conference",
    organizer: "Computer Science Department",
    status: "upcoming",
    tags: ["Technology", "Networking", "Workshops"]
  },
  {
    id: "2",
    title: "Career Fair 2026",
    description: "Meet with top employers and explore internship and job opportunities. Over 100 companies will be present to discuss career paths and hiring.",
    date: "2026-06-10",
    time: "10:00 AM",
    location: "University Sports Complex",
    category: "Career",
    capacity: 1000,
    registered: 856,
    image: "career-fair",
    organizer: "Career Services Office",
    status: "upcoming",
    tags: ["Career", "Networking", "Recruitment"]
  },
  {
    id: "3",
    title: "Summer Music Festival",
    description: "A celebration of music featuring student bands, orchestral performances, and guest artists. Food trucks and art exhibitions will also be available.",
    date: "2026-07-20",
    time: "05:00 PM",
    location: "Campus Green",
    category: "Arts & Culture",
    capacity: 2000,
    registered: 1245,
    image: "music-festival",
    organizer: "Student Activities Committee",
    status: "upcoming",
    tags: ["Music", "Arts", "Festival"]
  },
  {
    id: "4",
    title: "Research Showcase",
    description: "Students and faculty present their latest research findings across all disciplines. Poster presentations and oral presentations will be featured.",
    date: "2026-06-05",
    time: "01:00 PM",
    location: "Science Building, Halls 1-3",
    category: "Academic",
    capacity: 300,
    registered: 178,
    image: "research-poster",
    organizer: "Graduate Studies Office",
    status: "upcoming",
    tags: ["Research", "Academic", "Science"]
  },
  {
    id: "5",
    title: "Spring Sports Championship",
    description: "Cheer on our university teams as they compete in basketball, volleyball, and track & field championships.",
    date: "2026-06-01",
    time: "02:00 PM",
    location: "Athletic Stadium",
    category: "Sports",
    capacity: 3000,
    registered: 2134,
    image: "sports-event",
    organizer: "Athletics Department",
    status: "ongoing",
    tags: ["Sports", "Competition", "Team Spirit"]
  },
  {
    id: "6",
    title: "Alumni Networking Night",
    description: "Connect with successful alumni and build your professional network. Enjoy dinner and conversations about career paths and opportunities.",
    date: "2026-06-08",
    time: "06:30 PM",
    location: "University Club, 5th Floor",
    category: "Networking",
    capacity: 150,
    registered: 142,
    image: "networking-event",
    organizer: "Alumni Relations",
    status: "upcoming",
    tags: ["Networking", "Alumni", "Professional Development"]
  },
  {
    id: "7",
    title: "Sustainability Workshop Series",
    description: "Learn about sustainable practices, renewable energy, and how to make a positive environmental impact. Hands-on workshops and expert speakers.",
    date: "2026-06-12",
    time: "03:00 PM",
    location: "Environmental Sciences Lab",
    category: "Workshop",
    capacity: 80,
    registered: 67,
    image: "sustainability-workshop",
    organizer: "Environmental Club",
    status: "upcoming",
    tags: ["Sustainability", "Environment", "Workshop"]
  },
  {
    id: "8",
    title: "International Food Festival",
    description: "Experience flavors from around the world prepared by international students. Cultural performances and exhibitions celebrating diversity.",
    date: "2026-05-25",
    time: "11:00 AM",
    location: "Student Center Plaza",
    category: "Cultural",
    capacity: 800,
    registered: 654,
    image: "food-festival",
    organizer: "International Student Association",
    status: "completed",
    tags: ["Cultural", "Food", "International"]
  }
];

export const categories = [
  "All",
  "Technology",
  "Career",
  "Arts & Culture",
  "Academic",
  "Sports",
  "Networking",
  "Workshop",
  "Cultural"
];
