# VIVAD — AI Philosophy Debate Platform

> Baat karo duniya ke greatest thinkers se. Nietzsche, Freud, Marx — sab yahan milenge.

VIVAD is an AI-powered intellectual debate platform focused exclusively on **Philosophy**, **Psychology**, and **Sociology**. The AI debates in a sharp, engaging **Hinglish** tone.

---

## ✨ Features

- 🧠 **AI Debater (VIVAD)** — Trained on Nietzsche, Freud, Marx, Sartre, Foucault, Jung & more
- 🗣️ **Hinglish Tone** — "Are bhai samajh na…" style, intellectually sharp yet conversational
- 📚 **Inline References** — "Ye baat Nietzsche bhi bolta hai…"
- 💬 **Real-time Chat UI** — Typing indicators, smooth animations
- 🎤 **Voice Support** — Speech-to-text (STT) & text-to-speech (TTS) via browser APIs
- 🔐 **Secure Auth** — JWT + bcrypt, HTTP-only cookies, session management
- 🗄️ **MongoDB** — Proper schema, indexing, conversation memory
- 📱 **Mobile-first** — Fully responsive with glass morphism dark design
- 🚫 **Topic Restriction** — Only philosophy/psychology/sociology

---

## 🚀 Quick Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create `.env.local`
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vivad?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_minimum_32_characters_long
ANTHROPIC_API_KEY=sk-ant-api03-...your-key-here...
```

### How to get each key:

**MongoDB URI:**
1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free cluster
2. Database Access → Add user with password
3. Network Access → Add IP → Allow anywhere (0.0.0.0/0)
4. Connect → Drivers → Copy string → replace `<password>` → add `/vivad` before `?`

**Anthropic API Key:**
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. API Keys → Create Key → Copy `sk-ant-...`

**JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🚢 Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add the 3 environment variables in Vercel dashboard → Settings → Environment Variables.

---

## 🏗️ Project Structure

```
vivad/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts    # POST - create account
│   │   │   ├── login/route.ts       # POST - sign in
│   │   │   ├── logout/route.ts      # POST - clear session
│   │   │   └── me/route.ts          # GET  - current user
│   │   └── debate/
│   │       ├── sessions/route.ts         # GET list / POST create
│   │       ├── sessions/[id]/route.ts    # GET session / DELETE
│   │       └── chat/route.ts             # POST send message → AI reply
│   ├── debate/
│   │   ├── layout.tsx               # Auth guard
│   │   └── page.tsx                 # Main chat UI with sidebar
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── layout.tsx                   # Root layout with AuthProvider
│   ├── globals.css                  # Tailwind + custom design tokens
│   └── page.tsx                     # Landing page
├── components/
│   ├── AuthProvider.tsx             # React context: login/register/logout
│   └── ui/
│       ├── MessageBubble.tsx        # Chat message with formatting
│       ├── TypingIndicator.tsx      # Animated "..." dots
│       ├── NewDebateModal.tsx       # Topic picker modal
│       └── VoiceControls.tsx        # Mic (STT) + Speaker (TTS) buttons
├── lib/
│   ├── mongodb.ts                   # Mongoose connection with caching
│   ├── auth.ts                      # JWT sign/verify helpers
│   └── debateAI.ts                  # System prompt + topic data + starters
├── models/
│   ├── User.ts                      # User schema (name, email, pw hash)
│   └── DebateSession.ts             # Session + embedded messages array
├── types/index.ts                   # Shared TypeScript interfaces
└── .env.example                     # Template for env vars
```

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| AI | Anthropic Claude Sonnet |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs (12 rounds) |
| Icons | Lucide React |
| Fonts | Sora + Noto Sans Devanagari (Google Fonts) |

---

## 🔌 API Reference

### Auth Endpoints
| Method | Path | Body | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | `{name, email, password}` | Create account |
| POST | `/api/auth/login` | `{email, password}` | Sign in |
| POST | `/api/auth/logout` | — | Clear cookie |
| GET | `/api/auth/me` | — | Current user (requires Bearer token) |

### Debate Endpoints
| Method | Path | Body | Description |
|--------|------|------|-------------|
| GET | `/api/debate/sessions` | — | List all sessions |
| POST | `/api/debate/sessions` | `{topic, category}` | New session |
| GET | `/api/debate/sessions/:id` | — | Session + messages |
| DELETE | `/api/debate/sessions/:id` | — | Delete session |
| POST | `/api/debate/chat` | `{sessionId, message}` | Send message, get AI reply |

---

## 🧠 VIVAD's Knowledge Base

**Philosophers:** Nietzsche, Kant, Hegel, Sartre, Camus, Simone de Beauvoir, Descartes, Plato, Aristotle, Schopenhauer

**Psychologists:** Freud, Jung, Adler, Fromm, Lacan, Erikson, Maslow, Bandura

**Sociologists:** Marx, Durkheim, Weber, Bourdieu, Foucault, Gramsci, Fanon, bell hooks, Althusser

**Debate style:** Sharp Hinglish, inline philosopher references, always ends with a provocative question to keep the debate alive.

---

## 🔒 Security Features

- ✅ Passwords hashed with bcrypt (12 salt rounds)
- ✅ JWT tokens with 7-day expiry
- ✅ HTTP-only cookies (XSS protection)
- ✅ Authorization header support
- ✅ All debate routes authenticated
- ✅ Topic restriction enforced server-side
- ✅ User data scoped — you only see your own sessions

---

## 💡 Customisation Tips

**Change AI personality:** Edit `DEBATE_SYSTEM_PROMPT` in `lib/debateAI.ts`

**Add more starter topics:** Add items to `STARTER_TOPICS` array in `lib/debateAI.ts`

**Adjust topic detection:** Extend `TOPIC_CATEGORIES` keywords in `lib/debateAI.ts`

**Change colors:** Update CSS custom properties in `app/globals.css`

---

*"The unexamined life is not worth living." — Socrates*

Made with ❤️ and a lot of existential crises.
