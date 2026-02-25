// src/data/mockClientTasks.js

export const MOCK_TASKS = [
  {
    id: "task_001",
    clientId: "client_001",
    location: "Civil Mall Parking Area, Kathmandu",
    description: "Need a guard for parking safety during night hours.",
    days: 3,
    shift: "night", // day | night | full
    priority: "high", // high | medium | low
    status: "pending", // pending | accepted | ongoing | completed | cancelled
    totalPrice: 4500,
    paid: false,

    assignedGuard: null, // because pending

    createdAt: "2026-02-07T14:30:00.000Z",
    updatedAt: "2026-02-07T14:30:00.000Z",
  },

  {
    id: "task_002",
    clientId: "client_001",
    location: "Boudha Stupa Gate, Kathmandu",
    description:
      "Need a guard for crowd management and safety near entrance.",
    days: 1,
    shift: "day",
    priority: "medium",
    status: "accepted",
    totalPrice: 1800,
    paid: true,

    assignedGuard: {
      id: "guard_019",
      name: "Sagar Thapa",
      phone: "98XXXXXXXX",
      avatar: "https://i.pravatar.cc/150?img=12",
      rating: 4.7,
      completedTasks: 128,
      trustScore: 91,
    },

    createdAt: "2026-02-05T10:00:00.000Z",
    updatedAt: "2026-02-05T10:22:00.000Z",
  },

  {
    id: "task_003",
    clientId: "client_001",
    location: "Durbarmarg Boutique Store",
    description:
      "Need a professional guard for shop security and customer safety.",
    days: 7,
    shift: "full",
    priority: "high",
    status: "ongoing",
    totalPrice: 18900,
    paid: false,

    assignedGuard: {
      id: "guard_007",
      name: "Ramesh Gurung",
      phone: "98XXXXXXXX",
      avatar: "https://i.pravatar.cc/150?img=18",
      rating: 4.9,
      completedTasks: 302,
      trustScore: 96,
    },

    createdAt: "2026-02-02T07:00:00.000Z",
    updatedAt: "2026-02-06T07:00:00.000Z",
  },

  {
    id: "task_004",
    clientId: "client_001",
    location: "Baneshwor Construction Site",
    description:
      "Need a guard to protect materials and equipment at night.",
    days: 5,
    shift: "night",
    priority: "low",
    status: "completed",
    totalPrice: 6000,
    paid: true,

    assignedGuard: {
      id: "guard_034",
      name: "Bikash Shrestha",
      phone: "98XXXXXXXX",
      avatar: "https://i.pravatar.cc/150?img=8",
      rating: 4.6,
      completedTasks: 89,
      trustScore: 87,
    },

    createdAt: "2026-01-20T15:00:00.000Z",
    updatedAt: "2026-01-25T08:00:00.000Z",
  },

  {
    id: "task_005",
    clientId: "client_001",
    location: "Koteshwor Apartment Block A",
    description:
      "Need a guard for entrance gate and visitor log management.",
    days: 2,
    shift: "day",
    priority: "medium",
    status: "cancelled",
    totalPrice: 3200,
    paid: false,

    assignedGuard: null,

    createdAt: "2026-01-28T09:00:00.000Z",
    updatedAt: "2026-01-28T10:00:00.000Z",
  },
];
