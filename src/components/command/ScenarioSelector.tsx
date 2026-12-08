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
    <div className="bg-command-surface rounded-sm border border-command-border p-3 shadow-none flex flex-col space-y-2">
      <div className="flex items-center justify-between border-b border-command-border pb-1.5">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Hackathon Demonstration Scenarios [1-Click Jury Tests]
          </h3>
        </div>
        <span className="text-[11px] font-mono text-orange-400">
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
              className={`p-2.5 rounded-sm border text-left flex flex-col justify-between transition-all duration-200 ${
                isActive
                  ? 'bg-orange-950/40 border-orange-500 shadow-none shadow-none ring-1 ring-orange-400'
                  : 'bg-command-surfaceLight/70 border-command-border hover:border-command-borderHighlight hover:bg-command-surfaceLight'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-command-surfaceLight text-gray-300">
                    TEST #{idx + 1}
                  </span>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                      scen.disasterMode === 'EARTHQUAKE'
                        ? 'bg-amber-950 text-amber-300'
                        : 'bg-teal-950 text-teal-300'
                    }`}
                  >
                    {scen.badge}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-gray-100 font-mono ">
                  {scen.title.split(':')[1] || scen.title}
                </h4>

                <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                  {scen.summary}
                </p>
              </div>

              <div className="mt-2 pt-1 border-t border-command-border/40 flex items-center justify-between text-[11px] font-mono">
                <span className="text-rescue-orange font-semibold">Load Test →</span>
                <span className="text-gray-400">{scen.primaryZoneId}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
