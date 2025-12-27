import { type Message } from "../../models/user.model";

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
  senderName?: string;
  senderAvatar?: string;
}

export default function MessageBubble({
  message,
  isCurrentUser,
  senderName,
  senderAvatar,
}: MessageBubbleProps) {
  const formatTime = (date: Date | string) => {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return dateObj.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Check if message is audio
  const isAudioMessage =
    message.content &&
    typeof message.content === "string" &&
    message.content.startsWith("data:audio");

  return (
    <div
      className={`flex items-end space-x-2 mb-4 ${
        isCurrentUser ? "flex-row-reverse space-x-reverse" : ""
      }`}
    >
      {!isCurrentUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-lg flex-shrink-0">
          {senderAvatar}
        </div>
      )}

      <div
        className={`flex flex-col ${
          isCurrentUser ? "items-end" : "items-start"
        } max-w-xs lg:max-w-md`}
      >
        {!isCurrentUser && (
          <span className="text-xs text-gray-500 mb-1 px-3">{senderName}</span>
        )}
        <div
          className={`rounded-2xl px-4 py-2 ${
            isCurrentUser
              ? "bg-blue-500 text-white rounded-br-md"
              : "bg-gray-100 text-gray-800 rounded-bl-md"
          }`}
        >
          {isAudioMessage ? (
            <div className="flex items-center space-x-2 min-w-[200px]">
              {/* <span className="text-xs mr-2">🎤</span> */}
              <audio
                controls
                className="w-full max-w-xs"
                style={{
                  minWidth: "200px",
                  outline: "none",
                  padding: "0 10px",
                }}
                preload="metadata"
              >
                <source src={message.content as string} type="audio/webm" />
                <source src={message.content as string} type="audio/mpeg" />
                <source src={message.content as string} type="audio/ogg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          ) : message.content ? (
            <p className="text-sm leading-relaxed break-words">
              {message.content}
            </p>
          ) : (
            <p className="text-sm text-gray-500 italic">Empty message</p>
          )}
        </div>
        <span className="text-xs text-gray-400 mt-1 px-3">
          {formatTime(message.timestamp)}
        </span>
      </div>

      {isCurrentUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-lg flex-shrink-0">
          👤
        </div>
      )}
    </div>
  );
}
