'use client';

import React, { useState } from 'react';
import { CloudCostSpec, TrafficTier } from '@/types/blueprint';
import { DollarSign, TrendingUp, Server, HardDrive, Cpu, Cloud, Download, HelpCircle, CheckCircle } from 'lucide-react';
import { downloadBlob, generateCostCsv } from '@/lib/exportUtils';

interface CloudCostViewProps {
  data: CloudCostSpec;
}

export default function CloudCostView({ data }: CloudCostViewProps) {
  const [selectedTier, setSelectedTier] = useState<TrafficTier>('medium');

  const activeTierData = data.tierEstimates[selectedTier];

  const handleDownloadCsv = () => {
    // create a fake blueprint wrapper for csv generation
    const fakeBlueprint: any = { cloudCost: data };
    const csv = generateCostCsv(fakeBlueprint);
    downloadBlob(csv, 'cloud_cost_estimate.csv', 'text/csv');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Formula & Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-indigo-950 border border-slate-800 rounded-2xl p-6 md:p-8 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl md:text-2xl font-bold">
                Tiered Cloud Infrastructure Cost Estimation
              </h2>
            </div>
            <p className="text-xs text-slate-300">
              Multi-variable monthly expenditure model based on published on-demand cloud pricing
            </p>
          </div>
          <button
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Paper's Multi-Variable Formula Card */}
        <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80 mb-6 font-mono">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-1 font-sans font-semibold">
            Mathematical Cost Function:
          </div>
          <div className="text-base text-emerald-300 font-bold tracking-wide">
            {data.pricingFormula}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-700/60 text-[11px] text-slate-300 font-sans">
            <div><span className="font-mono text-emerald-400 font-bold">N_i × R_i:</span> {data.formulaVariables.N_i}</div>
            <div><span className="font-mono text-emerald-400 font-bold">V_out × R_bw:</span> {data.formulaVariables.V_out}</div>
            <div><span className="font-mono text-emerald-400 font-bold">C_base:</span> {data.formulaVariables.C_base}</div>
          </div>
        </div>

        {/* Traffic Tier Toggle */}
        <div className="flex flex-wrap gap-2">
          {(['low', 'medium', 'high'] as TrafficTier[]).map((tier) => {
            const isSelected = selectedTier === tier;
            const tData = data.tierEstimates[tier];
            return (
              <button
                key={tier}
                onClick={() => setSelectedTier(tier)}
                className={`flex-1 min-w-[200px] p-4 rounded-xl border text-left transition ${
                  isSelected
                    ? 'bg-indigo-600/90 border-indigo-400 shadow-md text-white'
                    : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {tData.label}
                  </span>
                  <span className="text-base font-extrabold text-emerald-300">
                    ${tData.totalMonthlyCost.toFixed(2)}/mo
                  </span>
                </div>
                <div className="text-xs text-slate-300/80">
                  MAU Range: {tData.mauRange}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tier Cost Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block mb-1">
            Compute Cluster
          </span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            ${activeTierData.computeCost.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500">Containers / Fargate Tasks</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block mb-1">
            Managed Database
          </span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            ${activeTierData.databaseCost.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500">PostgreSQL Multi-AZ Nodes</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block mb-1">
            In-Memory Caching
          </span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            ${activeTierData.cacheCost.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500">Redis Clustered Instances</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block mb-1">
            Bandwidth & S3
          </span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            ${(activeTierData.bandwidthCost + activeTierData.storageAndOtherCost).toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500">CDN Egress & Fixed ALB/NAT</span>
        </div>
      </div>

      {/* Itemized Line Items Table */}
      {activeTierData.items && activeTierData.items.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/80">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Itemized Cloud Resource Breakdown ({activeTierData.label})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2.5 px-4">Resource Category</th>
                  <th className="py-2.5 px-4">Cloud Service Specification</th>
                  <th className="py-2.5 px-4">Estimated Usage</th>
                  <th className="py-2.5 px-4">Unit Rate</th>
                  <th className="py-2.5 px-4 text-right">Monthly (USD)</th>
                  <th className="py-2.5 px-4 text-right">Annual (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeTierData.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">{item.resource}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-300">{item.serviceName}</td>
                    <td className="py-2.5 px-4 text-slate-500">{item.quantity}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-500">{item.unitCost}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ${item.monthlyCost.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-500">
                      ${item.annualCost.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Multi-Cloud Provider Comparison */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Cloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Multi-Cloud Provider Comparison (AWS vs GCP vs Azure)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.providerComparison.map((prov, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    {prov.providerName}
                  </h4>
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ~${prov.estimatedMonthlyCost.toFixed(2)}/mo
                  </span>
                </div>
                <div className="space-y-2 mb-4 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Architectural Strengths:</span>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-400 pl-4 list-disc">
                      {prov.pros.map((p, pIdx) => <li key={pIdx}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Considerations:</span>
                    <ul className="space-y-1 text-slate-500 pl-4 list-disc">
                      {prov.cons.map((c, cIdx) => <li key={cIdx}>{c}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optimization Strategies & Assumptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            FinOps Cost Optimization Strategies
          </h4>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            {data.costSavingStrategies.map((strat, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                <span>{strat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-500" />
            Pricing Assumptions & Transparency Notes
          </h4>
          <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
            {data.pricingAssumptions.map((assump, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-500 font-bold">•</span>
                <span>{assump}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
