import { NextResponse } from 'next/server';
import { requireActiveActor } from '@/lib/viewer-guard';
import { runAiProviderDiagnostics } from '@/lib/chatbot-gemini';

export async function POST(req: Request) {
  try {
    const auth = await requireActiveActor(req, ['ADMIN', 'OFFICER']);
    if (auth.errorResponse) return auth.errorResponse;

    const report = await runAiProviderDiagnostics({
      id: auth.actor.id,
      name: auth.actor.name || 'Administrator',
      role: auth.actor.role,
    });

    return NextResponse.json({ success: true, report });
  } catch (error: any) {
    console.error('Error in POST /api/chatbot/diagnostics:', error);
    return NextResponse.json(
      { error: 'ไม่สามารถทดสอบการเชื่อมต่อ AI ได้' },
      { status: 500 }
    );
  }
}
