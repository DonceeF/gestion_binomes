import { useState, useEffect, useRef, useCallback } from "react";
import ChatList from "./chatComponents/ChatList";
import ChatWindow from "./chatComponents/ChatWindow";
import { MessageSquare } from "lucide-react";
import type { Message, Chat, Users } from "../models/user.model";
import {
  getChatsByStudent,
  getChatsByProf,
  getMessagesByChat,
  sendMessage,
  getAllUsers,
} from "../config/axios.config";
// @ts-ignore - no type definitions available
import SockJS from "sockjs-client";
// @ts-ignore - no type definitions available
import * as Stomp from "stompjs";
import "../styles/ChatComponent.module.css";

const ChatComponent = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ [key: string]: Message[] }>({});
  const [otherUsers, setOtherUsers] = useState<{ [key: string]: Users }>({});
  const [allUsers, setAllUsers] = useState<{ [key: string]: Users }>({});
  const [conversations, setConversations] = useState<any[]>([]);
  const stompClient = useRef<Stomp.Client | null>(null);
  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  const loadAllUsers = useCallback(async () => {
    try {
      const usersRes = await getAllUsers();
      const usersMap: { [key: string]: Users } = {};
      usersRes.data.forEach((u: Users) => {
        usersMap[u.id] = u;
      });
      setAllUsers(usersMap);
    } catch (err) {
      console.error("Error loading users:", err);
    }
  }, []);

  const loadChats = useCallback(async () => {
    if (!user?.id || Object.keys(allUsers).length === 0) return;
    
    try {
      let chatsRes;
      if (user?.role === "STUDENT") {
        chatsRes = await getChatsByStudent(user.id);
      } else if (user?.role === "PROF") {
        chatsRes = await getChatsByProf(user.id);
      } else {
        return;
      }

      const chatsData = chatsRes.data as Chat[];
      setChats(chatsData);

      // Create conversations for ChatList
      const convs = chatsData.map((chat) => {
        let otherUserId: string;
        let otherUserName: string;

        if (user?.role === "STUDENT") {
          // For students, the other user is the prof
          const prof = allUsers[chat.profId];
          otherUserId = chat.profId;
          otherUserName = prof ? `${prof.prenom} ${prof.nom}` : "Professor";
        } else {
          // For prof, show both students
          const student1 = allUsers[chat.student1Id];
          const student2 = allUsers[chat.student2Id];
          const student1Name = student1 ? `${student1.prenom} ${student1.nom}` : chat.student1Id.substring(0, 8);
          const student2Name = student2 ? `${student2.prenom} ${student2.nom}` : chat.student2Id.substring(0, 8);
          otherUserId = chat.binomeId;
          otherUserName = `${student1Name} & ${student2Name}`;
        }

        return {
          id: chat.id,
          chatId: chat.id,
          userId: otherUserId,
          lastMessage: "",
          lastMessageTime: new Date(),
          unreadCount: 0,
          displayName: otherUserName,
        };
      });

      setConversations(convs);

      // Load user details for other users
      const usersMap: { [key: string]: Users } = {};
      chatsData.forEach((chat) => {
        if (user?.role === "STUDENT") {
          const prof = allUsers[chat.profId];
          if (prof) {
            usersMap[chat.profId] = prof;
          }
        } else {
          // For prof, store both students
          const student1 = allUsers[chat.student1Id];
          const student2 = allUsers[chat.student2Id];
          if (student1) usersMap[chat.student1Id] = student1;
          if (student2) usersMap[chat.student2Id] = student2;
        }
      });
      setOtherUsers(usersMap);
    } catch (err) {
      console.error("Error loading chats:", err);
    }
  }, [user?.id, user?.role, allUsers]);

  const loadMessages = useCallback(async (chatId: string) => {
    try {
      const messagesRes = await getMessagesByChat(chatId);
      const messagesData = messagesRes.data as Message[];
      setMessages((prev) => ({
        ...prev,
        [chatId]: messagesData.map((msg) => ({
          ...msg,
          timestamp: typeof msg.timestamp === 'string' ? new Date(msg.timestamp) : new Date(msg.timestamp),
          // Ensure content is preserved as-is (for audio base64 data)
          content: msg.content,
        })),
      }));
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  }, []);

  const connectWebSocket = useCallback(() => {
    if (!chats || chats.length === 0) return;
    
    if (stompClient.current) {
      try {
        (stompClient.current as any).disconnect();
      } catch (e) {
        console.error("Error disconnecting:", e);
      }
    }
    
    const socket = new SockJS("http://localhost:8081/ws");
    const client = Stomp.over(socket);
    
    client.connect({}, () => {
      console.log("WebSocket connected");
      // Subscribe to all chat channels for this user
      chats.forEach((chat) => {
        client.subscribe(`/topic/chat/${chat.id}`, (message: any) => {
          const newMessage = JSON.parse(message.body) as Message;
          
          // Check if this message already exists (to avoid duplicates)
          setMessages((prev) => {
            const existingMessages = prev[chat.id] || [];
            const messageExists = existingMessages.some((msg) => msg.id === newMessage.id);
            if (messageExists) {
              return prev;
            }
            
            const messageToAdd = {
              ...newMessage,
              timestamp: typeof newMessage.timestamp === 'string' 
                ? new Date(newMessage.timestamp) 
                : new Date(newMessage.timestamp),
              content: newMessage.content || "", // Preserve audio base64 data, ensure it's never undefined
            };
            
            return {
              ...prev,
              [chat.id]: [
                ...existingMessages,
                messageToAdd,
              ],
            };
          });
        });
      });
    }, (error: any) => {
      console.error("STOMP error:", error);
    });

    stompClient.current = client as any;
  }, [chats]);

  // useEffect hooks - all functions are now defined above
  useEffect(() => {
    if (user?.id) {
      loadAllUsers();
    }
  }, [user?.id, loadAllUsers]);

  useEffect(() => {
    if (user?.id && Object.keys(allUsers).length > 0) {
      loadChats();
    }
  }, [user?.id, allUsers, loadChats]);

  useEffect(() => {
    // Listen for chat selection from ProfPage
    const handleChatSelected = (event: CustomEvent) => {
      setActiveChatId(event.detail.chatId);
    };
    window.addEventListener("chatSelected", handleChatSelected as EventListener);

    // Check for stored chat ID
    const storedChatId = localStorage.getItem("selectedChatId");
    if (storedChatId) {
      setActiveChatId(storedChatId);
      localStorage.removeItem("selectedChatId");
    }

    return () => {
      window.removeEventListener("chatSelected", handleChatSelected as EventListener);
    };
  }, []);

  useEffect(() => {
    if (chats.length > 0 && user?.id && Object.keys(allUsers).length > 0) {
      connectWebSocket();
    }
    return () => {
      if (stompClient.current) {
        (stompClient.current as any).disconnect();
      }
    };
  }, [chats.length, user?.id, allUsers, connectWebSocket]);

  useEffect(() => {
    if (activeChatId) {
      loadMessages(activeChatId);
    }
  }, [activeChatId, loadMessages]);

  const handleSendMessage = async (text: string, audioBlob?: Blob) => {
    if (!activeChatId || !user?.id) return;

    try {
      // If audio blob is provided, convert to base64
      if (audioBlob) {
        const reader = new FileReader();
        reader.onloadend = async () => {
          try {
            const base64Audio = reader.result as string;
            const messageRequest = {
              chatId: activeChatId,
              senderId: user.id,
              content: base64Audio,
            };
            
            // Optimistically add message to local state
            const tempMessage: Message = {
              id: `temp-${Date.now()}`,
              chatId: activeChatId,
              senderId: user.id,
              content: base64Audio,
              timestamp: new Date(),
            };
            setMessages((prev) => ({
              ...prev,
              [activeChatId]: [...(prev[activeChatId] || []), tempMessage],
            }));

            // Send via REST API (which also broadcasts via WebSocket)
            const response = await sendMessage(messageRequest);
            
            // Remove temp message - the real one will come via WebSocket
            setMessages((prev) => ({
              ...prev,
              [activeChatId]: prev[activeChatId].filter((msg) => msg.id !== tempMessage.id),
            }));
          } catch (err) {
            console.error("Error sending audio message:", err);
            // Remove temp message on error
            setMessages((prev) => ({
              ...prev,
              [activeChatId]: prev[activeChatId].filter((msg) => msg.id !== `temp-${Date.now()}`),
            }));
            alert("Failed to send voice message. Please try again.");
          }
        };
        reader.onerror = () => {
          console.error("Error reading audio file");
          alert("Error processing audio. Please try again.");
        };
        reader.readAsDataURL(audioBlob);
        return;
      }

      // Handle text message
      const messageRequest = {
        chatId: activeChatId,
        senderId: user.id,
        content: text,
      };

      // Optimistically add message to local state
      const tempMessage: Message = {
        id: `temp-${Date.now()}`,
        chatId: activeChatId,
        senderId: user.id,
        content: text,
        timestamp: new Date(),
      };
      setMessages((prev) => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), tempMessage],
      }));

      // Send via REST API (which also broadcasts via WebSocket)
      const response = await sendMessage(messageRequest);
      
      // Remove temp message - the real one will come via WebSocket
      setMessages((prev) => ({
        ...prev,
        [activeChatId]: prev[activeChatId].filter((msg) => msg.id !== tempMessage.id),
      }));
    } catch (err) {
      console.error("Error sending message:", err);
      alert("Failed to send message. Please try again.");
    }
  };

  const activeConversation = conversations.find(
    (conv) => conv.chatId === activeChatId
  );
  
  // Create a user object for the chat window
  const currentUserObj = user
    ? {
        id: user.id,
        name: `${user.prenom} ${user.nom}`,
        avatar: user.prenom?.[0] || "U",
        status: "online" as const,
      }
    : null;

  const otherUserObj = activeConversation
    ? {
        id: activeConversation.userId,
        name: activeConversation.displayName,
        avatar: activeConversation.displayName?.[0] || "O",
        status: "online" as const,
      }
    : null;

  // Transform conversations for ChatList component
  const chatListConversations = conversations.map((conv) => ({
    id: conv.chatId,
    userId: conv.userId,
    lastMessage: conv.lastMessage,
    lastMessageTime: conv.lastMessageTime,
    unreadCount: conv.unreadCount,
  }));

  // Transform users for ChatList component
  const chatListUsers = Object.values(otherUsers).map((u) => ({
    id: u.id,
    name: `${u.prenom} ${u.nom}`,
    avatar: u.prenom?.[0] || "U",
    status: "online" as const,
  }));

  if (!currentUserObj) {
    return <div>Please log in</div>;
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      <ChatList
        conversations={chatListConversations}
        users={chatListUsers}
        activeConversationId={activeChatId}
        onSelectConversation={(id) => setActiveChatId(id)}
      />

      {activeChatId ? (
        <ChatWindow
          messages={messages[activeChatId] || []}
          currentUser={currentUserObj}
          otherUser={otherUserObj || {
            id: "unknown",
            name: "Unknown User",
            avatar: "?",
            status: "offline",
          }}
          onSendMessage={handleSendMessage}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <MessageSquare size={48} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Welcome to Chat
            </h2>
            <p className="text-gray-600">
              Select a conversation to start messaging
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatComponent;
