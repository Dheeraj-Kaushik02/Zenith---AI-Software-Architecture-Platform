import JSZip from 'jszip';
import confetti from 'canvas-confetti';
import { ZenithBlueprint } from '@/types/blueprint';

export function downloadBlob(content: string | Blob, filename: string, mimeType: string = 'text/plain') {
  const blob = typeof content === 'string' ? new Blob([content], { type: mimeType }) : content;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function triggerConfetti() {
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  } catch (e) {
    // Graceful fallback if canvas-confetti is not loaded
  }
}

/**
 * Generates an executive Markdown report detailing all project facets.
 */
export function generateMarkdownReport(blueprint: ZenithBlueprint): string {
  const { requirements, architecture, database, api, cloudCost, security, devOps, metadata } = blueprint;

  return `# ${requirements.projectTitle}
> **Executive Architecture & Engineering Specification Report**  
> **Platform:** Zenith AI Software Architecture Platform | **Version:** ${metadata?.version || '2.1 Production'}  
> **Date:** ${new Date().toLocaleDateString()} | **Author:** Lead Systems Architect

---

## 1. Project Overview & Business Requirements
**Tagline:** ${requirements.tagline}  
**Domain:** ${requirements.domain}  

### 1.1 Problem Statement
${requirements.problemStatement}

### 1.2 Proposed Solution
${requirements.solutionOverview}

### 1.3 Target User Roles & Actors
${requirements.targetUsers.map(u => `- **${u.role}** (${u.accessLevel}): ${u.description}
  - Responsibilities: ${u.responsibilities.join(', ')}
  - Authentication: ${u.authMethod}`).join('\n')}

### 1.4 Core Functional Requirements
${requirements.functionalRequirements.map(f => `- **[${f.id}] ${f.title}** (${f.priority}) — *Module: ${f.module}*
  ${f.description}`).join('\n')}

### 1.5 Non-Functional Requirements & SLAs
${requirements.nonFunctionalRequirements.map(n => `- **${n.category}**: Target **${n.target}** (${n.metric}) — *Rationale: ${n.rationale}*`).join('\n')}

---

## 2. System Architecture & Component Decomposition
**Architectural Style:** ${architecture.style}  
**Executive Summary:** ${architecture.summary}

### 2.1 Component Breakdown
${architecture.components.map(c => `- **${c.name}** [Tier: ${c.tier}] (${c.technology})
  - Responsibility: ${c.responsibility}
  - Scaling Strategy: ${c.scalingStrategy || 'Horizontal autoscaling'}`).join('\n')}

### 2.2 Key Architectural Trade-Off Decisions
${architecture.keyDesignDecisions.map(d => `- **Decision:** ${d.decision}
  - **Justification:** ${d.justification}
  - **Trade-off / Mitigation:** ${d.tradeOff}`).join('\n')}

---

## 3. Database Architecture & Relational Schema
**Database Engine:** ${database.engine}  
**Normalization Level:** ${database.normalizationLevel}  
**Indexing Strategy:** ${database.indexingStrategy}

### 3.1 Relational Tables
${database.tables.map(t => `#### Table: \`${t.name}\`
*${t.description}*

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
${t.columns.map(c => `| \`${c.name}\` | \`${c.type}\` | ${c.isPrimary ? '**PRIMARY KEY**' : c.isForeign ? `FK (${c.references || 'ref'})` : c.isNullable ? 'NULL' : 'NOT NULL'} | ${c.description || '-'} |`).join('\n')}
`).join('\n')}

---

## 4. RESTful API Specifications & Contracts
**Base URL:** \`${api.baseUrl}\`  
**Authentication Strategy:** ${api.authStrategy}  
**Rate Limiting Policy:** ${api.rateLimitPolicy}

${api.endpoints.map(e => `### \`${e.method}\` ${e.path}
- **Summary:** ${e.summary}
- **Category:** ${e.tag}
- **Auth Required:** ${e.authRequired ? `Yes (${e.authType || 'Bearer JWT'})` : 'No (Public)'}
\`\`\`bash
${e.curlExample}
\`\`\``).join('\n\n')}

---

## 5. Cloud Infrastructure & Cost Projections
**Cost Modeling Formula:** \`${cloudCost.pricingFormula}\`

### 5.1 Monthly Cost Sizing Benchmarks
- **MVP Stage (~5k MAU):** $${cloudCost.tierEstimates.low.totalMonthlyCost.toFixed(2)} / month
- **Growth Scale (~100k MAU):** $${cloudCost.tierEstimates.medium.totalMonthlyCost.toFixed(2)} / month
- **Enterprise (~1M+ MAU):** $${cloudCost.tierEstimates.high.totalMonthlyCost.toFixed(2)} / month

### 5.2 Provider Comparison
${cloudCost.providerComparison.map(p => `- **${p.providerName}**: ~$${p.estimatedMonthlyCost.toFixed(0)}/mo
  - Pros: ${p.pros.join(', ')}
  - Cons: ${p.cons.join(', ')}`).join('\n')}

### 5.3 Cost Optimization Strategies
${cloudCost.costSavingStrategies.map(s => `- ${s}`).join('\n')}

---

## 6. Security Architecture & STRIDE Threat Modeling
*${security.disclaimer}*

${security.threats.map(t => `### [${t.category}] ${t.title} (${t.riskLevel} Risk)
- **Target Component:** ${t.affectedComponent}
- **Attack Vector:** ${t.attackVector}
- **Business Impact:** ${t.impact}
- **Architecture Mitigation:** ${t.mitigation}
- **Compliance Control:** ${t.complianceRef}`).join('\n\n')}

---

## 7. DevOps & CI/CD Deployment Strategy
${devOps.summary}

### 7.1 Monitoring & Observability Stack
${devOps.monitoringStack.map(m => `- **${m.tool}**: ${m.purpose} (Metrics: ${m.metricsTracked.join(', ')})`).join('\n')}

### 7.2 Disaster Recovery Plan
- **RPO:** ${devOps.backupAndRollbackStrategy.rpo}
- **RTO:** ${devOps.backupAndRollbackStrategy.rto}
- **Rollback Procedure:** \`${devOps.backupAndRollbackStrategy.rollbackProcedure}\`
`;
}

