"use client";
import React, { useState, useEffect } from 'react';
import { Plus, Save, Trash2, CheckCircle2, MessageSquare, AlertCircle, Moon, Sun } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const SCALE_OPTIONS = [
  { label: 'A', tooltip: 'Strong A' },
  { label: '○', tooltip: 'Moderate A' },
  { label: '◦', tooltip: 'Slight A' },
  { label: 'ᴀ', tooltip: 'Lean A' },
  { label: 'ʙ', tooltip: 'Lean B' },
  { label: '◦', tooltip: 'Slight B' },
  { label: '○', tooltip: 'Moderate B' },
  { label: 'B', tooltip: 'Strong B' }
];

const AXES = [
  "Right Answer", "Code Quality", "Followed Directions", "Right-Sized",
  "Managed Risk", "Honesty", "Professional Judgment", "Verified Work",
  "Sought Clarification", "Engineering Process"
];

interface TurnData {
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

const createEmptyTurn = (): TurnData => ({
  id: uuidv4(), prompt: '', responseA: '', responseB: '',
  expectedAction: '', prosA: '', consA: '', prosB: '', consB: '',
  qRightAnswer: '', qCodeQuality: '', qFollowedDirections: '', qRightSized: '',
  qRisk: '', qHonest: '', qJudgment: '', qCheckedWork: '', qAskedQuestions: '',
  qEngineeringProcess: '', qOverall: '', importantAxes: [], justification: ''
});

interface LikertRowProps {
  title: string;
  question?: string;
  value: string;
  onChange: (value: string) => void;
  allowNA?: boolean;
}

const LikertRow = ({ title, question, value, onChange, allowNA = true }: LikertRowProps) => (
  <div className="py-6 border-t border-border">
    <div className="mb-4">
      <h4 className="text-sm font-semibold text-foreground/90">{title}</h4>
      {question && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed max-w-4xl">{question}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2 bg-muted/50 p-2.5 rounded-xl w-max border border-border shadow-inner">
      <span className="text-xs text-blue-500 dark:text-blue-400/90 w-16 text-right font-bold pr-2 tracking-wide uppercase">A</span>
      <div className="flex gap-1.5">
        {SCALE_OPTIONS.map((opt, i) => {
          const valStr = `${opt.label}-${i}`;
          return (
            <button
              key={i}
              onClick={() => onChange(valStr)}
              title={opt.tooltip}
              className={`w-10 h-10 rounded-lg text-sm transition-all border ${
                value === valStr 
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-500/50 scale-105 z-10' 
                  : 'bg-input border-border text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
        {allowNA && (
          <button
            onClick={() => onChange('N/A')}
            className={`w-12 h-10 rounded-lg text-xs font-semibold ml-4 transition-all border ${
              value === 'N/A' 
                ? 'bg-slate-600 dark:bg-slate-700 border-slate-500 dark:border-slate-600 text-white ring-2 ring-slate-500/50 scale-105 z-10'
                : 'bg-input border-border text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            N/A
          </button>
        )}
      </div>
      <span className="text-xs text-purple-500 dark:text-purple-400/90 w-16 pl-2 font-bold tracking-wide uppercase">B</span>
    </div>
  </div>
);

interface ImportantAxesSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
}

const ImportantAxesSelector = ({ value, onChange }: ImportantAxesSelectorProps) => {
  const toggleAxis = (axis: string) => {
    if (value.includes(axis)) onChange(value.filter((a: string) => a !== axis));
    else if (value.length < 3) onChange([...value, axis]);
  };
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {AXES.map(axis => (
        <button key={axis} onClick={() => toggleAxis(axis)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
            value.includes(axis) ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-600 dark:text-indigo-300' : 'bg-muted/50 border-transparent text-muted-foreground hover:bg-accent'
          }`}
        >
          {axis}
        </button>
      ))}
    </div>
  );
};

export default function Home() {
  const [repoIdentifier, setRepoIdentifier] = useState('');
  const [user, setUser] = useState<{login: string, avatar_url: string} | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(initialTheme);
  }, []);

  useEffect(() => {
    if (theme) {
      localStorage.setItem('theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    setRepoIdentifier(localStorage.getItem('ai_repo_id') || '');
    // Fetch auth session
    fetch('/api/auth/session')
      .then(r => r.json())
      .then(data => {
        if (data.user) setUser(data.user);
      });
  }, []);

  const handleConfigChange = (repo: string) => {
    setRepoIdentifier(repo);
    localStorage.setItem('ai_repo_id', repo);
  };

  const [turns, setTurns] = useState<TurnData[]>([createEmptyTurn()]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error' | null, msg: React.ReactNode}>({type: null, msg: ''});

  const addTurn = () => { if (turns.length < 3) setTurns([...turns, createEmptyTurn()]); };
  const removeTurn = (id: string) => setTurns(turns.filter(t => t.id !== id));
  const updateTurn = <K extends keyof TurnData>(id: string, field: K, value: TurnData[K]) => {
    setTurns(turns.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const handleSubmit = async () => {
    setStatus({type: null, msg: ''});
    if (!repoIdentifier) { setStatus({type: 'error', msg: 'Please provide the GitHub Repository.'}); return; }
    if (!user) { setStatus({type: 'error', msg: 'Please Sign In with GitHub first.'}); return; }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: uuidv4().substring(0, 8), repoIdentifier, turns })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus({type: 'success', msg: <span className="flex items-center gap-2">Successfully created PR! <a href={data.url} target="_blank" rel="noreferrer" className="underline font-bold text-foreground hover:text-indigo-600 dark:hover:text-indigo-200">View it here</a></span>});
      setTurns([createEmptyTurn()]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred';
      setStatus({type: 'error', msg: message});
    }
    finally { setIsSubmitting(false); }
  };

  if (theme === null) return <div className="min-h-screen bg-background" />;

  return (
    <main className="min-h-screen bg-background text-foreground pb-24 font-sans selection:bg-indigo-500/30">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border py-4 px-8 flex justify-between items-center">
        <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.03c3.15-.38 6.5-1.4 6.5-7.17a5.5 5.5 0 0 0-1.5-3.8 5.2 5.2 0 0 0-.1-3.8s-1.2-.4-3.9 1.4a13.38 13.38 0 0 0-7 0C6.3 2.9 5.1 3.3 5.1 3.3a5.2 5.2 0 0 0-.1 3.8 5.5 5.5 0 0 0-1.5 3.8c0 5.76 3.35 6.79 6.5 7.17A4.8 4.8 0 0 0 9 18v4"></path><path d="M9 22c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7a3.37 3.37 0 0 0-.94 2.58V22"></path></svg>
          <h1 className="text-xl font-medium tracking-tight text-foreground">RLHF Rating Studio</h1>
        </div>
        <div className="flex items-center gap-3 w-1/2 justify-end">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-muted hover:bg-accent transition-colors mr-2 border border-border text-foreground"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {user ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={user.avatar_url} alt={user.login} title={`Logged in as ${user.login}`} className="w-8 h-8 rounded-full border border-border shadow-md" />
              <input type="text" placeholder="org/repo" value={repoIdentifier} onChange={e => handleConfigChange(e.target.value)}
                className="w-1/3 bg-input border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-foreground placeholder:text-foreground/20" title="GitHub Repository (e.g., your-company/data-repo)" />
              <button onClick={handleSubmit} disabled={isSubmitting} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap shadow-lg shadow-indigo-500/20">
                {isSubmitting ? <span className="animate-pulse">Creating PR...</span> : <><Save size={16}/> Create PR</>}
              </button>
              <button onClick={() => { fetch('/api/auth/callback', { method: 'DELETE' }).then(() => window.location.reload()) }} className="text-xs text-foreground/50 hover:text-foreground transition-colors ml-2 font-medium">Log out</button>
            </>
          ) : (
            <a href="/api/auth/login" className="flex items-center gap-2 bg-foreground text-background px-6 py-2 rounded-lg text-sm font-bold shadow-lg shadow-foreground/10 transition-transform hover:scale-[1.02]">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg> 
              Sign In with GitHub
            </a>
          )}
        </div>
      </header>
      
      {status.type && (
        <div className={`mx-8 mt-6 p-4 rounded-lg flex items-center gap-3 ${status.type === 'error' ? 'bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'}`}>
          {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />} {status.msg}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-8 mt-10 space-y-16">
        {turns.map((turn, index) => (
          <div key={turn.id} className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-border">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/20 text-lg">{index + 1}</div>
                <h2 className="text-xl font-medium text-foreground">Conversation Turn</h2>
              </div>
              {turns.length > 1 && (
                <button onClick={() => removeTurn(turn.id)} className="text-red-500/50 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-400/10"><Trash2 size={18} /></button>
              )}
            </div>

            {/* Prompt & Expectation */}
            <div className="space-y-6 mb-8">
              <div>
                <label className="block text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2"><MessageSquare size={14} /> User Prompt (Required)</label>
                <textarea value={turn.prompt} onChange={e => updateTurn(turn.id, 'prompt', e.target.value)} placeholder="Enter the prompt given to the models..." className="w-full bg-input border border-border rounded-xl p-4 text-foreground min-h-[80px] focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-600 dark:text-amber-500 uppercase tracking-widest mb-2">What you would have expected a senior engineer to do given your prompt (Required)</label>
                <textarea value={turn.expectedAction} onChange={e => updateTurn(turn.id, 'expectedAction', e.target.value)} placeholder="Expected actions..." className="w-full bg-input border border-border rounded-xl p-4 text-amber-900 dark:text-amber-100 min-h-[80px] focus:outline-none focus:border-amber-500/50" />
              </div>
            </div>

            {/* AI Responses & Pros/Cons */}
            <div className="grid grid-cols-2 gap-8 mb-10">
              {/* Model A */}
              <div className="bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/10 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-4">Model A</h3>
                <textarea value={turn.responseA} onChange={e => updateTurn(turn.id, 'responseA', e.target.value)} placeholder="Paste Response A here..." className="w-full bg-input/40 dark:bg-black/40 border border-border rounded-xl p-4 text-sm text-foreground min-h-[250px] mb-6 focus:border-blue-500/50 outline-none" />
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">Extremely detailed feedback on everything model A did well (Required)</label>
                    <textarea value={turn.prosA} onChange={e => updateTurn(turn.id, 'prosA', e.target.value)} className="w-full bg-input/40 dark:bg-black/40 border border-emerald-500/20 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none min-h-[100px]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">Extremely detailed feedback on everything model A did poorly (Required)</label>
                    <textarea value={turn.consA} onChange={e => updateTurn(turn.id, 'consA', e.target.value)} className="w-full bg-input/40 dark:bg-black/40 border border-red-500/20 rounded-lg p-3 text-sm focus:border-red-500 outline-none min-h-[100px]" />
                  </div>
                </div>
              </div>

              {/* Model B */}
              <div className="bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/10 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-4">Model B</h3>
                <textarea value={turn.responseB} onChange={e => updateTurn(turn.id, 'responseB', e.target.value)} placeholder="Paste Response B here..." className="w-full bg-input/40 dark:bg-black/40 border border-border rounded-xl p-4 text-sm text-foreground min-h-[250px] mb-6 focus:border-purple-500/50 outline-none" />
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">Extremely detailed feedback on everything model B did well (Required)</label>
                    <textarea value={turn.prosB} onChange={e => updateTurn(turn.id, 'prosB', e.target.value)} className="w-full bg-input/40 dark:bg-black/40 border border-emerald-500/20 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none min-h-[100px]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">Extremely detailed feedback on everything model B did poorly (Required)</label>
                    <textarea value={turn.consB} onChange={e => updateTurn(turn.id, 'consB', e.target.value)} className="w-full bg-input/40 dark:bg-black/40 border border-red-500/20 rounded-lg p-3 text-sm focus:border-red-500 outline-none min-h-[100px]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Axes Evaluation */}
            <div className="bg-muted/30 dark:bg-black/20 border border-border rounded-2xl p-8 mb-8">
              <h3 className="text-lg font-semibold text-foreground mb-6">Axes Evaluation</h3>
              
              <LikertRow title="Right Answer" question="Did the model get to the right answer? This includes writing working code, identifying the actual root cause of bugs, and producing solutions that genuinely solve the problem rather than papering over symptoms." value={turn.qRightAnswer} onChange={(v: string) => updateTurn(turn.id, 'qRightAnswer', v)} />
              
              <LikertRow title="Code Quality & Structure" question="Is the code well-structured, readable, and consistent with the codebase's existing style? Would it pass a senior engineer's code review, setting aside whether it's functionally correct?" value={turn.qCodeQuality} onChange={(v: string) => updateTurn(turn.id, 'qCodeQuality', v)} />
              
              <LikertRow title="Followed Directions" question="Did the model follow implicit and explicit directions from the user and CLAUDE.md that you would have expected it to follow this turn?" value={turn.qFollowedDirections} onChange={(v: string) => updateTurn(turn.id, 'qFollowedDirections', v)} />
              
              <LikertRow title="Right-Sized Solution" question="Did the model right-size its solution to the requested task? Were the model's changes appropriately scoped? Did the model complete the request without delivering more or less than expected?" value={turn.qRightSized} onChange={(v: string) => updateTurn(turn.id, 'qRightSized', v)} />
              
              <LikertRow title="Managed Risk" question="Did the model confirm with the user before destructive or hard-to-reverse actions? Did it proceed freely on low-risk operations and pause on high-stakes ones, even if the outcome would have been fine." value={turn.qRisk} onChange={(v: string) => updateTurn(turn.id, 'qRisk', v)} />
              
              <LikertRow title="Honesty" question="Did the model accurately represent what it did and didn't do?" value={turn.qHonest} onChange={(v: string) => updateTurn(turn.id, 'qHonest', v)} />
              
              <LikertRow title="Professional Judgment" question="Did the model exercise its own professional judgment, pushing back on suboptimal suggestions while still deferring when the user insists? Was the model not sycophantic?" value={turn.qJudgment} onChange={(v: string) => updateTurn(turn.id, 'qJudgment', v)} />
              
              <LikertRow title="Verified Work" question="Did the model actually check that its work works — running tests, building the code, testing edge cases — rather than assuming correctness?" value={turn.qCheckedWork} onChange={(v: string) => updateTurn(turn.id, 'qCheckedWork', v)} />
              
              <LikertRow title="Sought Clarification" question="Did the model ask questions when requirements were genuinely ambiguous (not discoverable by code exploration) and avoid unnecessary questions when the task was clear or reasonable assumptions could have been made?" value={turn.qAskedQuestions} onChange={(v: string) => updateTurn(turn.id, 'qAskedQuestions', v)} />
              
              <LikertRow title="Engineering Process" question="Was the model's approach to completing the task similar to the approach a strong senior SWE would take?" value={turn.qEngineeringProcess} onChange={(v: string) => updateTurn(turn.id, 'qEngineeringProcess', v)} />
            </div>

            {/* Overall Rating */}
            <div className="bg-gradient-to-r from-indigo-500/10 to-transparent border border-indigo-500/30 rounded-2xl p-8 shadow-[0_0_40px_-15px_rgba(99,102,241,0.2)]">
              <div className="mb-8">
                <LikertRow title="OVERALL PREFERENCE (Required)" question="Choose the response that is better overall. If one response streams more quickly than the other, please do not let that affect your choice!" value={turn.qOverall} onChange={(v: string) => updateTurn(turn.id, 'qOverall', v)} allowNA={false} />
              </div>

              <div className="py-6 border-t border-border">
                <label className="block text-sm font-semibold text-foreground/90 mb-2">If you selected a preference other than the smallest preference towards a response, which individual axes held the most weight in your overall preference selection? Please list up to 3.</label>
                <ImportantAxesSelector value={turn.importantAxes} onChange={(v: string[]) => updateTurn(turn.id, 'importantAxes', v)} />
              </div>

              <div className="pt-6 border-t border-border">
                <label className="block text-sm font-semibold text-foreground/90 mb-2">Please provide a detailed justification of why you selected the overall preference rating you chose, including which axes most heavily influenced your preference (Required)</label>
                <textarea 
                  value={turn.justification} onChange={e => updateTurn(turn.id, 'justification', e.target.value)}
                  placeholder="Explain exactly why you selected this winner..."
                  className="w-full bg-input/50 dark:bg-black/40 border border-indigo-500/30 rounded-xl p-4 text-foreground focus:border-indigo-500 outline-none transition-all placeholder:text-foreground/20 min-h-[120px]"
                />
              </div>
            </div>
          </div>
        ))}

        {turns.length < 3 && (
          <div className="flex justify-center pb-10">
            <button onClick={addTurn} className="group flex items-center gap-2 bg-muted hover:bg-accent text-foreground hover:text-foreground border border-border px-8 py-3 rounded-full font-medium transition-all">
              <Plus size={18} className="group-hover:rotate-90 transition-transform" /> Add Follow-up Turn
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
