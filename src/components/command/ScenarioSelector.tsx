// Demonstration Scenario Selector for RES-Q ROVER Jury Presentations

import React from 'react';
import { DEMO_SCENARIOS, DemoScenario } from '../../simulation/scenarios';
import { PlayCircle, ShieldAlert, Cpu, Sparkles, HelpCircle } from 'lucide-react';

interface ScenarioSelectorProps {
  activeScenarioId?: string;
  onSelectScenario: (scenario: DemoScenario) => void;
}

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  activeScenarioId,
  onSelectScenario,
}) => {
  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3 shadow-xl flex flex-col space-y-2">
      <div className="flex items-center justify-between border-b border-command-border pb-1.5">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Hackathon Demonstration Scenarios [1-Click Jury Tests]
          </h3>
        </div>
        <span className="text-[10px] font-mono text-cyan-400">
          GROUND TRUTH VALIDATION
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {DEMO_SCENARIOS.map((scen, idx) => {
          const isActive = activeScenarioId === scen.id;
          return (
            <button
              key={scen.id}
              onClick={() => onSelectScenario(scen)}
              className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-900/30 ring-1 ring-cyan-400'
                  : 'bg-command-surfaceLight/70 border-command-border hover:border-command-borderHighlight hover:bg-command-surfaceLight'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-800 text-gray-300">
                    TEST #{idx + 1}
                  </span>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                      scen.disasterMode === 'EARTHQUAKE'
                        ? 'bg-amber-950 text-amber-300'
                        : 'bg-blue-950 text-blue-300'
                    }`}
                  >
                    {scen.badge}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-gray-100 font-mono line-clamp-1">
                  {scen.title.split(':')[1] || scen.title}
                </h4>

                <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                  {scen.summary}
                </p>
              </div>

              <div className="mt-2 pt-1 border-t border-command-border/40 flex items-center justify-between text-[10px] font-mono">
                <span className="text-telemetry-cyan font-semibold">Load Test →</span>
                <span className="text-gray-500">{scen.primaryZoneId}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
