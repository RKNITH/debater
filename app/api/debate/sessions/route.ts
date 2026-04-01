import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import DebateSession from '@/models/DebateSession';
import User from '@/models/User';
import { getUserFromRequest } from '@/lib/auth';
import { detectTopicCategory } from '@/lib/debateAI';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const sessions = await DebateSession.find({ userId: payload.userId })
      .select('-messages')
      .sort({ updatedAt: -1 })
      .limit(50);

    return NextResponse.json({ success: true, data: { sessions } });
  } catch (error) {
    console.error('Get sessions error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const { topic, category } = await req.json();

    if (!topic) {
      return NextResponse.json({ success: false, error: 'Topic is required' }, { status: 400 });
    }

    // Auto-detect category if not provided
    const detectedCategory = category || detectTopicCategory(topic) || 'philosophy';

    const session = await DebateSession.create({
      userId: payload.userId,
      title: topic.length > 80 ? topic.substring(0, 80) + '...' : topic,
      topic,
      category: detectedCategory,
      messages: [],
    });

    // Increment user debate count
    await User.findByIdAndUpdate(payload.userId, { $inc: { debateCount: 1 } });

    return NextResponse.json({ success: true, data: { session } }, { status: 201 });
  } catch (error) {
    console.error('Create session error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
