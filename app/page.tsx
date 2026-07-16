'use client';

import { ChatClientProvider, ChatRoomProvider } from '@ably/chat/react';
import { chatClient } from '@/app/lib/ably';

import ChatRoom from './components/ChatRoom';

import dynamic from 'next/dynamic';

const ConnectionStatus = dynamic(
  () => import('./components/ConnectionStatus'),
  {
    ssr: false,
  },
);

export default function Home() {
  return (
    <ChatClientProvider client={chatClient}>
      <ChatRoomProvider name="my-first-room">
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
          <div className="flex flex-col w-[900px] h-full border-1 border-blue-500 rounded-lg overflow-hidden mx-auto font-sans">
            <div className="flex flex-row w-full border-1 border-blue-500 rounded-lg overflow-hidden mx-auto font-sans">
              <div className="flex-1 border-1 border-blue-500">
                <ConnectionStatus />
              </div>
            </div>
            <div className="flex flex-1 flex-row flex justify-evenly">
              <div className="flex flex-col bg-white w-full border-1 rounded-lg overflow-hidden mx-auto font-sans">
                <ChatRoom />
              </div>
            </div>
          </div>
        </div>
      </ChatRoomProvider>
    </ChatClientProvider>
  );
}
