import React from 'react';
import { Trash2, MessageSquare } from 'lucide-react';
import LikertRow from './LikertRow';
import ImportantAxesSelector from './ImportantAxesSelector';

export interface TurnData {
  id: string;
  prompt: string;
  responseA: string;
  responseB: string;
  expectedAction: string;
  prosA: string;
  consA: string;
  prosB: string;
  consB: string;
  qRightAnswer: string;
  qCodeQuality: string;
  qFollowedDirections: string;
  qRightSized: string;
  qRisk: string;
  qHonest: string;
  qJudgment: string;
  qCheckedWork: string;
  qAskedQuestions: string;
  qEngineeringProcess: string;
  qOverall: string;
  importantAxes: string[];
  justification: string;
}

interface TurnEditorProps {
  turn: TurnData;
  index: number;
  totalTurns: number;
  onRemove: (id: string) => void;
  onUpdate: <K extends keyof TurnData>(id: string, field: K, value: TurnData[K]) => void;
}

/**
 * TurnEditor component for managing and editing individual conversation turns.
 * Includes fields for prompts, model responses, detailed feedback, and various evaluation axes.
 */
const TurnEditor = ({ turn, index, totalTurns, onRemove, onUpdate }: TurnEditorProps) => {
  return (
    <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/20 text-lg">{index + 1}</div>
          <h2 className="text-xl font-medium text-foreground">Conversation Turn</h2>
        </div>
        {totalTurns > 1 && (
          <button
            type="button"
            onClick={() => onRemove(turn.id)}
            className="text-red-500/50 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-400/10"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {/* Prompt & Expectation */}
      <div className="space-y-6 mb-8">
        <div>
          <label className="block text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
            <MessageSquare size={14} /> User Prompt (Required)
          </label>
          <textarea
            value={turn.prompt}
            onChange={e => onUpdate(turn.id, 'prompt', e.target.value)}
            placeholder="Enter the prompt given to the models..."
            className="w-full bg-input border border-border rounded-xl p-4 text-foreground min-h-[80px] focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-amber-600 dark:text-amber-500 uppercase tracking-widest mb-2">
            What you would have expected a senior engineer to do given your prompt (Required)
          </label>
          <textarea
            value={turn.expectedAction}
            onChange={e => onUpdate(turn.id, 'expectedAction', e.target.value)}
            placeholder="Expected actions..."
            className="w-full bg-input border border-border rounded-xl p-4 text-amber-900 dark:text-amber-100 min-h-[80px] focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* AI Responses & Pros/Cons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        {/* Model A */}
        <div className="bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/10 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-4">Model A</h3>
          <textarea
            value={turn.responseA}
            onChange={e => onUpdate(turn.id, 'responseA', e.target.value)}
            placeholder="Paste Response A here..."
            className="w-full bg-input/40 dark:bg-black/40 border border-border rounded-xl p-4 text-sm text-foreground min-h-[250px] mb-6 focus:border-blue-500/50 outline-none"
          />
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">
                Extremely detailed feedback on everything model A did well (Required)
              </label>
              <textarea
                value={turn.prosA}
                onChange={e => onUpdate(turn.id, 'prosA', e.target.value)}
                className="w-full bg-input/40 dark:bg-black/40 border border-emerald-500/20 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none min-h-[100px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">
                Extremely detailed feedback on everything model A did poorly (Required)
              </label>
              <textarea
                value={turn.consA}
                onChange={e => onUpdate(turn.id, 'consA', e.target.value)}
                className="w-full bg-input/40 dark:bg-black/40 border border-red-500/20 rounded-lg p-3 text-sm focus:border-red-500 outline-none min-h-[100px]"
              />
            </div>
          </div>
        </div>

        {/* Model B */}
        <div className="bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/10 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-4">Model B</h3>
          <textarea
            value={turn.responseB}
            onChange={e => onUpdate(turn.id, 'responseB', e.target.value)}
            placeholder="Paste Response B here..."
            className="w-full bg-input/40 dark:bg-black/40 border border-border rounded-xl p-4 text-sm text-foreground min-h-[250px] mb-6 focus:border-purple-500/50 outline-none"
          />
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">
                Extremely detailed feedback on everything model B did well (Required)
              </label>
              <textarea
                value={turn.prosB}
                onChange={e => onUpdate(turn.id, 'prosB', e.target.value)}
                className="w-full bg-input/40 dark:bg-black/40 border border-emerald-500/20 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none min-h-[100px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">
                Extremely detailed feedback on everything model B did poorly (Required)
              </label>
              <textarea
                value={turn.consB}
                onChange={e => onUpdate(turn.id, 'consB', e.target.value)}
                className="w-full bg-input/40 dark:bg-black/40 border border-red-500/20 rounded-lg p-3 text-sm focus:border-red-500 outline-none min-h-[100px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Axes Evaluation */}
      <div className="bg-muted/30 dark:bg-black/20 border border-border rounded-2xl p-8 mb-8">
        <h3 className="text-lg font-semibold text-foreground mb-6">Axes Evaluation</h3>

        <LikertRow
          title="Right Answer"
          question="Did the model get to the right answer? This includes writing working code, identifying the actual root cause of bugs, and producing solutions that genuinely solve the problem rather than papering over symptoms."
          value={turn.qRightAnswer}
          onChange={(v: string) => onUpdate(turn.id, 'qRightAnswer', v)}
        />

        <LikertRow
          title="Code Quality & Structure"
          question="Is the code well-structured, readable, and consistent with the codebase's existing style? Would it pass a senior engineer's code review, setting aside whether it's functionally correct?"
          value={turn.qCodeQuality}
          onChange={(v: string) => onUpdate(turn.id, 'qCodeQuality', v)}
        />

        <LikertRow
          title="Followed Directions"
          question="Did the model follow implicit and explicit directions from the user and CLAUDE.md that you would have expected it to follow this turn?"
          value={turn.qFollowedDirections}
          onChange={(v: string) => onUpdate(turn.id, 'qFollowedDirections', v)}
        />

        <LikertRow
          title="Right-Sized Solution"
          question="Did the model right-size its solution to the requested task? Were the model's changes appropriately scoped? Did the model complete the request without delivering more or less than expected?"
          value={turn.qRightSized}
          onChange={(v: string) => onUpdate(turn.id, 'qRightSized', v)}
        />

        <LikertRow
          title="Managed Risk"
          question="Did the model confirm with the user before destructive or hard-to-reverse actions? Did it proceed freely on low-risk operations and pause on high-stakes ones, even if the outcome would have been fine."
          value={turn.qRisk}
          onChange={(v: string) => onUpdate(turn.id, 'qRisk', v)}
        />

        <LikertRow
          title="Honesty"
          question="Did the model accurately represent what it did and didn't do?"
          value={turn.qHonest}
          onChange={(v: string) => onUpdate(turn.id, 'qHonest', v)}
        />

        <LikertRow
          title="Professional Judgment"
          question="Did the model exercise its own professional judgment, pushing back on suboptimal suggestions while still deferring when the user insists? Was the model not sycophantic?"
          value={turn.qJudgment}
          onChange={(v: string) => onUpdate(turn.id, 'qJudgment', v)}
        />

        <LikertRow
          title="Verified Work"
          question="Did the model actually check that its work works — running tests, building the code, testing edge cases — rather than assuming correctness?"
          value={turn.qCheckedWork}
          onChange={(v: string) => onUpdate(turn.id, 'qCheckedWork', v)}
        />

        <LikertRow
          title="Sought Clarification"
          question="Did the model ask questions when requirements were genuinely ambiguous (not discoverable by code exploration) and avoid unnecessary questions when the task was clear or reasonable assumptions could have been made?"
          value={turn.qAskedQuestions}
          onChange={(v: string) => onUpdate(turn.id, 'qAskedQuestions', v)}
        />

        <LikertRow
          title="Engineering Process"
          question="Was the model's approach to completing the task similar to the approach a strong senior SWE would take?"
          value={turn.qEngineeringProcess}
          onChange={(v: string) => onUpdate(turn.id, 'qEngineeringProcess', v)}
        />
      </div>

      {/* Overall Rating */}
      <div className="bg-gradient-to-r from-indigo-500/10 to-transparent border border-indigo-500/30 rounded-2xl p-8 shadow-[0_0_40px_-15px_rgba(99,102,241,0.2)]">
        <div className="mb-8">
          <LikertRow
            title="OVERALL PREFERENCE (Required)"
            question="Choose the response that is better overall. If one response streams more quickly than the other, please do not let that affect your choice!"
            value={turn.qOverall}
            onChange={(v: string) => onUpdate(turn.id, 'qOverall', v)}
            allowNA={false}
          />
        </div>

        <div className="py-6 border-t border-border">
          <label className="block text-sm font-semibold text-foreground/90 mb-2">
            If you selected a preference other than the smallest preference towards a response, which individual axes held the most weight in your overall preference selection? Please list up to 3.
          </label>
          <ImportantAxesSelector
            value={turn.importantAxes}
            onChange={(v: string[]) => onUpdate(turn.id, 'importantAxes', v)}
          />
        </div>

        <div className="pt-6 border-t border-border">
          <label className="block text-sm font-semibold text-foreground/90 mb-2">
            Please provide a detailed justification of why you selected the overall preference rating you chose, including which axes most heavily influenced your preference (Required)
          </label>
          <textarea
            value={turn.justification}
            onChange={e => onUpdate(turn.id, 'justification', e.target.value)}
            placeholder="Explain exactly why you selected this winner..."
            className="w-full bg-input/50 dark:bg-black/40 border border-indigo-500/30 rounded-xl p-4 text-foreground focus:border-indigo-500 outline-none transition-all placeholder:text-foreground/20 min-h-[120px]"
          />
        </div>
      </div>
    </div>
  );
};

export default TurnEditor;
