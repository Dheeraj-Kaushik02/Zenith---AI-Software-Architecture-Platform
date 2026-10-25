/**
 * ZENITH /api/generate — Blueprint Generation API Route
 *
 * THREE-LAYER SCOPE PROTECTION:
 *   Layer A — Input validation (this file)
 *   Layer B — Gemini scope classifier (scopeClassifier.ts)
 *   Layer C — Backend enforcement (this file — rejects OUT_OF_SCOPE before generation)
 *
 * SECURITY:
 * - API key is read ONLY from server environment — never from request body
 * - The frontend `apiKey` field in the request body is IGNORED
 * - Internal errors, stack traces, and system prompts are never exposed to clients
 * - Prompt content is never logged
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateZenithBlueprint } from '@/lib/gemini';
import { classifyPrompt } from '@/lib/scopeClassifier';

// ─── Configuration ─────────────────────────────────────────────────────────
const MAX_PROMPT_LENGTH = 4000;  // ~3000 tokens — generous for any valid software idea
const MIN_PROMPT_LENGTH = 3;     // Reject obviously empty/gibberish prompts

// ─── CORS / method guard ───────────────────────────────────────────────────
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed.' }, { status: 405 });
}

// ─── Main POST handler ─────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // ── Parse body ──────────────────────────────────────────────────────────
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body.' },
        { status: 400 }
      );
    }

    // ── LAYER A: Input validation ───────────────────────────────────────────
    const { prompt, presetId } = body;
    // Intentionally ignoring `body.apiKey` — API key MUST come from server env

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

    // At least one of prompt or presetId is required
    if (!prompt && !presetId) {
      return NextResponse.json(
        { error: 'A software idea prompt or preset ID is required.' },
        { status: 400 }
      );
    }

    const trimmedPrompt = (prompt || '').trim();

    // Reject if prompt is provided but too short
    if (prompt && trimmedPrompt.length < MIN_PROMPT_LENGTH) {
      return NextResponse.json(
        { error: 'Prompt is too short. Please describe your software idea in more detail.' },
        { status: 400 }
      );
    }

    // Reject if prompt exceeds maximum allowed length
    if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json(
        {
          error: `Prompt exceeds the maximum allowed length of ${MAX_PROMPT_LENGTH} characters. Please shorten your request.`,
        },
        { status: 400 }
      );
    }

    // ── LAYER B: Scope classification ───────────────────────────────────────
    // Only classify when a user-typed prompt is present.
    // Preset-only requests (e.g. quick pills) are always IN_SCOPE by design.
    const promptToClassify = trimmedPrompt;
    const serverApiKey = process.env.GEMINI_API_KEY?.trim() || '';

    if (promptToClassify && !presetId) {
      // Run classification (uses Gemini if key available, local fallback otherwise)
      const classification = await classifyPrompt(promptToClassify, serverApiKey);

      // ── LAYER C: Backend enforcement ─────────────────────────────────────
      if (classification.decision === 'OUT_OF_SCOPE') {
        return NextResponse.json(
          {
            success: false,
            outOfScope: true,
            message:
              'ZENITH specializes in software architecture and technical blueprint engineering. ' +
              'Please enter a software idea, system design request, or technical architecture question. ' +
              `(${classification.reason})`,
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
              'Your request needs more detail. What kind of software system are you building? ' +
              'For example: "Build a hospital management system with appointment scheduling and patient records."',
          },
          { status: 422 }
        );
      }

      // classification.decision === 'IN_SCOPE' → proceed to generation
    }

    // ── Blueprint generation ─────────────────────────────────────────────────
    const effectivePrompt =
      trimmedPrompt ||
      'Build a modern SaaS platform with user authentication, dashboard, and API.';

    const result = await generateZenithBlueprint(effectivePrompt, presetId);

    return NextResponse.json({
      success: true,
      blueprint: result.blueprint,
      engineUsed: result.engineUsed,
      errorNotice: result.errorNotice,
    });
  } catch (error: any) {
    // Log error server-side without exposing internals to the client
    console.error('[ZENITH /api/generate] Unexpected error:', error?.message);

    return NextResponse.json(
      {
        error:
          'An unexpected error occurred while generating the blueprint. ' +
          'Please try again. If the problem persists, try a more specific prompt.',
      },
      { status: 500 }
    );
  }
}
