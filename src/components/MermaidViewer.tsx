'use client';

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { ZoomIn, ZoomOut, RotateCcw, Copy, Check, Download, AlertTriangle, Layers } from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

export function sanitizeMermaid(chart: string): string {
  if (!chart || typeof chart !== 'string') return '';
  let s = chart.trim();

  // Strip code fences
  s = s.replace(/^```(?:mermaid)?\s*/i, '').replace(/```\s*$/i, '').trim();

  // Unescape literal \n and \r\n characters (including multiple escaped variations)
  s = s.replace(/\\\\r\\\\n/g, '\n').replace(/\\\\n/g, '\n').replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\r/g, '\n');

  // Ensure header is on its own line if node immediately follows
  s = s.replace(/^(graph\s+[A-Za-z]+|flowchart\s+[A-Za-z]+)\s+([A-Za-z0-9_]+\[)/im, '$1\n  $2');

  // Fix cylindrical node syntax: ID[(Text)] -> ID[("Text")]
  s = s.replace(/(\w+)\s*\[\(\s*(.*?)\s*\)\]/g, (_m, id, text) => {
    const clean = text.replace(/^"|"$/g, '').trim();
    return `${id}[("${clean}")]`;
  });

  // Fix square bracket nodes: ID[Text] -> ID["Text"]
  s = s.replace(/(\w+)\s*\[\s*(.*?)\s*\]/g, (m, id, text) => {
    if (text.startsWith('(') && text.endsWith(')')) return m;
    const clean = text.replace(/^"|"$/g, '').trim();
    return `${id}["${clean}"]`;
  });

  // Fix round paren nodes: ID(Text) -> ID("Text")
  s = s.replace(/(\w+)\s*\(\s*(.*?)\s*\)/g, (m, id, text) => {
    if (text.startsWith('"') && text.endsWith('"')) return m;
    const clean = text.replace(/^"|"$/g, '').trim();
    return `${id}("${clean}")`;
  });

  // Ensure Mermaid header
  if (!s.match(/^(graph|flowchart|erDiagram|sequenceDiagram|classDiagram|stateDiagram|gitGraph)\b/i)) {
    s = 'flowchart TB\n' + s;
  }

  return s;
}

// Fallback HTML topology parser if Mermaid throws
function parseTopologyNodes(chart: string): { from: string; to: string; label?: string }[] {
  const lines = chart.split('\n');
  const links: { from: string; to: string; label?: string }[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('graph') || trimmed.startsWith('flowchart')) continue;
    // Match: A["Label 1"] -- Text --> B["Label 2"] or A --> B
    const match = trimmed.match(/(\w+(?:\[.*?\])?)\s*(?:--\s*(.*?)\s*-->|-->)\s*(\w+(?:\[.*?\])?)/);
    if (match) {
      const from = match[1].replace(/.*\["(.*?)"\].*/, '$1').replace(/.*\[(.*?)\].*/, '$1');
      const label = match[2]?.trim() || '';
      const to = match[3].replace(/.*\["(.*?)"\].*/, '$1').replace(/.*\[(.*?)\].*/, '$1');
      links.push({ from, to, label });
    }
  }
  return links;
}

interface MermaidViewerProps {
  chart: string;
  id?: string;
  title?: string;
  hideToolbar?: boolean;
  minHeight?: string;
}

