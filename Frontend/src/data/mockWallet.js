// src/data/mockWallet.js

export const MOCK_WALLET = {
  balance: 2350,
  currency: "NPR",

  transactions: [
    {
      id: "txn_001",
      type: "debit",
      amount: 1800,
      title: "Payment for Boudha Task",
      createdAt: "2026-02-05T10:25:00.000Z",
      status: "success",
    },
    {
      id: "txn_002",
      type: "credit",
      amount: 5000,
      title: "Wallet Top-up",
      createdAt: "2026-02-03T09:12:00.000Z",
      status: "success",
    },
    {
      id: "txn_003",
      type: "debit",
      amount: 6000,
      title: "Payment for Baneshwor Site",
      createdAt: "2026-01-25T08:10:00.000Z",
      status: "success",
    },
  ],
};
