import React, { useState, useEffect } from 'react';
import { useMessages, useTyping } from '@ably/chat/react';

import { ChatMessageEvent, Message, ChatMessageEventType } from '@ably/chat';

export default function ChatRoom() {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  const { keystroke, stop, currentTypers } = useTyping();

  const { sendMessage, historyBeforeSubscribe } = useMessages({
    listener: (event: ChatMessageEvent) => {
      const message = event.message;

      switch (event.type) {
        case ChatMessageEventType.Created: {
          setMessages((prevMessages) => {
            // Check if the incoming message is correctly ordered
            if (
              prevMessages.length > 0 &&
              prevMessages[prevMessages.length - 1].serial > message.serial
            ) {
              // If the message arrived out of order - you should find the correct insertion point based on serial
              // This is omitted for brevity, but production code should maintain serial order
            }
            return [...prevMessages, message];
          });
          break;
        }
        default: {
          console.error('Unhandled event', event);
        }
      }
    },
  });

  useEffect(() => {
    async function loadHistory() {
      try {
        if (!historyBeforeSubscribe) {
          // The room is not ready yet
          return;
        }
        // Retrieve the last 10 messages
        const history = await historyBeforeSubscribe({ limit: 10 });
        // Set the messages in the state
        setMessages(history.items);
      } catch (error) {
        console.error('Error loading message history:', error);
      }
    }
    loadHistory();
  }, [historyBeforeSubscribe]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    sendMessage({ text: inputValue.trim() }).catch((err) =>
      console.error('Error sending message', err),
    );
    setInputValue('');
  };

  function formatTime(d: Date) {
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12; // convert 0 => 12
    return `${hours}:${minutes} ${ampm}`;
  }

  const sortedMessages = [...messages].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );

  function getDateKey(date: Date) {
    return date.toISOString().slice(0, 10); // "2026-07-20"
  }

  function formatDateLabel(date: Date) {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (a: Date, b: Date) =>
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();

    if (isSameDay(date, today)) return 'Today';
    if (isSameDay(date, yesterday)) return 'Yesterday';

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className="flex flex-col w-full h-[600px] item-left border-1 border-blue-500 rounded-lg overflow-hidden mx-auto font-sans">
      <div className="flex-1 p-4 overflow-y-auto">
        {sortedMessages.map((msg: Message, index: number) => {
          const d = new Date(msg.timestamp);
          const time = formatTime(d);

          const isMine = msg.clientId === 'bruie-monkey';

          const createdAt =
            msg.timestamp instanceof Date
              ? msg.timestamp
              : new Date(msg.timestamp);

          const currentKey = getDateKey(createdAt);

          const previousMsg = sortedMessages[index - 1];
          const previousKey = previousMsg
            ? getDateKey(
                previousMsg.timestamp instanceof Date
                  ? previousMsg.timestamp
                  : new Date(previousMsg.timestamp),
              )
            : null;

          const showDateSeparator = currentKey !== previousKey;

          return (
            <React.Fragment key={msg.serial}>
              {showDateSeparator && (
                <div className="flex justify-center my-2">
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs">
                    {formatDateLabel(createdAt)}
                  </span>
                </div>
              )}

              <div
                className={`flex flex-col ${
                  isMine ? 'items-end' : 'items-start'
                } gap-2 my-6`}
                key={msg.serial}
              >
                <p className="text-gray-800 text-sm">{msg.clientId}:</p>
                <div
                  className={`max-w-[60%] rounded-2xl px-3 py-2 shadow-sm ${
                    isMine
                      ? 'bg-green-200 text-gray-800 rounded-br-none'
                      : 'bg-blue-50 text-gray-800 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
                <p className="text-gray-800 text-xs">{time}</p>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {currentTypers.length > 0 && (
        <p className="text-gray-800 text-sm">
          {currentTypers.map((t) => t.clientId).join(', ')} typing...
        </p>
      )}

      <div className="flex items-center px-2 mt-auto mb-2">
        <input
          type="text"
          placeholder="Type your message..."
          className="flex-1 p-2 border border-gray-400 rounded outline-none bg-white text-black"
          value={inputValue}
          onInput={() => keystroke()}
          onBlur={() => stop()}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              handleSend();
            }
          }}
        />

        <button className="bg-blue-500 text-white px-4 ml-2 h-10 flex items-center justify-center rounded hover:bg-blue-600 transition-colors">
          Send
        </button>
      </div>
    </div>
  );
}
