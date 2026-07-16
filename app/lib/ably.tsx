import * as Ably from 'ably';
import { ChatClient } from '@ably/chat';

export const realtimeClient = new Ably.Realtime({
  key: process.env.NEXT_PUBLIC_ABLY_API_KEY,
  clientId: 'my-first-client',
});

export const chatClient = new ChatClient(realtimeClient);
