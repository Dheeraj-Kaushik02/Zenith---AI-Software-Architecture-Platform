import { ZenithBlueprint } from '@/types/blueprint';
import { generateArchitectureBlueprint } from '@/utils/architectureGenerator';


const SYSTEM_PROMPT = `You are ZENITH, an expert Principal Software Architect and Systems Design Engine.
The user enters a software idea or system description.
You must synthesize a complete, highly-structured, enterprise-grade 7-layer technical blueprint.

You MUST respond strictly with valid JSON conforming to the ZenithBlueprint schema without markdown formatting or code fences.
The JSON object must contain the following keys:
- requirements: (projectTitle, tagline, problemStatement, solutionOverview, domain, targetUsers, functionalRequirements, nonFunctionalRequirements, constraints, assumptions, acceptanceCriteria)
- architecture: (style, summary, diagramMermaid, components, dataFlowSteps, techStackMatrix, keyDesignDecisions)
- database: (engine, summary, normalizationLevel, indexingStrategy, diagramMermaid, tables, rawSqlDDL)
- api: (baseUrl, version, summary, authStrategy, rateLimitPolicy, endpoints)
- cloudCost: (currency, pricingFormula, formulaVariables, providerComparison, tierEstimates with low/medium/high, costSavingStrategies, pricingAssumptions)
- security: (summary, threats with STRIDE categories, authPolicies, rateLimitingSpec, complianceMapping, disclaimer)
- devOps: (summary, dockerfile, dockerCompose, kubernetesManifest, ciCdPipeline, environmentVariables, monitoringStack, backupAndRollbackStrategy)

Make sure:
1. diagramMermaid in architecture uses standard flowchart syntax (e.g. "flowchart TB\\n ...").
2. diagramMermaid in database uses standard Mermaid ER diagram syntax (e.g. "erDiagram\\n ...").
3. tables have detailed columns, primary keys, foreign keys, and descriptions.
4. rawSqlDDL contains complete, production-ready PostgreSQL CREATE TABLE statements with constraints.
5. endpoints contain realistic request headers, body samples, response status, and curlExample.
6. threats cover all 6 STRIDE categories (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).
7. tierEstimates covers low, medium, and high traffic.
8. devOps includes valid Dockerfile, docker-compose.yml, and Kubernetes manifests.`;

export async function generateZenithBlueprint(
  prompt: string,
  presetId?: string,
  userApiKey?: string
): Promise<{ blueprint: ZenithBlueprint; engineUsed: 'gemini-live' | 'deterministic-fallback'; errorNotice?: string }> {
  const apiKey = userApiKey || process.env.GEMINI_API_KEY || '';

  // If no API key is provided, immediately use dynamic architecture generator
  if (!apiKey || apiKey.trim() === '') {
    const fallback = generateArchitectureBlueprint(prompt, presetId);
    return {
      blueprint: fallback,
      engineUsed: 'deterministic-fallback',
      errorNotice: 'No Gemini API key supplied. Generated via ZENITH Dynamic Architecture Generator (100% offline availability).'
    };
  }

  try {
    // Direct native fetch to Google Gemini REST API v1beta
    // Avoids Gaxios bundling issues with webpack in Next.js 16
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: `${SYSTEM_PROMPT}\n\nUSER SOFTWARE IDEA:\n${prompt}` }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API returned status ${res.status}: ${errText.substring(0, 150)}`);
    }

    const resJson = await res.json();
    const candidateText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!candidateText) {
      throw new Error('Empty candidate text returned from Gemini API');
    }

    const parsedData = JSON.parse(candidateText);

    const fullBlueprint: ZenithBlueprint = {
      metadata: {
        blueprintId: `zenith-ai-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        ideaPrompt: prompt,
        domainPreset: presetId,
        engineUsed: 'gemini-live',
        version: '2.1.0',
        institution: 'Zenith Platform Architecture',
        team: 'Core Architecture Team'
      },
      requirements: parsedData.requirements || {},
      architecture: parsedData.architecture || {},
      database: parsedData.database || {},
      api: parsedData.api || {},
      cloudCost: parsedData.cloudCost || {},
      security: parsedData.security || {},
      devOps: parsedData.devOps || {}
    };

    return {
      blueprint: fullBlueprint,
      engineUsed: 'gemini-live'
    };
  } catch (error: any) {
    console.warn('Gemini live generation failed, seamlessly falling back to deterministic engine:', error?.message || error);
    
    const fallback = generateArchitectureBlueprint(prompt, presetId);
    return {
      blueprint: fallback,
      engineUsed: 'deterministic-fallback',
      errorNotice: `Live AI encountered an issue (${error?.message || 'Rate limit/Quota'}). ZENITH automatically activated the Dynamic Architecture Generator.`
    };
  }
}
