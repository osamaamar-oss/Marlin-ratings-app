"use client";
import React, { useState, useEffect } from 'react';
import { Plus, Save, AlertCircle, CheckCircle2, Eye, Moon, Sun } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import TurnEditor, { TurnData } from '@/components/TurnEditor';
import JSONPreviewModal from '@/components/JSONPreviewModal';

const createEmptyTurn = (): TurnData => ({
  id: uuidv4(), prompt: '', responseA: '', responseB: '',
  expectedAction: '', prosA: '', consA: '', prosB: '', consB: '',
  qRightAnswer: '', qCodeQuality: '', qFollowedDirections: '', qRightSized: '',
  qRisk: '', qHonest: '', qJudgment: '', qCheckedWork: '', qAskedQuestions: '',
  qEngineeringProcess: '', qOverall: '', importantAxes: [], justification: ''
});

export default function Home() {
  const [repoIdentifier, setRepoIdentifier] = useState('');
  const [user, setUser] = useState<{ login: string; avatar_url: string } | null>(null);
  const [turns, setTurns] = useState<TurnData[]>([createEmptyTurn()]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; msg: React.ReactNode }>({ type: null, msg: '' });
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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

    // Load turns from localStorage
    const savedTurns = localStorage.getItem('ai_rater_turns');
    if (savedTurns) {
      try {
        setTurns(JSON.parse(savedTurns));
      } catch (e) {
        console.error("Failed to parse saved turns", e);
      }
    }

    // Fetch auth session
    fetch('/api/auth/session')
      .then(r => r.json())
      .then(data => {
        if (data.user) setUser(data.user);
      });
  }, []);

  // Auto-save turns to localStorage
  useEffect(() => {
    localStorage.setItem('ai_rater_turns', JSON.stringify(turns));
  }, [turns]);

  const handleConfigChange = (repo: string) => {
    setRepoIdentifier(repo);
    localStorage.setItem('ai_repo_id', repo);
  };

  const addTurn = () => {
    if (turns.length < 3) setTurns([...turns, createEmptyTurn()]);
  };

  const removeTurn = (id: string) => {
    setTurns(turns.filter(t => t.id !== id));
  };

  const updateTurn = <K extends keyof TurnData>(id: string, field: K, value: TurnData[K]) => {
    setTurns(turns.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const handleSubmit = async () => {
    setStatus({type: null, msg: ''});
    if (!repoIdentifier) {
      setStatus({type: 'error', msg: 'Please provide the GitHub Repository.'});
      return;
    }
    if (!user) {
      setStatus({type: 'error', msg: 'Please Sign In with GitHub first.'});
      return;
    }

    // Validation
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      const missing = [];
      if (!t.prompt) missing.push('User Prompt');
      if (!t.expectedAction) missing.push('Expected Action');
      if (!t.responseA) missing.push('Response A');
      if (!t.responseB) missing.push('Response B');
      if (!t.prosA) missing.push('Pros A');
      if (!t.consA) missing.push('Cons A');
      if (!t.prosB) missing.push('Pros B');
      if (!t.consB) missing.push('Cons B');
      if (!t.qOverall) missing.push('Overall Preference');
      if (!t.justification) missing.push('Justification');

      if (missing.length > 0) {
        setStatus({
          type: 'error',
          msg: `Turn ${i + 1} is missing required fields: ${missing.join(', ')}`
        });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: uuidv4().substring(0, 8), repoIdentifier, turns })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus({
        type: 'success',
        msg: (
          <span className="flex items-center gap-2">
            Successfully created PR! <a href={data.url} target="_blank" rel="noreferrer" className="underline font-bold text-foreground hover:text-indigo-600 dark:hover:text-indigo-200">View it here</a>
          </span>
        )
      });
      const emptyTurn = [createEmptyTurn()];
      setTurns(emptyTurn);
      localStorage.setItem('ai_rater_turns', JSON.stringify(emptyTurn));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred';
      setStatus({type: 'error', msg: message});
    } finally {
      setIsSubmitting(false);
    }
  };

  if (theme === null) return <div className="min-h-screen bg-background" />;

  return (
    <main className="min-h-screen bg-background text-foreground/80 pb-24 font-sans selection:bg-indigo-500/30">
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
              <input
                type="text"
                placeholder="org/repo"
                value={repoIdentifier}
                onChange={e => handleConfigChange(e.target.value)}
                className="w-1/3 bg-input border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-foreground placeholder:text-foreground/20"
                title="GitHub Repository (e.g., your-company/data-repo)"
              />
              <button
                onClick={() => setIsPreviewOpen(true)}
                className="flex items-center gap-2 bg-muted hover:bg-accent text-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-border"
              >
                <Eye size={16} /> Preview
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap shadow-lg shadow-indigo-500/20"
              >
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
          <TurnEditor
            key={turn.id}
            turn={turn}
            index={index}
            totalTurns={turns.length}
            onRemove={removeTurn}
            onUpdate={updateTurn}
          />
        ))}

        {turns.length < 3 && (
          <div className="flex justify-center pb-10">
            <button
              onClick={addTurn}
              className="group flex items-center gap-2 bg-muted hover:bg-accent text-foreground/70 hover:text-foreground border border-border px-8 py-3 rounded-full font-medium transition-all"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" /> Add Follow-up Turn
            </button>
          </div>
        )}
      </div>

      <JSONPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        data={{ repoIdentifier, turns }}
      />
    </main>
  );
}