/**
 * Generates an executive Microsoft Word document (.doc) with native styling and tables.
 */
export function generateWordDocument(blueprint: ZenithBlueprint): string {
  const { requirements, architecture, database, api, cloudCost, security, devOps, metadata } = blueprint;

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>${requirements.projectTitle} - Architecture Specification</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.5; color: #1e293b; margin: 30px; }
    h1 { font-size: 24pt; color: #0284c7; border-bottom: 2pt solid #0284c7; padding-bottom: 6px; margin-top: 15px; }
    h2 { font-size: 16pt; color: #0f172a; border-bottom: 1pt solid #cbd5e1; padding-bottom: 4px; margin-top: 22px; page-break-after: avoid; }
    h3 { font-size: 13pt; color: #0369a1; margin-top: 16px; page-break-after: avoid; }
    h4 { font-size: 11pt; color: #334155; margin-top: 10px; font-weight: bold; }
    p, li { margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 16px 0; font-size: 10pt; }
    th { background-color: #0f172a; color: #ffffff; text-align: left; padding: 8px; border: 1pt solid #0f172a; font-weight: bold; }
    td { padding: 6px 8px; border: 1pt solid #cbd5e1; }
    tr:nth-child(even) td { background-color: #f8fafc; }
    .badge { display: inline-block; padding: 2px 6px; background-color: #e0f2fe; color: #0369a1; border-radius: 4px; font-size: 9pt; font-weight: bold; }
    .badge-high { display: inline-block; padding: 2px 6px; background-color: #fee2e2; color: #b91c1c; border-radius: 4px; font-size: 9pt; font-weight: bold; }
    .header-box { background-color: #f8fafc; border: 1.5pt solid #cbd5e1; padding: 14px; margin-bottom: 20px; }
    .callout { background-color: #eff6ff; border-left: 3pt solid #3b82f6; padding: 8px 12px; margin: 10px 0; font-style: italic; }
  </style>
</head>
<body>
  <div class="header-box">
    <h1 style="margin: 0; border: none; padding: 0;">${requirements.projectTitle}</h1>
    <p style="font-size: 13pt; color: #64748b; margin: 4px 0 10px 0;"><strong>${requirements.tagline}</strong></p>
    <p style="font-size: 10pt; color: #64748b; margin: 0;">
      <strong>Platform:</strong> Zenith AI Software Architecture Platform &nbsp;|&nbsp;
      <strong>Author:</strong> Lead Systems Architect &nbsp;|&nbsp;
      <strong>Date:</strong> ${new Date().toLocaleDateString()} &nbsp;|&nbsp;
      <strong>Version:</strong> ${metadata?.version || '2.1 Production'}
    </p>
  </div>

  <h2>1. Executive Summary & Problem Analysis</h2>
  <div class="callout"><strong>Domain:</strong> ${requirements.domain} &bull; <strong>Classification:</strong> Production Specification</div>
  <p><strong>Problem Statement:</strong> ${requirements.problemStatement}</p>
  <p><strong>Proposed Solution:</strong> ${requirements.solutionOverview}</p>

  <h3>Target User Roles & Access Hierarchy</h3>
  <table>
    <thead><tr><th>Role</th><th>Access Level</th><th>Responsibilities</th><th>Auth Mechanism</th></tr></thead>
    <tbody>
      ${requirements.targetUsers.map(u => `<tr><td><strong>${u.role}</strong></td><td><span class="badge">${u.accessLevel}</span></td><td>${u.responsibilities.join(', ')}</td><td>${u.authMethod}</td></tr>`).join('')}
    </tbody>
  </table>

  <h3>Core Functional Requirements</h3>
  <table>
    <thead><tr><th>ID</th><th>Module</th><th>Title</th><th>Priority</th><th>Description</th></tr></thead>
    <tbody>
      ${requirements.functionalRequirements.map(f => `<tr><td><code>${f.id}</code></td><td>${f.module}</td><td><strong>${f.title}</strong></td><td><span class="badge">${f.priority}</span></td><td>${f.description}</td></tr>`).join('')}
    </tbody>
  </table>

  <h3>Non-Functional Requirements & SLAs</h3>
  <table>
    <thead><tr><th>Category</th><th>Target</th><th>Metric</th><th>Rationale</th></tr></thead>
    <tbody>
      ${requirements.nonFunctionalRequirements.map(n => `<tr><td><strong>${n.category}</strong></td><td><span class="badge">${n.target}</span></td><td>${n.metric}</td><td>${n.rationale}</td></tr>`).join('')}
    </tbody>
  </table>

  <h2>2. System Architecture & Component Decomposition</h2>
  <p><strong>Architectural Style:</strong> <span class="badge">${architecture.style}</span></p>
  <p>${architecture.summary}</p>

  <h3>Component Decomposition</h3>
  <table>
    <thead><tr><th>Component</th><th>Tier</th><th>Technology</th><th>Responsibility</th><th>Scaling</th></tr></thead>
    <tbody>
      ${architecture.components.map(c => `<tr><td><strong>${c.name}</strong></td><td>${c.tier}</td><td><code>${c.technology}</code></td><td>${c.responsibility}</td><td>${c.scalingStrategy || 'Horizontal autoscaling'}</td></tr>`).join('')}
    </tbody>
  </table>

  <h3>Key Design Decisions & Trade-offs</h3>
  <table>
    <thead><tr><th>Decision</th><th>Justification</th><th>Trade-Off</th></tr></thead>
    <tbody>
      ${architecture.keyDesignDecisions.map(d => `<tr><td><strong>${d.decision}</strong></td><td>${d.justification}</td><td>${d.tradeOff}</td></tr>`).join('')}
    </tbody>
  </table>

  <h2>3. Relational Database Schema & Models</h2>
  <p><strong>Engine:</strong> ${database.engine} &nbsp;|&nbsp; <strong>Normalization:</strong> ${database.normalizationLevel} &nbsp;|&nbsp; <strong>Indexing:</strong> ${database.indexingStrategy}</p>

  ${database.tables.map(t => `
    <h4>Table: ${t.name} (${t.description})</h4>
    <table>
      <thead><tr><th>Column</th><th>Data Type</th><th>Constraints</th><th>Description</th></tr></thead>
      <tbody>
        ${t.columns.map(c => `<tr>
          <td><code>${c.name}</code></td>
          <td><code>${c.type}</code></td>
          <td>${c.isPrimary ? '<strong>PRIMARY KEY</strong>' : c.isForeign ? `FK (${c.references || 'ref'})` : c.isNullable ? 'NULL' : 'NOT NULL'}${c.defaultValue ? ` DEFAULT ${c.defaultValue}` : ''}</td>
          <td>${c.description || '-'}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  `).join('')}

  <h2>4. RESTful API Specifications</h2>
  <p><strong>Base URL:</strong> <code>${api.baseUrl}</code> &nbsp;|&nbsp; <strong>Auth Strategy:</strong> ${api.authStrategy}</p>
  <table>
    <thead><tr><th>Method</th><th>Endpoint</th><th>Tag</th><th>Summary</th><th>Auth</th></tr></thead>
    <tbody>
      ${api.endpoints.map(e => `<tr>
        <td><strong>${e.method}</strong></td>
        <td><code>${e.path}</code></td>
        <td><span class="badge">${e.tag}</span></td>
        <td>${e.summary}</td>
        <td>${e.authRequired ? 'Yes' : 'No'}</td>
      </tr>`).join('')}
    </tbody>
  </table>

  <h2>5. Cloud Infrastructure & Cost Projections</h2>
  <p><strong>Formula:</strong> <code>${cloudCost.pricingFormula}</code></p>
  <table>
    <thead><tr><th>Traffic Tier</th><th>MAU Range</th><th>Compute</th><th>Database</th><th>Total Monthly</th><th>Annual Cost</th></tr></thead>
    <tbody>
      <tr>
        <td><strong>MVP</strong></td>
        <td>${cloudCost.tierEstimates.low.mauRange}</td>
        <td>$${cloudCost.tierEstimates.low.computeCost.toFixed(2)}</td>
        <td>$${cloudCost.tierEstimates.low.databaseCost.toFixed(2)}</td>
        <td><strong>$${cloudCost.tierEstimates.low.totalMonthlyCost.toFixed(2)}</strong></td>
        <td>$${cloudCost.tierEstimates.low.totalAnnualCost.toFixed(2)}</td>
      </tr>
      <tr>
        <td><strong>Growth</strong></td>
        <td>${cloudCost.tierEstimates.medium.mauRange}</td>
        <td>$${cloudCost.tierEstimates.medium.computeCost.toFixed(2)}</td>
        <td>$${cloudCost.tierEstimates.medium.databaseCost.toFixed(2)}</td>
        <td><strong>$${cloudCost.tierEstimates.medium.totalMonthlyCost.toFixed(2)}</strong></td>
        <td>$${cloudCost.tierEstimates.medium.totalAnnualCost.toFixed(2)}</td>
      </tr>
      <tr>
        <td><strong>Enterprise</strong></td>
        <td>${cloudCost.tierEstimates.high.mauRange}</td>
        <td>$${cloudCost.tierEstimates.high.computeCost.toFixed(2)}</td>
        <td>$${cloudCost.tierEstimates.high.databaseCost.toFixed(2)}</td>
        <td><strong>$${cloudCost.tierEstimates.high.totalMonthlyCost.toFixed(2)}</strong></td>
        <td>$${cloudCost.tierEstimates.high.totalAnnualCost.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <h2>6. Security Architecture & Threat Mitigation</h2>
  <div class="callout">${security.disclaimer}</div>
  <table>
    <thead><tr><th>STRIDE Category</th><th>Threat Title</th><th>Affected Component</th><th>Risk</th><th>Mitigation</th></tr></thead>
    <tbody>
      ${security.threats.map(t => `<tr>
        <td><strong>${t.category}</strong></td>
        <td>${t.title}</td>
        <td><code>${t.affectedComponent}</code></td>
        <td><span class="${t.riskLevel === 'Critical' || t.riskLevel === 'High' ? 'badge-high' : 'badge'}">${t.riskLevel}</span></td>
        <td>${t.mitigation}</td>
      </tr>`).join('')}
    </tbody>
  </table>

  <h2>7. DevOps, Observability & Continuity</h2>
  <p>${devOps.summary}</p>
  <table>
    <thead><tr><th>Objective</th><th>Target SLA</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><strong>RPO</strong></td><td>${devOps.backupAndRollbackStrategy.rpo}</td><td>Maximum allowable data loss window</td></tr>
      <tr><td><strong>RTO</strong></td><td>${devOps.backupAndRollbackStrategy.rto}</td><td>Maximum recovery duration</td></tr>
      <tr><td><strong>Rollback Procedure</strong></td><td colspan="2"><code>${devOps.backupAndRollbackStrategy.rollbackProcedure}</code></td></tr>
    </tbody>
  </table>
</body>
</html>`;
}

/**
 * Generates an ultra-crisp, publication-grade executive HTML report for printing / PDF export.
 */
export function generatePrintableHtmlReport(blueprint: ZenithBlueprint): string {
  const { requirements, architecture, database, api, cloudCost, security, devOps, metadata } = blueprint;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${requirements.projectTitle} - Architecture & Engineering Report</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }
    @media print {
      body {
        background: #ffffff !important;
        color: #0f172a !important;
        font-size: 10pt;
      }
      .no-print {
        display: none !important;
      }
      .page-break {
        page-break-after: always;
        break-after: page;
      }
      .avoid-break {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      h2, h3 {
        page-break-after: avoid;
        break-after: avoid;
      }
      table {
        page-break-inside: auto;
      }
      tr {
        page-break-inside: avoid;
        page-break-after: auto;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 10pt;
      line-height: 1.55;
      color: #1e293b;
      background: #f8fafc;
      padding: 0;
    }
    .print-bar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .print-btn {
      background: #0284c7;
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: background 0.2s;
    }
    .print-btn:hover { background: #0369a1; }
    .report-sheet {
      max-width: 960px;
      margin: 24px auto;
      background: #ffffff;
      padding: 40px 48px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.06);
      border-radius: 8px;
    }
    @media print {
      .report-sheet {
        margin: 0;
        padding: 0;
        box-shadow: none;
        max-width: 100%;
      }
    }
    .header-banner {
      border-bottom: 3px solid #0284c7;
      padding-bottom: 20px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .brand-pill {
      display: inline-block;
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      color: #0284c7;
      background: #e0f2fe;
      padding: 4px 10px;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }
    h1 {
      font-size: 24pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.2;
      letter-spacing: -0.5px;
    }
    .tagline {
      font-size: 12pt;
      color: #475569;
      margin-top: 4px;
      font-weight: 500;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 24px;
    }
    .meta-item .meta-label {
      font-size: 8.5pt;
      text-transform: uppercase;
      color: #64748b;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .meta-item .meta-value {
      font-size: 10pt;
      color: #0f172a;
      font-weight: 600;
      margin-top: 2px;
    }
    h2 {
      font-size: 14pt;
      font-weight: 700;
      color: #0f172a;
      border-bottom: 1.5px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 26px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    h2::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 16px;
      background: #0284c7;
      border-radius: 2px;
    }
    h3 {
      font-size: 11.5pt;
      font-weight: 700;
      color: #0369a1;
      margin-top: 16px;
      margin-bottom: 8px;
    }
    h4 {
      font-size: 10pt;
      font-weight: 700;
      color: #334155;
      margin-top: 12px;
      margin-bottom: 6px;
    }
    p { margin-bottom: 8px; color: #334155; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 18px 0;
      font-size: 9pt;
    }
    th {
      background-color: #0f172a;
      color: #ffffff;
      text-align: left;
      padding: 7px 9px;
      font-weight: 600;
      font-size: 8.5pt;
      letter-spacing: 0.3px;
    }
    td {
      padding: 6px 9px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
      color: #1e293b;
    }
    tr:nth-child(even) td { background-color: #f8fafc; }
    code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 8pt;
      background: #f1f5f9;
      color: #0f172a;
      padding: 2px 5px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
    }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 8pt;
      font-weight: 600;
      background: #e0f2fe;
      color: #0369a1;
    }
    .badge-critical { background: #fee2e2; color: #991b1b; }
    .badge-high { background: #ffedd5; color: #c2410c; }
    .badge-med { background: #fef3c7; color: #b45309; }
    .badge-low { background: #ecfdf5; color: #047857; }
    .callout {
      background: #f0f9ff;
      border-left: 3px solid #0284c7;
      padding: 10px 14px;
      border-radius: 0 6px 6px 0;
      margin: 12px 0;
      font-size: 9pt;
      color: #0369a1;
    }
    .footer {
      margin-top: 36px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="print-bar no-print">
    <div>
      <strong>Zenith AI Systems Architecture</strong> &bull; Executive Deliverable Report
    </div>
    <div style="display: flex; gap: 10px;">
      <button class="print-btn" onclick="window.print()">
        <span>Print or Save to PDF</span>
      </button>
      <button class="print-btn" style="background: #334155;" onclick="window.close()">
        <span>Close Window</span>
      </button>
    </div>
  </div>

  <div class="report-sheet">
    <div class="header-banner">
      <div>
        <div class="brand-pill">Zenith Architecture Platform &bull; v${metadata?.version || '2.1'}</div>
        <h1>${requirements.projectTitle}</h1>
        <div class="tagline">${requirements.tagline}</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 8.5pt; color: #64748b; font-weight: 600;">CLASSIFICATION</div>
        <div style="font-size: 10.5pt; color: #0f172a; font-weight: 700;">PRODUCTION GRADE</div>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">Domain</div>
        <div class="meta-value">${requirements.domain}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Architecture Style</div>
        <div class="meta-value">${architecture.style}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Database Engine</div>
        <div class="meta-value">${database.engine}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Export Date</div>
        <div class="meta-value">${new Date().toLocaleDateString()}</div>
      </div>
    </div>

    <h2>1. Executive Summary & Business Requirements</h2>
    <p><strong>Problem Statement:</strong> ${requirements.problemStatement}</p>
    <p><strong>Proposed Solution:</strong> ${requirements.solutionOverview}</p>

    <h3>Target User Roles & Access Hierarchy</h3>
    <table>
      <thead>
        <tr>
          <th>Role</th>
          <th>Access Level</th>
          <th>Primary Responsibilities</th>
          <th>Authentication Method</th>
        </tr>
      </thead>
      <tbody>
        ${requirements.targetUsers.map(u => `
          <tr>
            <td><strong>${u.role}</strong></td>
            <td><span class="badge">${u.accessLevel}</span></td>
            <td>${u.responsibilities.join(', ')}</td>
            <td>${u.authMethod}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="avoid-break">
      <h3>Core Functional Requirements</h3>
      <table>
        <thead>
          <tr>
            <th style="width: 70px;">ID</th>
            <th style="width: 120px;">Module</th>
            <th>Feature Title</th>
            <th style="width: 80px;">Priority</th>
            <th>Detailed Requirement</th>
          </tr>
        </thead>
        <tbody>
          ${requirements.functionalRequirements.map(f => `
            <tr>
              <td><code>${f.id}</code></td>
              <td>${f.module}</td>
              <td><strong>${f.title}</strong></td>
              <td><span class="badge">${f.priority}</span></td>
              <td>${f.description}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="avoid-break">
      <h3>Non-Functional Requirements & SLAs</h3>
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th>Target Objective</th>
            <th>Evaluation Metric</th>
            <th>Architectural Justification</th>
          </tr>
        </thead>
        <tbody>
          ${requirements.nonFunctionalRequirements.map(n => `
            <tr>
              <td><strong>${n.category}</strong></td>
              <td><span class="badge">${n.target}</span></td>
              <td>${n.metric}</td>
              <td>${n.rationale}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="page-break"></div>

    <h2>2. System Architecture & Component Breakdown</h2>
    <p><strong>Architectural Style:</strong> <span class="badge">${architecture.style}</span></p>
    <p>${architecture.summary}</p>

    <h3>Component Decomposition</h3>
    <table>
      <thead>
        <tr>
          <th>Component</th>
          <th>Tier</th>
          <th>Technology</th>
          <th>Core Responsibilities</th>
          <th>Autoscaling Strategy</th>
        </tr>
      </thead>
      <tbody>
        ${architecture.components.map(c => `
          <tr>
            <td><strong>${c.name}</strong></td>
            <td>${c.tier}</td>
            <td><code>${c.technology}</code></td>
            <td>${c.responsibility}</td>
            <td>${c.scalingStrategy || 'Horizontal autoscaling'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="avoid-break">
      <h3>Key Architectural Decisions & Trade-Offs</h3>
      <table>
        <thead>
          <tr>
            <th>Decision Taken</th>
            <th>Engineering Justification</th>
            <th>Trade-Off & Mitigation</th>
          </tr>
        </thead>
        <tbody>
          ${architecture.keyDesignDecisions.map(d => `
            <tr>
              <td><strong>${d.decision}</strong></td>
              <td>${d.justification}</td>
              <td>${d.tradeOff}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="page-break"></div>

    <h2>3. Relational Database Architecture & Schema</h2>
    <p><strong>Database Engine:</strong> ${database.engine} &nbsp;|&nbsp; <strong>Normalization:</strong> ${database.normalizationLevel} &nbsp;|&nbsp; <strong>Indexing Strategy:</strong> ${database.indexingStrategy}</p>

    ${database.tables.map(t => `
      <div class="avoid-break" style="margin-top: 14px;">
        <h4>Table: <code>${t.name}</code></h4>
        <p style="font-size: 8.5pt; margin-bottom: 5px;"><em>${t.description}</em></p>
        <table>
          <thead>
            <tr>
              <th>Column</th>
              <th>Data Type</th>
              <th>Constraints</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            ${t.columns.map(c => `
              <tr>
                <td><code>${c.name}</code></td>
                <td><code>${c.type}</code></td>
                <td>${c.isPrimary ? '<strong>PRIMARY KEY</strong>' : c.isForeign ? `FK (${c.references || 'ref'})` : c.isNullable ? 'NULL' : 'NOT NULL'}${c.defaultValue ? ` DEFAULT ${c.defaultValue}` : ''}</td>
                <td>${c.description || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `).join('')}

    <div class="page-break"></div>

    <h2>4. RESTful API Specification & Contracts</h2>
    <p><strong>Base URL:</strong> <code>${api.baseUrl}</code> &nbsp;|&nbsp; <strong>Authentication Strategy:</strong> ${api.authStrategy} &nbsp;|&nbsp; <strong>Rate Limiting:</strong> ${api.rateLimitPolicy}</p>

    <table>
      <thead>
        <tr>
          <th>Method</th>
          <th>Endpoint</th>
          <th>Tag / Module</th>
          <th>Summary</th>
          <th>Auth</th>
        </tr>
      </thead>
      <tbody>
        ${api.endpoints.map(e => `
          <tr>
            <td><strong>${e.method}</strong></td>
            <td><code>${e.path}</code></td>
            <td><span class="badge">${e.tag}</span></td>
            <td>${e.summary}</td>
            <td>${e.authRequired ? 'Bearer JWT' : 'Public'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="page-break"></div>

    <h2>5. Cloud Infrastructure & Cost Projections</h2>
    <p><strong>Pricing Formula:</strong> <code>${cloudCost.pricingFormula}</code></p>

    <div class="avoid-break">
      <h3>Monthly Traffic & Infrastructure Cost Sizing</h3>
      <table>
        <thead>
          <tr>
            <th>Traffic Tier</th>
            <th>Monthly Active Users</th>
            <th>Compute</th>
            <th>Database</th>
            <th>Cache & Bandwidth</th>
            <th>Monthly Total</th>
            <th>Annual Run Rate</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>MVP Stage</strong></td>
            <td>${cloudCost.tierEstimates.low.mauRange}</td>
            <td>$${cloudCost.tierEstimates.low.computeCost.toFixed(2)}</td>
            <td>$${cloudCost.tierEstimates.low.databaseCost.toFixed(2)}</td>
            <td>$${(cloudCost.tierEstimates.low.cacheCost + cloudCost.tierEstimates.low.bandwidthCost).toFixed(2)}</td>
            <td><strong>$${cloudCost.tierEstimates.low.totalMonthlyCost.toFixed(2)}</strong></td>
            <td>$${cloudCost.tierEstimates.low.totalAnnualCost.toFixed(2)}</td>
          </tr>
          <tr>
            <td><strong>Growth Scale</strong></td>
            <td>${cloudCost.tierEstimates.medium.mauRange}</td>
            <td>$${cloudCost.tierEstimates.medium.computeCost.toFixed(2)}</td>
            <td>$${cloudCost.tierEstimates.medium.databaseCost.toFixed(2)}</td>
            <td>$${(cloudCost.tierEstimates.medium.cacheCost + cloudCost.tierEstimates.medium.bandwidthCost).toFixed(2)}</td>
            <td><strong>$${cloudCost.tierEstimates.medium.totalMonthlyCost.toFixed(2)}</strong></td>
            <td>$${cloudCost.tierEstimates.medium.totalAnnualCost.toFixed(2)}</td>
          </tr>
          <tr>
            <td><strong>Enterprise Scale</strong></td>
            <td>${cloudCost.tierEstimates.high.mauRange}</td>
            <td>$${cloudCost.tierEstimates.high.computeCost.toFixed(2)}</td>
            <td>$${cloudCost.tierEstimates.high.databaseCost.toFixed(2)}</td>
            <td>$${(cloudCost.tierEstimates.high.cacheCost + cloudCost.tierEstimates.high.bandwidthCost).toFixed(2)}</td>
            <td><strong>$${cloudCost.tierEstimates.high.totalMonthlyCost.toFixed(2)}</strong></td>
            <td>$${cloudCost.tierEstimates.high.totalAnnualCost.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="avoid-break">
      <h3>Multi-Cloud Provider Analysis</h3>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>Est. Monthly (Growth)</th>
            <th>Key Architectural Strengths</th>
            <th>Trade-Offs & Limitations</th>
          </tr>
        </thead>
        <tbody>
          ${cloudCost.providerComparison.map(p => `
            <tr>
              <td><strong>${p.providerName}</strong></td>
              <td>$${p.estimatedMonthlyCost.toFixed(0)}/mo</td>
              <td>${p.pros.join(', ')}</td>
              <td>${p.cons.join(', ')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="page-break"></div>

    <h2>6. Security Architecture & STRIDE Threat Analysis</h2>
    <div class="callout">
      ${security.disclaimer}
    </div>

    <div class="avoid-break">
      <h3>STRIDE Threat Matrix & Engineering Mitigations</h3>
      <table>
        <thead>
          <tr>
            <th>STRIDE Category</th>
            <th>Threat Title</th>
            <th>Target Component</th>
            <th>Risk Level</th>
            <th>Architectural Mitigation</th>
          </tr>
        </thead>
        <tbody>
          ${security.threats.map(t => {
            const riskClass = t.riskLevel === 'Critical' ? 'badge-critical' : t.riskLevel === 'High' ? 'badge-high' : t.riskLevel === 'Medium' ? 'badge-med' : 'badge-low';
            return `
              <tr>
                <td><strong>${t.category}</strong></td>
                <td><strong>${t.title}</strong><br><small style="color: #64748b;">${t.impact}</small></td>
                <td><code>${t.affectedComponent}</code></td>
                <td><span class="badge ${riskClass}">${t.riskLevel}</span></td>
                <td>${t.mitigation}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>

    <h2>7. DevOps, Observability & Disaster Recovery</h2>
    <p>${devOps.summary}</p>

    <div class="avoid-break">
      <h3>Observability & Telemetry Stack</h3>
      <table>
        <thead>
          <tr>
            <th>Tool</th>
            <th>Operational Purpose</th>
            <th>Telemetry Tracked</th>
          </tr>
        </thead>
        <tbody>
          ${devOps.monitoringStack.map(m => `
            <tr>
              <td><strong>${m.tool}</strong></td>
              <td>${m.purpose}</td>
              <td>${m.metricsTracked.join(', ')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="avoid-break">
      <h3>Disaster Recovery & Continuity Plan</h3>
      <table>
        <thead>
          <tr>
            <th>Objective</th>
            <th>Target SLA</th>
            <th>Operational Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>RPO</strong> (Recovery Point Objective)</td>
            <td>${devOps.backupAndRollbackStrategy.rpo}</td>
            <td>Maximum allowable data loss in the event of an outage</td>
          </tr>
          <tr>
            <td><strong>RTO</strong> (Recovery Time Objective)</td>
            <td>${devOps.backupAndRollbackStrategy.rto}</td>
            <td>Maximum allowable time to restore full service capability</td>
          </tr>
          <tr>
            <td><strong>Automated Rollback</strong></td>
            <td colspan="2"><code>${devOps.backupAndRollbackStrategy.rollbackProcedure}</code></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="footer">
      <div>Generated with <strong>Zenith AI Software Architecture Platform</strong></div>
      <div>Confidential &bull; Page 1 of 1</div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Triggers clean, print-styled PDF report export.
 */
export function exportPrintPdf(blueprint: ZenithBlueprint) {
  const htmlContent = generatePrintableHtmlReport(blueprint);
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 600);
  } else {
    downloadBlob(htmlContent, `${blueprint.requirements.projectTitle.replace(/\s+/g, '_')}_Report.html`, 'text/html');
  }
}

/**
 * Generates an executable, production-grade SQL Schema DDL with foreign keys, indexes, and seed data.
 */
export function generateProductionSqlDDL(blueprint: ZenithBlueprint): string {
  const { requirements, database } = blueprint;

  let sql = `-- ==============================================================================
-- Zenith AI Architecture Platform - Database Schema DDL & Seeds
-- Project: ${requirements.projectTitle}
-- Target Engine: ${database.engine}
-- Normalization: ${database.normalizationLevel}
-- Generated: ${new Date().toISOString()}
-- ==============================================================================

-- 1. Enable Core PostgreSQL Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

`;

  if (database.rawSqlDDL && (!database.tables || !Array.isArray(database.tables) || database.tables.length === 0)) {
    return sql + database.rawSqlDDL;
  }

  const safeTables = Array.isArray(database.tables) ? database.tables : [];
  // Tables
  safeTables.forEach((table) => {
    sql += `-- ------------------------------------------------------------------------------\n`;
    sql += `-- Table: ${table.name} (${table.description})\n`;
    sql += `-- ------------------------------------------------------------------------------\n`;
    sql += `CREATE TABLE IF NOT EXISTS "${table.name}" (\n`;

    const columnDefs = table.columns.map((col) => {
      let def = `  "${col.name}" ${col.type.toUpperCase()}`;
      if (col.isPrimary) def += ' PRIMARY KEY';
      if (!col.isNullable && !col.isPrimary) def += ' NOT NULL';
      if (col.defaultValue) def += ` DEFAULT ${col.defaultValue}`;
      if (col.isForeign && col.references) {
        const parts = col.references.split('.');
        const targetTable = parts[0];
        const targetCol = parts[1] || 'id';
        def += ` REFERENCES "${targetTable}"("${targetCol}") ON DELETE CASCADE`;
      }
      return def;
    });

    sql += columnDefs.join(',\n');
    sql += `\n);\n\n`;

    // Add indexes
    if (table.indexes && table.indexes.length > 0) {
      table.indexes.forEach((idx) => {
        sql += `CREATE INDEX IF NOT EXISTS "idx_${table.name}_${idx.name}" ON "${table.name}" (${idx.columns.map(c => `"${c}"`).join(', ')});\n`;
      });
      sql += '\n';
    }
  });

  // Seed Data Section
  sql += `-- ==============================================================================\n`;
  sql += `-- Production Starter Seed Data\n`;
  sql += `-- ==============================================================================\n\n`;

  database.tables.forEach((table) => {
    sql += `-- Seed sample records for ${table.name}\n`;
    const cols = table.columns.map(c => `"${c.name}"`).join(', ');
    const mockRow1 = table.columns.map(c => {
      if (c.isPrimary) return `'00000000-0000-0000-0000-000000000001'`;
      if (c.type.toLowerCase().includes('int')) return '1';
      if (c.type.toLowerCase().includes('bool')) return 'TRUE';
      if (c.type.toLowerCase().includes('timestamp') || c.type.toLowerCase().includes('date')) return 'NOW()';
      if (c.isForeign) return `'00000000-0000-0000-0000-000000000001'`;
      return `'Sample ${c.name} 1'`;
    }).join(', ');

    const mockRow2 = table.columns.map(c => {
      if (c.isPrimary) return `'00000000-0000-0000-0000-000000000002'`;
      if (c.type.toLowerCase().includes('int')) return '2';
      if (c.type.toLowerCase().includes('bool')) return 'FALSE';
      if (c.type.toLowerCase().includes('timestamp') || c.type.toLowerCase().includes('date')) return 'NOW()';
      if (c.isForeign) return `'00000000-0000-0000-0000-000000000001'`;
      return `'Sample ${c.name} 2'`;
    }).join(', ');

    sql += `INSERT INTO "${table.name}" (${cols})\nVALUES\n  (${mockRow1}),\n  (${mockRow2})\nON CONFLICT DO NOTHING;\n\n`;
  });

  sql += `-- End of Generated Schema DDL & Seeds\n`;
  return sql;
}

/**
 * Exports valid OpenAPI 3.0.3 JSON.
 */
export function exportOpenApiJson(title: string, apiSpec: any): string {
  const openApi = {
    openapi: '3.0.3',
    info: {
      title: title || 'ZENITH Architecture API Specification',
      version: apiSpec?.version || '1.0.0',
      description: apiSpec?.summary || 'RESTful API Specification generated by Zenith'
    },
    servers: [{ url: apiSpec?.baseUrl || 'https://api.zenith.dev' }],
    paths: {} as Record<string, any>
  };

  (apiSpec?.endpoints || []).forEach((ep: any) => {
    const path = ep.path;
    const method = (ep.method || 'GET').toLowerCase();
    if (!openApi.paths[path]) openApi.paths[path] = {};
    openApi.paths[path][method] = {
      summary: ep.summary,
      tags: [ep.tag || 'General'],
      responses: {
        [ep.sampleResponseStatus || 200]: {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: { type: 'object' },
              example: ep.sampleResponseBody || { status: 'success', code: 200 }
            }
          }
        }
      }
    };
    if (ep.sampleRequestBody) {
      openApi.paths[path][method].requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object' },
            example: ep.sampleRequestBody
          }
        }
      };
    }
  });

  return JSON.stringify(openApi, null, 2);
}

/**
 * Exports valid Postman Collection v2.1.0 format.
 */
export function exportPostmanCollectionJson(title: string, apiSpec: any): string {
  const collection = {
    info: {
      name: `${title} - Postman Collection`,
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    item: (apiSpec?.endpoints || []).map((ep: any) => ({
      name: ep.summary || ep.path,
      request: {
        method: ep.method || 'GET',
        header: [
          { key: 'Content-Type', value: 'application/json' },
          ...(ep.authRequired ? [{ key: 'Authorization', value: 'Bearer {{JWT_TOKEN}}' }] : [])
        ],
        url: {
          raw: `${apiSpec.baseUrl || 'https://api.zenith.dev'}${ep.path}`,
          host: [(apiSpec.baseUrl || 'https://api.zenith.dev').replace(/^https?:\/\//, '')],
          path: ep.path.split('/').filter(Boolean)
        },
        body: ep.sampleRequestBody ? {
          mode: 'raw',
          raw: JSON.stringify(ep.sampleRequestBody, null, 2)
        } : undefined
      }
    }))
  };

  return JSON.stringify(collection, null, 2);
}

/**
 * Creates and downloads complete production source bundle as a ZIP archive.
 */
export async function exportCompleteZipBundle(blueprint: ZenithBlueprint): Promise<void> {
  const zip = new JSZip();
  const projectName = blueprint.requirements.projectTitle.replace(/[^a-zA-Z0-9]/g, '_');

  // 1. Comprehensive README & Blueprint Docs
  zip.file('README.md', `# ${blueprint.requirements.projectTitle}\n\n${blueprint.requirements.tagline}\n\n## Quick Start\n\`\`\`bash\n# 1. Install dependencies\nnpm install\n\n# 2. Run local docker services\ndocker-compose up -d\n\n# 3. Start development server\nnpm run dev\n\`\`\`\n\n## System Architecture Overview\n${blueprint.architecture.summary}\n\n## Relational Schema\nDatabase Engine: **${blueprint.database.engine}**  \nTables: ${blueprint.database.tables.map(t => t.name).join(', ')}`);
  zip.file('ARCHITECTURE_SPECIFICATION.md', generateMarkdownReport(blueprint));

  // 2. Production SQL Schema DDL
  zip.file('schema.sql', generateProductionSqlDDL(blueprint));

  // 3. API Specs
  zip.file('openapi.json', exportOpenApiJson(blueprint.requirements.projectTitle, blueprint.api));
  zip.file('postman_collection.json', exportPostmanCollectionJson(blueprint.requirements.projectTitle, blueprint.api));

  // 4. DevOps & Cloud Deployments
  zip.file('devops/Dockerfile', blueprint.devOps.dockerfile);
  zip.file('devops/docker-compose.yml', blueprint.devOps.dockerCompose);
  zip.file('devops/k8s-manifest.yaml', blueprint.devOps.kubernetesManifest);
  zip.file('devops/github-actions.yml', blueprint.devOps.ciCdPipeline);
  zip.file('terraform/main.tf', `// Terraform Infrastructure as Code for ${blueprint.requirements.projectTitle}\nprovider "aws" {\n  region = "us-east-1"\n}\n\nresource "aws_ecs_cluster" "main" {\n  name = "${projectName.toLowerCase()}-cluster"\n}\n`);

  // 5. Diagrams (Mermaid source)
  zip.file('diagrams/architecture.mmd', blueprint.architecture.diagramMermaid);
  zip.file('diagrams/erd_database.mmd', blueprint.database.diagramMermaid);

  // 6. Environment Template (.env.example)
  const envContent = (blueprint.devOps.environmentVariables || [])
    .map(e => `# ${e.description} (${e.environment})\n${e.key}=${e.sampleValue}`)
    .join('\n\n');
  zip.file('.env.example', envContent || 'PORT=8080\nNODE_ENV=production\nDATABASE_URL=postgres://user:pass@localhost:5432/db');

  // 7. Express Server with real mock endpoints matching blueprint.api.endpoints
  let routesCode = `import { Router } from 'express';\n\nexport const apiRouter = Router();\n\n`;
  (blueprint.api.endpoints || []).forEach((ep) => {
    const expressMethod = (ep.method || 'GET').toLowerCase();
    const expressPath = ep.path.replace(/\{(\w+)\}/g, ':$1');
    routesCode += `// [${ep.tag || 'API'}] ${ep.summary}\n`;
    routesCode += `apiRouter.${expressMethod}('${expressPath}', (req, res) => {\n`;
    routesCode += `  res.status(${ep.sampleResponseStatus || 200}).json(${JSON.stringify(ep.sampleResponseBody || { status: 'ok' }, null, 4)});\n`;
    routesCode += `});\n\n`;
  });

  zip.file('src/routes/api.ts', routesCode);

  zip.file('src/server.ts', `import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/api';

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: '${blueprint.requirements.projectTitle}',
    timestamp: new Date().toISOString()
  });
});

// Mount Blueprint API Routes
app.use('${blueprint.api.baseUrl || '/api/v1'}', apiRouter);

app.listen(PORT, () => {
  console.log('🚀 Server active on port ' + PORT);
  console.log('📖 Base URL: http://localhost:' + PORT + '${blueprint.api.baseUrl || '/api/v1'}');
});
`);

  // 8. tsconfig.json & .gitignore
  zip.file('tsconfig.json', JSON.stringify({
    compilerOptions: {
      target: 'es2022',
      module: 'commonjs',
      outDir: './dist',
      rootDir: './src',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true
    },
    include: ['src/**/*']
  }, null, 2));

  zip.file('.gitignore', `node_modules\ndist\n.env\n*.log\n`);

  // 9. Package.json
  zip.file('package.json', JSON.stringify({
    name: projectName.toLowerCase(),
    version: '1.0.0',
    description: blueprint.requirements.tagline,
    main: 'dist/server.js',
    scripts: {
      build: 'tsc',
      start: 'node dist/server.js',
      dev: 'ts-node-dev --respawn --transpile-only src/server.ts'
    },
    dependencies: {
      express: '^4.19.2',
      cors: '^2.8.5'
    },
    devDependencies: {
      '@types/express': '^4.17.21',
      '@types/cors': '^2.8.17',
      '@types/node': '^20.11.0',
      'typescript': '^5.4.0',
      'ts-node-dev': '^2.0.0'
    }
  }, null, 2));

  // Generate ZIP and trigger download
  const blob = await zip.generateAsync({ type: 'blob' });
  const filename = `${projectName}_Production_Bundle.zip`;
  downloadBlob(blob, filename, 'application/zip');
  triggerConfetti();
}
