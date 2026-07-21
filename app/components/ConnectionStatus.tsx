import { useChatConnection, useRoom, useChatClient } from '@ably/chat/react';

// This component will display the current connection status
export default function ConnectionStatus() {
  // Hook to get the current connection status
  const { currentStatus } = useChatConnection();
  const { roomName } = useRoom();
  const { clientId } = useChatClient();

  return (
    <div className="p-4 h-full bg-white">
      <div className="flex items-center justify-between">
        {/* Left: room name */}
        <p className="text-blue-500">#{roomName}</p>

        {/* Right: status + client */}
        <div className="flex gap-4 text-blue-500">
          <p
            className={`
            inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
            bg-blue-100 text-blue-800
          `}
          >
            {clientId}
          </p>{' '}
          <p
            className={`
        inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
        bg-green-100 text-green-800
      `}
          >
            {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
          </p>{' '}
        </div>
      </div>
    </div>
  );
}