export default function MermaidViewer({
  chart,
  id = 'mermaid-chart',
  title,
  hideToolbar = false,
  minHeight = 'min-h-[460px]'
}: MermaidViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);
  const [cleanedCode, setCleanedCode] = useState<string>('');

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      suppressErrorRendering: true, // Prevents Mermaid from polluting document.body
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, sans-serif',
      er: {
        useMaxWidth: true,
        layoutDirection: 'LR',
        minEntityWidth: 95,
        minEntityHeight: 55,
        entityPadding: 10
      },
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: 'basis'
      }
    });
  }, []);

  useEffect(() => {
    let isMounted = true;
    setError(null);

    const renderChart = async () => {
      if (!chart || chart.trim() === '') return;

      const sanitized = sanitizeMermaid(chart);
      setCleanedCode(sanitized);

      const uniqueId = `mermaid-render-${Math.random().toString(36).substring(2, 9)}`;

      try {
        const { svg } = await mermaid.render(uniqueId, sanitized);
        if (isMounted) {
          setSvgContent(svg);
          setError(null);
        }
      } catch (err: any) {
        console.warn('[MermaidViewer] First pass failed, attempting repair:', err?.message);

        // Remove any error DOM elements Mermaid might have appended to document.body
        try {
          const strayError = document.getElementById('d' + uniqueId);
          if (strayError) strayError.remove();
          document.querySelectorAll('.mermaid-error, .error-icon, [id^="dmermaid-"]').forEach(el => el.remove());
        } catch {}

        // Second pass: Simplify directives
        try {
          let simplified = sanitized
            .replace(/^graph\s+[A-Z]+/i, 'flowchart TB')
            .replace(/-->/g, ' --> ');

          const { svg } = await mermaid.render(`retry-${uniqueId}`, simplified);
          if (isMounted) {
            setSvgContent(svg);
            setError(null);
          }
        } catch (retryErr: any) {
          console.warn('[MermaidViewer] Retry failed, falling back to visual topology cards:', retryErr?.message);
          try {
            document.querySelectorAll('.mermaid-error, .error-icon, [id^="dmermaid-"]').forEach(el => el.remove());
          } catch {}

          if (isMounted) {
            setError(err?.message || 'Diagram syntax adjusted');
          }
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
      // Clean up any stray error elements on unmount
      try {
        document.querySelectorAll('.mermaid-error, .error-icon, [id^="dmermaid-"]').forEach(el => el.remove());
      } catch {}
    };
  }, [chart]);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 2.5));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.4));
  const handleReset = () => setScale(1);

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanedCode || chart);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (!svgContent) return;
    downloadBlob(svgContent, `${title ? title.toLowerCase().replace(/\s+/g, '_') : 'diagram'}.svg`, 'image/svg+xml');
  };

  // Fallback Topology Component if Mermaid cannot render
  const renderFallbackTopology = () => {
    const links = parseTopologyNodes(cleanedCode || chart);
    if (links.length === 0) {
      return (
        <div className="max-w-md p-4 bg-slate-900 border border-cyan-500/30 rounded-xl text-left">
          <div className="flex items-center gap-2 text-cyan-400 font-medium text-xs mb-2">
            <Layers className="w-4 h-4" />
            <span>Architecture Diagram Syntax</span>
          </div>
          <pre className="text-[11px] font-mono p-3 bg-black/60 rounded border border-white/5 text-gray-300 overflow-x-auto max-h-48 leading-relaxed whitespace-pre-wrap">
            {cleanedCode || chart}
          </pre>
        </div>
      );
    }

    return (
      <div className="w-full max-w-2xl space-y-3 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-2">
          <Layers className="w-4 h-4" />
          <span>Interactive Component Topology Graph</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {links.map((link, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg bg-slate-900/80 border border-cyan-500/20 text-xs flex items-center justify-between gap-2 shadow-sm"
            >
              <div className="font-bold text-white font-mono text-[11px] bg-cyan-950/60 px-2 py-1 rounded border border-cyan-500/30">
                {link.from}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-cyan-400 font-mono">{link.label || 'connects'}</span>
                <span className="text-gray-500 text-xs">──►</span>
              </div>
              <div className="font-bold text-white font-mono text-[11px] bg-blue-950/60 px-2 py-1 rounded border border-blue-500/30">
                {link.to}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (hideToolbar) {
    return (
      <div
        ref={containerRef}
        className={`w-full ${minHeight} flex items-center justify-center overflow-auto p-2`}
      >
        {svgContent ? (
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
              transition: 'transform 0.15s ease-out'
            }}
            dangerouslySetInnerHTML={{ __html: svgContent }}
            className={`w-full flex justify-center items-center ${
              scale > 1.05
                ? '[&>svg]:max-w-none [&>svg]:h-auto'
                : '[&>svg]:max-w-full [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[500px]'
            }`}
          />
        ) : error ? (
          renderFallbackTopology()
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-400">
            <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs font-mono text-cyan-400">Rendering topology diagram...</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
      {/* Control Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/80">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {title || 'Interactive Visual Diagram'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Reset Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition"
            title="Copy Mermaid Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Mermaid'}</span>
          </button>
          <button
            onClick={handleDownloadSvg}
            disabled={!svgContent}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition"
            title="Download Vector SVG"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SVG</span>
          </button>
        </div>
      </div>

      {/* Render Canvas */}
      <div 
        ref={containerRef}
        className="p-6 overflow-auto max-h-[550px] min-h-[300px] flex items-center justify-center bg-slate-50/50 dark:bg-slate-950/40"
      >
        {svgContent ? (
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
              transition: 'transform 0.15s ease-out'
            }}
            dangerouslySetInnerHTML={{ __html: svgContent }}
            className={`w-full flex justify-center items-center ${
              scale > 1.05
                ? '[&>svg]:max-w-none'
                : '[&>svg]:max-w-full [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[500px]'
            }`}
          />
        ) : error ? (
          renderFallbackTopology()
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-400">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs">Rendering diagram graphics...</span>
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
        <span>Scale: {Math.round(scale * 100)}%</span>
        <span>Scroll or drag to inspect node dependencies</span>
      </div>
    </div>
  );
}
