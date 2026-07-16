import { useState, useEffect } from 'react';
import { useMessages } from '@ably/chat/react';

import { ChatMessageEvent, Message, ChatMessageEventType } from '@ably/chat';

export default function ChatRoom() {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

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

  return (
    <div className="flex flex-col w-full h-[600px] item-left border-1 border-blue-500 rounded-lg overflow-hidden mx-auto font-sans">
      <div className="flex-1 p-4 overflow-y-auto space-y-2">
        {messages.map((msg: Message) => {
          const isMine = msg.clientId === 'my-first-client';
          return (
            <div
              className={`flex ${isMine ? 'justify-end' : 'justify-start'} gap-5`}
              key={msg.serial}
            >
              <div>
                <p className="text-gray-800 mb-1">{msg.clientId}:</p>
              </div>
              <div
                className={`max-w-[60%] rounded-2xl px-3 py-2 shadow-sm ${
                  isMine
                    ? 'bg-green-200 text-gray-800 rounded-br-none'
                    : 'bg-blue-50 text-gray-800 rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center px-2 mt-auto mb-2">
        <input
          type="text"
          placeholder="Type your message..."
          className="flex-1 p-2 border border-gray-400 rounded outline-none bg-white text-black"
          value={inputValue}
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
