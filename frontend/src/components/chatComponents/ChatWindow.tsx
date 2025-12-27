import { useEffect, useRef } from "react";
import { type Message, type User } from "../../models/user.model";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import { MoreVertical, Phone, Video } from "lucide-react";

interface ChatWindowProps {
  messages: Message[];
  currentUser: User;
  otherUser: User;
  onSendMessage: (text: string, audioBlob?: Blob) => void;
}

export default function ChatWindow({
  messages,
  currentUser,
  otherUser,
  onSendMessage,
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-gray-50 to-white">
      <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xl">
                {otherUser.avatar}
              </div>
              {otherUser.status === "online" && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{otherUser.name}</h2>
            </div>
          </div>

          <div className="flex items-center space-x-2"></div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isCurrentUser={message.senderId === currentUser.id}
              senderName={otherUser.name}
              senderAvatar={otherUser.avatar}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <MessageInput onSendMessage={onSendMessage} />
    </div>
  );
}
