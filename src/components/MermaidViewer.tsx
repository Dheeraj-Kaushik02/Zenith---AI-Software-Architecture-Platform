'use client';

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { ZoomIn, ZoomOut, RotateCcw, Copy, Check, Download, AlertTriangle } from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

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

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'neutral',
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
      const uniqueId = `mermaid-render-${Math.random().toString(36).substring(2, 9)}`;

      try {
        const { svg } = await mermaid.render(uniqueId, chart.trim());
        if (isMounted) {
          setSvgContent(svg);
          setError(null);
        }
      } catch (err: any) {
        console.warn('Mermaid rendering error:', err);
        if (isMounted) {
          setError(err?.message || 'Failed to render diagram syntax');
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 2.5));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.4));
  const handleReset = () => setScale(1);

  const handleCopy = () => {
    navigator.clipboard.writeText(chart);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (!svgContent) return;
    downloadBlob(svgContent, `${title ? title.toLowerCase().replace(/\s+/g, '_') : 'diagram'}.svg`, 'image/svg+xml');
  };

  if (hideToolbar) {
    return (
      <div
        ref={containerRef}
        className={`w-full ${minHeight} flex items-center justify-center overflow-auto p-2`}
      >
        {error ? (
          <div className="max-w-md p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg text-left">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-medium text-sm mb-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>Diagram Rendering Notice</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
              {error}
            </p>
            <div className="text-[11px] font-mono p-2 bg-white dark:bg-slate-900 border rounded text-slate-800 dark:text-slate-300 overflow-x-auto max-h-36">
              {chart}
            </div>
          </div>
        ) : svgContent ? (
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
        {error ? (
          <div className="max-w-md p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg text-left">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-medium text-sm mb-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>Diagram Rendering Notice</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
              {error}
            </p>
            <div className="text-[11px] font-mono p-2 bg-white dark:bg-slate-900 border rounded text-slate-800 dark:text-slate-300 overflow-x-auto max-h-36">
              {chart}
            </div>
          </div>
        ) : svgContent ? (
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
