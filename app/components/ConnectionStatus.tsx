import { useChatConnection, useRoom } from '@ably/chat/react';

// This component will display the current connection status
export default function ConnectionStatus() {
  // Hook to get the current connection status
  const { currentStatus } = useChatConnection();
  const { roomName } = useRoom();

  return (
    <div className="p-4 text-center h-full bg-white">
      <p className="mt-2 text-blue-500"> Room: {roomName}</p>
      <p className="mt-2 text-blue-500"> Status: {currentStatus}</p>
    </div>
  );
}
