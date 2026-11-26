/**
 * ZENITH /api/generate — Blueprint Generation API Route
 *
 * THREE-LAYER SCOPE PROTECTION:
 *   Layer A — Input validation (type, length, sanitization)
 *   Layer B — Gemini & Heuristic domain scope classifier (scopeClassifier.ts)
 *   Layer C — Backend enforcement (rejects OUT_OF_SCOPE non-tech requests with 422)
 *
 * DOMAIN ENFORCEMENT:
 * - Outside tech: Will NOT give any architecture or answer. Returns outOfScope: true.
 * - Inside tech: Generates complete 7-layer architecture live from Gemini API.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateZenithBlueprint, OutOfScopeError } from '@/lib/gemini';
import { classifyPrompt } from '@/lib/scopeClassifier';

const MAX_PROMPT_LENGTH = 4000;
const MIN_PROMPT_LENGTH = 3;

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed.' }, { status: 405 });
}

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body.' },
        { status: 400 }
      );
    }

    const { prompt, presetId } = body;

    // Validate types
    if (prompt !== undefined && typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Field "prompt" must be a string.' },
        { status: 400 }
      );
    }
    if (presetId !== undefined && typeof presetId !== 'string') {
      return NextResponse.json(
        { error: 'Field "presetId" must be a string.' },
        { status: 400 }
      );
    }

    if (!prompt && !presetId) {
      return NextResponse.json(
        { error: 'A software idea prompt or preset ID is required.' },
        { status: 400 }
      );
    }

    const trimmedPrompt = (prompt || '').trim();

    if (prompt && trimmedPrompt.length < MIN_PROMPT_LENGTH) {
      return NextResponse.json(
        { error: 'Prompt is too short. Please describe your software idea or technical system in more detail.' },
        { status: 400 }
      );
    }

    if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json(
        {
          error: `Prompt exceeds the maximum allowed length of ${MAX_PROMPT_LENGTH} characters.`,
        },
        { status: 400 }
      );
    }

    // ── LAYER B: Strict Domain Classification ─────────────────────────────────
    // Always classify whenever a user-typed prompt is present
    const serverApiKey = process.env.GEMINI_API_KEY?.trim() || '';

    if (trimmedPrompt) {
      const classification = await classifyPrompt(trimmedPrompt, serverApiKey);

      // ── LAYER C: Backend enforcement for non-tech prompts ─────────────────
      if (classification.decision === 'OUT_OF_SCOPE') {
        return NextResponse.json(
          {
            success: false,
            outOfScope: true,
            message:
              'ZENITH strictly specializes in technology, software architecture, and systems engineering. ' +
              `Refusal reason: ${classification.reason}`,
          },
          { status: 422 }
        );
      }

      if (classification.decision === 'NEEDS_CLARIFICATION') {
        return NextResponse.json(
          {
            success: false,
            needsClarification: true,
            message:
              classification.reason ||
              'Your request needs more technical detail. What kind of software or tech system are you architecting?',
          },
          { status: 422 }
        );
      }
    }

    // ── Blueprint Generation (Live Gemini Engine) ─────────────────────────────
    const effectivePrompt =
      trimmedPrompt ||
      'Build a modern cloud SaaS platform with microservices, secure authentication, database, and API.';

    const result = await generateZenithBlueprint(effectivePrompt, presetId);

    return NextResponse.json({
      success: true,
      blueprint: result.blueprint,
      engineUsed: result.engineUsed,
      errorNotice: result.errorNotice,
    });
  } catch (error: any) {
    if (error instanceof OutOfScopeError || error?.isOutOfScope) {
      return NextResponse.json(
        {
          success: false,
          outOfScope: true,
          message:
            'ZENITH only answers and generates architectures for technology topics. ' +
            `(${error.message})`,
        },
        { status: 422 }
      );
    }

    console.error('[ZENITH /api/generate] Generation error:', error?.message);

    return NextResponse.json(
      {
        error:
          'An unexpected error occurred while generating the blueprint. ' +
          'Please verify your prompt or try again.',
      },
      { status: 500 }
    );
  }
}
