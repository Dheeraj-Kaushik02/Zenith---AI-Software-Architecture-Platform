import { NextResponse } from 'next/server';

export async function GET() {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '');

  return NextResponse.json({
    status: 'online',
    platform: 'ZENITH AI Software Architecture Platform',
    version: '2.1.0',
    institution: 'Panipat Institute of Engineering & Technology',
    team: 'Group G-32',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    geminiLiveReady: hasGeminiKey,
    deterministicEngineReady: true,
    modules: [
      'Requirement Analysis',
      'System Architecture (Mermaid)',
      'Database Schema & ERD',
      'Interactive API Playground',
      'Multi-Variable Cloud Cost Estimation',
      'STRIDE Security Threat Analysis',
      'DevOps Containerization & Export Center'
    ]
  });
}
