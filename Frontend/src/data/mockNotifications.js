// src/data/mockNotifications.js

export const MOCK_NOTIFICATIONS = [
  {
    id: "noti_001",
    type: "task",
    title: "Guard Accepted",
    message: "Sagar Thapa accepted your request at Boudha Stupa Gate.",
    createdAt: "2026-02-05T10:23:00.000Z",
    read: false,
  },
  {
    id: "noti_002",
    type: "payment",
    title: "Payment Pending",
    message: "Your task at Durbarmarg Boutique Store is still unpaid.",
    createdAt: "2026-02-06T07:30:00.000Z",
    read: false,
  },
  {
    id: "noti_003",
    type: "system",
    title: "Welcome to Guard Dai",
    message: "Your account is verified. You can now request guards instantly.",
    createdAt: "2026-02-01T09:00:00.000Z",
    read: true,
  },
];
