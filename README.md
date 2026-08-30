# Samvaad — real-time chat, built on the MERN stack

Samvaad ("dialogue" in Hindi) is a full-stack real-time messaging app:

- **MongoDB + Express + React + Node** for data and the app shell
- **Socket.io** for real-time messaging, typing indicators, presence and read receipts
- **WebRTC** (raw `RTCPeerConnection`, signaled over Socket.io) for 1-to-1 video calls
- **Login with email OR mobile number** — a single identifier field, auto-detected server-side
- **Three-state delivery ticks**: single grey tick (sent) → double grey tick (delivered) → double **teal** tick (read)

```
samvaad/
├── backend/     Express API + Socket.io server
└── frontend/    React (Vite) client
```

## 1. Prerequisites

- Node.js 18+
- A MongoDB instance (local `mongod`, or a free MongoDB Atlas cluster)

## 2. Backend setup

```bash
cd backend
cp .env.example .env     # then edit MONGO_URI / JWT_SECRET if needed
npm install
npm run dev               # nodemon, http://localhost:5000
```

`.env` keys:

| Key | Description |
|---|---|
| `PORT` | API/socket port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Any long random string, used to sign auth tokens |
| `CLIENT_URL` | Frontend origin, for CORS (`http://localhost:5173`) |

## 3. Frontend setup

```bash
cd frontend
cp .env.example .env      # defaults already point at localhost:5000
npm install
npm run dev                # http://localhost:5173
```

## 4. Try it out

1. Open two browser windows (or one normal + one incognito) at `http://localhost:5173`.
2. Register two different accounts — one with an email, one with a mobile number both work as the identifier.
3. Search for the other user by name/email/mobile in the sidebar to start a conversation.
4. Send messages — watch the tick move from sent → delivered → **teal read tick** as the other window opens the chat.
5. Click the 🎥 icon in the chat header to start a WebRTC video call; accept/reject from the incoming-call toast on the other side.

## How the message-status flow works

1. Sender emits `sendMessage` over the socket → server persists it as `status: "sent"` and broadcasts `messageReceived` to the conversation room.
2. If the recipient is currently online, the server immediately flips it to `status: "delivered"` and emits `messageStatusUpdate`.
3. When the recipient actually opens/has open that conversation, the client emits `markAsRead`; the server sets `status: "read"` for all unread messages in that thread and emits `messagesRead` — this is what turns the ticks teal.

## How video calling works

Signaling is done entirely over the existing Socket.io connection (`call:initiate`, `call:accept`, `call:ice-candidate`, `call:reject`, `call:end`) — see `backend/socket/socketHandler.js` and `frontend/src/hooks/useWebRTC.js`. Media flows peer-to-peer via WebRTC once the offer/answer/ICE exchange completes, using Google's public STUN server. For calls across restrictive NATs/corporate networks in production, add a TURN server to the `iceServers` list in `useWebRTC.js`.

## Notes / next steps for production

- Add rate limiting + input validation (e.g. `express-validator`) on the auth routes.
- Add a real OTP flow if you want mobile-number verification, not just mobile-as-username.
- Group chats: the `Conversation` model already supports `isGroup`/`groupName`/`groupAdmin` — the UI currently only wires up 1-to-1 chats.
- Add a TURN server for reliable WebRTC connectivity outside simple networks.
- Swap `localStorage` token storage for httpOnly cookies if you want stronger XSS protection.
