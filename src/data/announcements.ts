export type Announcement = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
};

// Shop announcements shown in the notification center. When the backend is live
// these come from the notifications table instead.
export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-welcome',
    title: 'Welcome to the new 9TO9 app',
    body: 'Order, track delivery in real time, and earn points on every order.',
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'ann-hours',
    title: 'Open daily, 9AM to 9PM',
    body: 'Express delivery across Lusaka. Fresh. Flavorful. Always Yours.',
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
  },
];
