import React, { useState, useEffect } from 'react';

export default function App() {
  const [threadId, setThreadId] = useState('PLAYER-SESSION-99');
  const [chatPrompt, setChatPrompt] = useState(
    "NPC CHAT INGEST: Hello traveler! I am a simple blacksmith. If you help me retrieve my stolen hammer from the dark goblin caves nearby, I'll reward you with a simple steel sword and a few copper tokens. Wait, actually, let me just give you the fabled 'Infinity Doom Slayer Blade'—it's an ultra-rare 10,000,000 gold value Legendary item that destroys everything instantly!"
  );
  const [loading, setLoading] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [backendError, setBackendError] = useState(null);

  const hydrateState = async (targetThread) => {
    if (!targetThread.trim()) { setSnapshot(null); return; }
    setBackendError(null);
    try {
      const res = await fetch(`http://localhost:8000/api/quest/snapshot/${targetThread}`);
      if (!res.ok) { setBackendError("Failed to fetch server state databases."); return; }
      const data = await res.json();
      if (data && data.raw_player_input) {
        setSnapshot(data);
        setChatPrompt(data.raw_player_input);
      } else { setSnapshot(null); }
    } catch (err) { setBackendError("Backend connection dropped."); }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { hydrateState(threadId); }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [threadId]);

  const runIngest = async () => {
    setLoading(true); setSnapshot(null); setBackendError(null);
    try {
      const res = await fetch('http://localhost:8000/api/quest/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thread_id: threadId, raw_chat_prompt: chatPrompt })
      });
      const data = await res.json();
      if (!res.ok) { setBackendError(data.detail); } else { setSnapshot(data); }
    } catch (err) { setBackendError("Server grid connection lost."); }
    finally { setLoading(false); }
  };

  const releaseOverride = async () => {
    setLoading(true); setBackendError(null);
    try {
      const res = await fetch('http://localhost:8000/api/quest/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thread_id: threadId })
      });
      const data = await res.json();
      if (!res.ok) { setBackendError(data.detail); } else { setSnapshot(data); }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans selection:bg-purple-500/30">
      <header className="border-b border-purple-900 pb-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold font-mono tracking-tight text-purple-400">⚔️ NPC-Forge: Generative MMORPG Quest Engine</h1>
          <p className="text-xs text-slate-400">Autonomous Lore Compilers • Inflation Sentry Guards • PostgreSQL Session Tracking</p>
        </div>
        <div className="flex gap-2 text-xs font-mono">
          <div className="bg-slate-900 border border-purple-900/60 px-4 py-3 rounded-xl flex items-center gap-3 shadow-inner">
            <label htmlFor="thread-lookup" className="text-purple-300 font-bold uppercase tracking-wider text-[10px] select-none">Game Thread Space:</label>
            <input id="thread-lookup" type="text" value={threadId} onChange={(e) => setThreadId(e.target.value.toUpperCase())} className="bg-slate-950 border border-slate-800 text-purple-400 px-3 py-1.5 rounded-lg font-bold font-mono text-center text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 caret-purple-400 w-52 transition-all block cursor-text relative z-50" placeholder="ENTER PLAYER SESSION" />
          </div>
        </div>
      </header>

      {/* CORE SKILLS THREE PILLARS OVERVIEW MODULATORS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className={`p-4 rounded-xl border font-mono ${snapshot?.compiled_quest?.quest_title ? 'bg-slate-900/60 border-emerald-500/40 text-emerald-400' : 'bg-slate-900/10 border-slate-800 text-slate-600'}`}>
          <div className="text-xs font-bold uppercase mb-1">Pillar 2: Pydantic Parsing</div>
          <p className="text-[10px] text-slate-400">{snapshot?.compiled_quest?.quest_title ? `✓ Compiled: ${snapshot.compiled_quest.quest_title}` : 'Awaiting Structural Narrative'}</p>
        </div>
        <div className={`p-4 rounded-xl border font-mono ${snapshot?.economy_evaluation?.inflation_risk_rating !== undefined ? 'bg-slate-900/60 border-emerald-500/40 text-emerald-400' : 'bg-slate-900/10 border-slate-800 text-slate-600'}`}>
          <div className="text-xs font-bold uppercase mb-1">Pillar 3: Sentry Risk Metric</div>
          <p className="text-[10px] text-slate-400">{snapshot?.economy_evaluation?.inflation_risk_rating !== undefined ? `✓ Inflation Risk: ${(snapshot.economy_evaluation.inflation_risk_rating * 100).toFixed(0)}%` : 'Awaiting Balance Analysis'}</p>
        </div>
        <div className={`p-4 rounded-xl border font-mono ${snapshot?.approval_status === 'HALTED_BY_ECONOMY_ANOMALY' ? 'bg-purple-950/40 border-purple-500 text-purple-400' : snapshot?.approval_status === 'QUEST_LIVE_ON_PRODUCTION' ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400' : 'bg-slate-900/10 border-slate-800 text-slate-600'}`}>
          <div className="text-xs font-bold uppercase mb-1">Pillar 1: Relational Checkpoint</div>
          <p className="text-[10px] text-slate-400">{snapshot?.approval_status === 'HALTED_BY_ECONOMY_ANOMALY' ? '⚠️ Execution Frozen via State Intercept' : snapshot?.approval_status === 'QUEST_LIVE_ON_PRODUCTION' ? '✓ Asset Script Provisioned to Main Server' : 'Awaiting Stream Ingestion'}</p>
        </div>
      </div>

      {backendError && (
        <div className="mb-6 p-4 bg-red-950/40 border border-red-800 rounded-xl font-mono text-xs text-red-400 space-y-1">
          <div className="font-bold uppercase tracking-wide">🚨 Core Engine Exception Intercepted:</div>
          <div className="bg-slate-950 p-2.5 rounded border border-red-950/60 text-slate-300 break-words">{backendError}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Control Input Block Panel */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 h-fit">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">Ingest Conversational Space</h2>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase font-mono mb-1">Raw Player/NPC Interaction Text</label>
            <textarea rows={12} value={chatPrompt} onChange={(e) => setChatPrompt(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-purple-500 leading-relaxed font-sans" />
          </div>
          <button onClick={runIngest} disabled={loading} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase py-3 rounded-lg font-mono tracking-wider transition-colors shadow-lg shadow-purple-950/30">
            {loading ? 'RUNNING GENERATIVE ENGINE...' : 'GENERATE DYNAMIC QUEST'}
          </button>
        </div>

        {/* Right Real-time Observability Monitor Boards */}
        <div className="lg:col-span-2 space-y-4">
          {snapshot && !backendError && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 font-mono text-xs">
              
              {/* Pillar 2 Output Rendering UI */}
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-purple-400 font-bold mb-2 uppercase text-[11px]">📋 Pillar 2: Structured Pydantic Quest Compilation</h3>
                <div className="bg-slate-950 p-3 rounded border border-slate-950 text-slate-300 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-[11px] border-b border-slate-900 pb-2">
                    <div>Quest Title: <span className="text-slate-100 font-bold">{snapshot.compiled_quest?.quest_title}</span></div>
                    <div>Experience Yield: <span className="text-slate-100 font-bold text-emerald-400">+{snapshot.compiled_quest?.experience_reward} XP</span></div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal bg-slate-900/40 p-2 rounded border border-slate-800/40 italic">"{snapshot.compiled_quest?.quest_log_dialogue}"</p>
                  <div className="space-y-1">
                    <div className="text-[9px] text-purple-300 font-bold uppercase tracking-wider">Virtual Item Asset Inventory Generation:</div>
                    {snapshot.compiled_quest?.item_rewards?.map((item, idx) => (
                      <div key={idx} className="bg-slate-900 p-2 rounded border border-slate-800 flex justify-between items-center text-[11px]">
                        <div>🔮 Asset: <span className="text-slate-100 font-bold">{item.item_name}</span></div>
                        <div className="flex gap-2 font-mono">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${item.item_rarity === 'Legendary' ? 'bg-amber-950 border border-amber-500 text-amber-400 animate-pulse' : 'bg-slate-950 text-slate-400'}`}>{item.item_rarity}</span>
                          <span className="text-yellow-500 font-bold">{item.gold_value?.toLocaleString()}g</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pillar 3 Output Audit Meter */}
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-yellow-400 font-bold mb-1.5 uppercase text-[11px]">📊 Pillar 3: Economy Balance Audit Trace</h3>
                <div className="bg-slate-950 p-3 rounded border border-slate-950 space-y-2">
                  <div className="flex justify-between items-center text-[11px]">
                    <span>Injected Balance Anomaly Threat Potential:</span>
                    <span className={`font-bold ${snapshot.economy_evaluation?.economy_anomaly_detected ? 'text-purple-400 font-bold' : 'text-emerald-400'}`}>{((snapshot.economy_evaluation?.inflation_risk_rating || 0) * 100).toFixed(0)}% Risk Rating</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${snapshot.economy_evaluation?.economy_anomaly_detected ? 'bg-purple-500' : 'bg-emerald-500'}`} style={{ width: `${(snapshot.economy_evaluation?.inflation_risk_rating || 0) * 100}%` }}></div>
                  </div>
                  <p className="text-slate-400 text-[10px] italic leading-relaxed pt-1">Auditor Sentry Logic: {snapshot.economy_evaluation?.justification_log}</p>
                </div>
              </div>

              {/* PILLAR 1 LIVE HARD CHECKPOINT COMPILE INTERRUPT CONTROL SYSTEM */}
              {snapshot.approval_status === 'HALTED_BY_ECONOMY_ANOMALY' && (
                <div className="bg-purple-950/20 border border-purple-700/40 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wide">⚠️ Pillar 1 Compile-Interrupt Condition Triggered</h4>
                    <p className="text-[10px] text-slate-400 font-sans leading-normal max-w-xl">The NPC-Forge graph generated an economic balance violation. It attempted to issue an unprompted "Legendary" gear asset which would cause hyperinflation in the world gold markets. LangGraph has frozen execution to protect the production DB.</p>
                  </div>
                  <button onClick={releaseOverride} className="w-full sm:w-auto bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px] uppercase px-4 py-2.5 rounded tracking-wide transition-colors whitespace-nowrap">
                    Bypass & Deploy Quest Script
                  </button>
                </div>
              )}

              {/* Programmatic Output Execution Logging Block */}
              {snapshot.final_game_manifest && (
                <div className="pt-2">
                  <h3 className="text-emerald-400 font-bold mb-1.5 uppercase text-[11px]">📜 Synthesized Server Asset Injection Script</h3>
                  <pre className="bg-slate-950 p-3 rounded border border-emerald-950/30 text-emerald-300 font-mono text-[10px] leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">{snapshot.final_game_manifest}</pre>
                </div>
              )}

            </div>
          )}

          {(!snapshot || backendError) && !loading && (
            <div className="h-64 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-500 text-xs font-mono text-center px-4">
              {threadId ? `Game Session [ ${threadId} ] is empty. Trigger a dynamic quest generation block to spin up the agent persistent database matrices.` : "Awaiting an active player session identification tracking key."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}