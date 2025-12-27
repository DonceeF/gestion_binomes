export type UserRole = "ADMIN" | "STUDENT" | "PROF";

export interface Users {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: UserRole;
  password: string;
  active: boolean;
  hadBinome: boolean;
  classeId?: string;
}

export interface Classe {
  id: string;
  nom: string;
  profId: string;
  studentIds: string[];
}

export interface Binome {
  id: string;
  student1Id: string;
  student2Id: string;
  classeId: string;
  profId: string;
}

export interface Invitation {
  id: string;
  senderId: string;
  receiverId: string;
  classeId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  respondedAt?: string;
  senderName?: string;
  receiverName?: string;
  classeName?: string;
}

export interface Chat {
  id: string;
  binomeId: string;
  profId: string;
  student1Id: string;
  student2Id: string;
  classeId: string;
}

// export interface MiniGroupe {
//   id: string;
//   nom: string;
//   binomeId: string;
//   profId: string;
// }

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline";
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  timestamp: Date | string;
}

export interface Conversation {
  id: string;
  userId: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
}

export const currentUser: User = {
  id: "1",
  name: "You",
  avatar: "👤",
  status: "online",
};

export const users: User[] = [
  {
    id: "2",
    name: "Sarah Johnson",
    avatar: "👩",
    status: "online",
  },
  {
    id: "3",
    name: "Mike Chen",
    avatar: "👨",
    status: "online",
  },
  {
    id: "4",
    name: "Emma Davis",
    avatar: "👱‍♀️",
    status: "online",
  },
  {
    id: "5",
    name: "Alex Rodriguez",
    avatar: "🧑",
    status: "offline",
  },
  {
    id: "6",
    name: "Lisa Anderson",
    avatar: "👩‍🦰",
    status: "online",
  },
];

export const conversations: Conversation[] = [
  {
    id: "1",
    userId: "2",
    lastMessage: "Hey! Are we still meeting tomorrow?",
    lastMessageTime: new Date(Date.now() - 5 * 60000),
    unreadCount: 2,
  },
  {
    id: "2",
    userId: "3",
    lastMessage: "Thanks for your help!",
    lastMessageTime: new Date(Date.now() - 30 * 60000),
    unreadCount: 0,
  },
  {
    id: "3",
    userId: "4",
    lastMessage: "Did you see the new design?",
    lastMessageTime: new Date(Date.now() - 2 * 60 * 60000),
    unreadCount: 1,
  },
  {
    id: "4",
    userId: "5",
    lastMessage: "See you later!",
    lastMessageTime: new Date(Date.now() - 24 * 60 * 60000),
    unreadCount: 0,
  },
  {
    id: "5",
    userId: "6",
    lastMessage: "Perfect! Let me know when you're ready",
    lastMessageTime: new Date(Date.now() - 48 * 60 * 60000),
    unreadCount: 0,
  },
];

/*export const messagesData: { [conversationId: string]: Message[] } = {
  "1": [
    {
      id: "1",
      senderId: "2",
      text: "Hi! How are you doing?",
      timestamp: new Date(Date.now() - 60 * 60000),
    },
    {
      id: "2",
      senderId: "1",
      text: "I'm great! Thanks for asking. How about you?",
      timestamp: new Date(Date.now() - 55 * 60000),
    },
    {
      id: "3",
      senderId: "2",
      text: "Doing well! I wanted to discuss the project timeline.",
      timestamp: new Date(Date.now() - 50 * 60000),
    },
    {
      id: "4",
      senderId: "1",
      text: "Sure, what do you have in mind?",
      timestamp: new Date(Date.now() - 45 * 60000),
    },
    {
      id: "5",
      senderId: "2",
      text: "I think we should aim to finish by next week. What do you think?",
      timestamp: new Date(Date.now() - 40 * 60000),
    },
    {
      id: "6",
      senderId: "1",
      text: "That sounds reasonable. Let me check my schedule.",
      timestamp: new Date(Date.now() - 35 * 60000),
    },
    {
      id: "7",
      senderId: "2",
      text: "Hey! Are we still meeting tomorrow?",
      timestamp: new Date(Date.now() - 5 * 60000),
    },
  ],
  "2": [
    {
      id: "1",
      senderId: "1",
      text: "Hey Mike, can you help me with the API integration?",
      timestamp: new Date(Date.now() - 90 * 60000),
    },
    {
      id: "2",
      senderId: "3",
      text: "Of course! What do you need help with?",
      timestamp: new Date(Date.now() - 85 * 60000),
    },
    {
      id: "3",
      senderId: "1",
      text: "I'm having trouble with the authentication flow.",
      timestamp: new Date(Date.now() - 80 * 60000),
    },
    {
      id: "4",
      senderId: "3",
      text: "Let me share some documentation with you.",
      timestamp: new Date(Date.now() - 75 * 60000),
    },
    {
      id: "5",
      senderId: "3",
      text: "Thanks for your help!",
      timestamp: new Date(Date.now() - 30 * 60000),
    },
  ],
  "3": [
    {
      id: "1",
      senderId: "4",
      text: "Hi there!",
      timestamp: new Date(Date.now() - 3 * 60 * 60000),
    },
    {
      id: "2",
      senderId: "1",
      text: "Hey Emma! What's up?",
      timestamp: new Date(Date.now() - 2.5 * 60 * 60000),
    },
    {
      id: "3",
      senderId: "4",
      text: "Did you see the new design?",
      timestamp: new Date(Date.now() - 2 * 60 * 60000),
    },
  ],
  "4": [
    {
      id: "1",
      senderId: "5",
      text: "Good morning!",
      timestamp: new Date(Date.now() - 25 * 60 * 60000),
    },
    {
      id: "2",
      senderId: "1",
      text: "Morning Alex!",
      timestamp: new Date(Date.now() - 24.5 * 60 * 60000),
    },
    {
      id: "3",
      senderId: "5",
      text: "See you later!",
      timestamp: new Date(Date.now() - 24 * 60 * 60000),
    },
  ],
  "5": [
    {
      id: "1",
      senderId: "1",
      text: "Lisa, are you available for a quick call?",
      timestamp: new Date(Date.now() - 49 * 60 * 60000),
    },
    {
      id: "2",
      senderId: "6",
      text: "Sure! Give me 10 minutes.",
      timestamp: new Date(Date.now() - 48.5 * 60 * 60000),
    },
    {
      id: "3",
      senderId: "6",
      text: "Perfect! Let me know when you're ready",
      timestamp: new Date(Date.now() - 48 * 60 * 60000),
    },
  ],
};
*/
