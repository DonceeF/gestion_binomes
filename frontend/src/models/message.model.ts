export type UserRole = "ADMIN" | "STUDENT" | "PROF";

export interface Message {
  id: string;
  senderId: string;
  minigroupeId: string;
  content: string; // !-- For Now
  timestamp: Date;
}
