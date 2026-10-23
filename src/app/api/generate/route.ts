import { NextRequest, NextResponse } from 'next/server';
import { generateZenithBlueprint } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, presetId, apiKey } = body;

    if (!prompt && !presetId) {
      return NextResponse.json(
        { error: 'A software idea prompt or preset ID is required.' },
        { status: 400 }
      );
    }

    const result = await generateZenithBlueprint(prompt || '', presetId, apiKey);

    return NextResponse.json({
      success: true,
      blueprint: result.blueprint,
      engineUsed: result.engineUsed,
      errorNotice: result.errorNotice
    });
  } catch (error: any) {
    console.error('API /api/generate Error:', error);
    return NextResponse.json(
      { error: error?.message || 'An unexpected error occurred during blueprint generation.' },
      { status: 500 }
    );
  }
}
