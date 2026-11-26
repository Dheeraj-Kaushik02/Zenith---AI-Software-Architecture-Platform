/**
 * ZENITH /api/generate — Blueprint Generation API Route
 *
 * HYBRID GENERATION ARCHITECTURE:
 * - Built-in Top 10 Presets: Run 100% in Deterministic Mode (offline, instant, zero Gemini API usage).
 * - New Prompts: Run in Gemini Live AI Mode with strict domain scope classification.
 * - Out-of-Scope (Non-Tech) Requests: Strictly refused with 422.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateZenithBlueprint, OutOfScopeError } from '@/lib/gemini';
import { classifyPrompt } from '@/lib/scopeClassifier';
import { generateArchitectureBlueprint } from '@/utils/architectureGenerator';

const MAX_PROMPT_LENGTH = 4000;
const MIN_PROMPT_LENGTH = 3;

// The Top 10 Built-in Domain Presets (Run in Deterministic Mode)
const BUILTIN_PRESET_IDS = new Set([
  'restaurant-app',
  'hostel-mgmt',
  'ecommerce',
  'fintech',
  'saas',
  'healthcare',
  'ridesharing',
  'videostreaming',
  'ai-saas',
  'ai-agent',
  'social',
  'social-media'
]);

function isMatchingPresetPrompt(promptText: string, presetId: string): boolean {
  const p = promptText.toLowerCase().trim();
  const pid = presetId.toLowerCase().trim();

  if (p.length < 50 && (p.includes(pid) || pid.includes(p))) return true;

  const matches: Record<string, string[]> = {
    'restaurant-app': ['restaurant app', 'table booking', 'live ordering', 'qr ordering'],
    'hostel-mgmt': ['hostel management', 'smart university hostel', 'student registration', 'warden approval'],
    'ecommerce': ['multi-vendor e-commerce', 'e-commerce platform', 'stripe payments, distributed cart', 'elastic product catalog'],
    'fintech': ['fintech core banking', 'digital ledger', 'double-entry ledger', 'fintech / crypto'],
    'saas': ['b2b saas collaboration', 'multi-tenant b2b saas', 'saas multi-tenant analytics', 'tenant isolation'],
    'healthcare': ['healthcare ai', 'hipaa-compliant telemedicine', 'hipaa and fhir compliant', 'telemedicine platform'],
    'ridesharing': ['ride sharing and logistics dispatch', 'on-demand ride sharing', 'uber-style dispatch', 'uber h3'],
    'videostreaming': ['video-on-demand', 'video streaming and content delivery', 'hls/dash adaptive bitrate', 'ffmpeg transcode'],
    'ai-saas': ['autonomous ai agent', 'ai saas platform', 'vector rag platform', 'multi-tool ai orchestration'],
    'ai-agent': ['autonomous ai agent', 'ai saas platform', 'vector rag platform', 'multi-tool ai orchestration'],
    'social': ['high-concurrency social media', 'social media platform', 'real-time enterprise social', 'fan-out timeline'],
    'social-media': ['high-concurrency social media', 'social media platform', 'real-time enterprise social', 'fan-out timeline']
  };

  const keywords = matches[pid];
  if (!keywords) return false;

  return keywords.some(k => p.includes(k));
}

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

    const { prompt, presetId, isPreset } = body;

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

    // ── CHECK: IS THIS ONE OF THE TOP 10 BUILT-IN PRESETS? ───────────────────
    // If it is a built-in preset request, execute purely in DETERMINISTIC MODE
    // (zero Gemini API calls, instant offline execution, fully deterministic).
    const isBuiltinPreset =
      isPreset === true ||
      (isPreset !== false &&
        presetId &&
        BUILTIN_PRESET_IDS.has(presetId.toLowerCase().trim()) &&
        (!trimmedPrompt || isMatchingPresetPrompt(trimmedPrompt, presetId)));

    if (isBuiltinPreset) {
      const targetPreset = presetId || 'ecommerce';
      const effectivePrompt = trimmedPrompt || targetPreset;
      const deterministicBp = generateArchitectureBlueprint(effectivePrompt, targetPreset);

      return NextResponse.json({
        success: true,
        blueprint: deterministicBp,
        engineUsed: 'deterministic-fallback',
        errorNotice: undefined,
      });
    }

    // ── OTHERWISE: THIS IS A NEW PROMPT -> RUN WITH GEMINI MODE ───────────────
    // 1. Strict Domain Classification (enforces that non-tech questions are refused)
    const serverApiKey = process.env.GEMINI_API_KEY?.trim() || '';

    if (trimmedPrompt) {
      const classification = await classifyPrompt(trimmedPrompt, serverApiKey);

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

    // 2. Live Gemini Blueprint Generation
    const effectivePrompt =
      trimmedPrompt ||
      'Build a modern cloud SaaS platform with microservices, secure authentication, database, and API.';

    const result = await generateZenithBlueprint(effectivePrompt, undefined);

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
