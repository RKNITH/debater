import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import DebateSession from '@/models/DebateSession';
import { getUserFromRequest } from '@/lib/auth';
import { DEBATE_SYSTEM_PROMPT, detectTopicCategory } from '@/lib/debateAI';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const geminiModel = process.env.GEMINI_MODEL ?? 'gemini-flash-latest';
const geminiMaxTokens = parseInt(process.env.GEMINI_MAX_TOKENS ?? '1024');

const OFF_TOPIC_RESPONSE = `Are yaar, ye toh mera domain nahi hai! 😄

Main sirf **philosophy**, **psychology**, aur **sociology** pe debate karta hoon. Ye topics mujhe genuinely excite karte hain — baaki cheezein main chhod deta hoon experts ke liye.

Kuch interesting laao na:
- 🧠 *Kya free will exist karta hai?*
- 💭 *Trauma aur identity ka connection*
- ⚖️ *Capitalism ne society ko kya diya, kya liya?*

Batao, kis topic pe aaj ladte hain? 🔥`;

export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const { sessionId, message } = await req.json();

    if (!sessionId || !message?.trim()) {
      return NextResponse.json({ success: false, error: 'Session ID and message are required' }, { status: 400 });
    }

    const session = await DebateSession.findOne({ _id: sessionId, userId: payload.userId });
    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    if (session.messages.length < 4) {
      const category = detectTopicCategory(message);
      const lowerMsg = message.toLowerCase();

      const offTopicKeywords = [
        'recipe', 'cooking', 'weather', 'sports', 'cricket', 'movie', 'song',
        'code', 'programming', 'python', 'javascript', 'math', 'calculate',
        'translate', 'news', 'politics', 'current events', 'stock', 'price',
        'how to make', 'what is the capital', 'distance between'
      ];

      const isOffTopic = offTopicKeywords.some(kw => lowerMsg.includes(kw)) && !category;

      if (isOffTopic) {
        session.messages.push({ role: 'user', content: message, timestamp: new Date() });
        session.messages.push({ role: 'assistant', content: OFF_TOPIC_RESPONSE, timestamp: new Date() });
        await session.save();

        return NextResponse.json({
          success: true,
          data: { reply: OFF_TOPIC_RESPONSE, sessionId },
        });
      }
    }

    // Build conversation history as plain text (like reference code)
    const recentMsgs = session.messages.slice(-20);
    const history = recentMsgs
      .map((msg: { role: string; content: string }) =>
        `${msg.role === 'user' ? 'User' : 'VIVAD'}: ${msg.content}`
      )
      .join('\n');

    const fullPrompt = `${DEBATE_SYSTEM_PROMPT}

${history ? `Previous conversation:\n${history}\n` : ''}
User: ${message}
VIVAD:`;

    const geminiPayload = {
      contents: [{ parts: [{ text: fullPrompt }] }],
      generationConfig: {
        temperature: 0.85,
        maxOutputTokens: geminiMaxTokens,
        topP: 0.9,
        topK: 40,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      ],
    };

    const url = `${GEMINI_BASE}/${geminiModel}:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY!,
      },
      body: JSON.stringify(geminiPayload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data);
      return NextResponse.json({ success: false, error: 'Gemini API error', detail: data }, { status: 500 });
    }

    const aiReply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'Yaar, abhi mujhe thodi dikkat ho rahi hai. Thoda baad mein try karo? 🥺';
    session.messages.push({ role: 'user', content: message, timestamp: new Date() });
    session.messages.push({ role: 'assistant', content: aiReply, timestamp: new Date() });
    await session.save();

    return NextResponse.json({
      success: true,
      data: { reply: aiReply, sessionId },
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}