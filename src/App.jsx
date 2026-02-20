import { useState, useEffect, useRef } from "react";

const COLORS = [
  "#FF6B35", "#F7C948", "#4ECDC4", "#A78BFA", "#F472B6",
  "#34D399", "#60A5FA", "#FB923C", "#E879F9", "#2DD4BF"
];

function formatTime(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}
function formatHours(s) { return (s / 3600).toFixed(2) + "h"; }
function getTodayStr() { return new Date().toISOString().split("T")[0]; }
function secToHM(s) {
  return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) };
}

const base = {
  background: "#1A1A1A", border: "1px solid #252525", borderRadius: "8px",
  padding: "9px 11px", color: "#F0EDE8", fontSize: "13px",
  fontFamily: "'DM Mono', monospace", outline: "none", width: "100%",
};

// ── Shared Entry Form (used for add & edit) ──────────────────────────────────
function EntryForm({ color, initHours = "", initMins = "", initNote = "", initDate, onSave, onCancel, saveLabel = "Save Entry" }) {
  const [hours, setHours] = useState(String(initHours));
  const [mins, setMins]   = useState(String(initMins));
  const [note, setNote]   = useState(initNote);
  const [date, setDate]   = useState(initDate || getTodayStr());
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);

  const submit = () => {
    const total = Math.round((parseFloat(hours)||0)*3600 + (parseFloat(mins)||0)*60);
    if (total <= 0) return;
    onSave({ duration: total, note: note.trim(), date });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <input ref={ref} type="number" min="0" value={hours} onChange={e => setHours(e.target.value)}
            onKeyDown={e => e.key === "Enter" && submit()} placeholder="0"
            style={{ ...base, textAlign: "center" }} />
          <div style={{ fontSize: "9px", color: "#333", textAlign: "center", marginTop: "3px", letterSpacing: "1px" }}>HRS</div>
        </div>
        <div style={{ color: "#252525", fontSize: "18px", paddingBottom: "14px" }}>:</div>
        <div style={{ flex: 1 }}>
          <input type="number" min="0" max="59" value={mins} onChange={e => setMins(e.target.value)}
            onKeyDown={e => e.key === "Enter" && submit()} placeholder="0"
            style={{ ...base, textAlign: "center" }} />
          <div style={{ fontSize: "9px", color: "#333", textAlign: "center", marginTop: "3px", letterSpacing: "1px" }}>MIN</div>
        </div>
        <div style={{ flex: 2 }}>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            style={{ ...base, colorScheme: "dark", textAlign: "left" }} />
          <div style={{ fontSize: "9px", color: "#333", textAlign: "center", marginTop: "3px", letterSpacing: "1px" }}>DATE</div>
        </div>
      </div>
      <input value={note} onChange={e => setNote(e.target.value)}
        onKeyDown={e => e.key === "Enter" && submit()}
        placeholder="Note (optional)..." style={{ ...base, textAlign: "left" }} />
      <div style={{ display: "flex", gap: "6px" }}>
        <button onClick={onCancel} style={{
          flex: 1, padding: "9px", borderRadius: "8px", background: "#161616",
          color: "#444", fontFamily: "'DM Mono', monospace", fontSize: "10px",
          letterSpacing: "2px", textTransform: "uppercase", cursor: "pointer", border: "none"
        }}>Cancel</button>
        <button onClick={submit} style={{
          flex: 2, padding: "9px", borderRadius: "8px", background: color,
          color: "#0A0A0A", fontFamily: "'DM Mono', monospace", fontSize: "10px",
          letterSpacing: "2px", textTransform: "uppercase", cursor: "pointer", border: "none", fontWeight: 600
        }}>{saveLabel}</button>
      </div>
    </div>
  );
}

// ── Edit Project Modal ────────────────────────────────────────────────────────
function EditProjectModal({ project, onSave, onDelete, onClose }) {
  const [name, setName]   = useState(project.name);
  const [color, setColor] = useState(project.color);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);

  const submit = () => { if (name.trim()) onSave({ name: name.trim(), color }); };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)"
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#111", border: `1px solid ${color}40`, borderRadius: "16px",
        padding: "28px 32px", width: "340px", boxShadow: `0 0 60px ${color}15`
      }}>
        <div style={{ fontSize: "10px", color: "#444", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "20px" }}>Edit Project</div>

        <div style={{ marginBottom: "18px" }}>
          <div style={{ fontSize: "9px", color: "#333", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "7px" }}>Name</div>
          <input ref={ref} value={name} onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && submit()}
            style={{ ...base, textAlign: "left" }} />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <div style={{ fontSize: "9px", color: "#333", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px" }}>Color</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{
                width: "26px", height: "26px", borderRadius: "50%", background: c, border: "none", cursor: "pointer",
                outline: color === c ? `2px solid ${c}` : "2px solid transparent",
                outlineOffset: "3px", transform: color === c ? "scale(1.2)" : "scale(1)", transition: "all 0.12s"
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => { if (confirm(`Delete "${project.name}" and all its entries?`)) onDelete(); }} style={{
            padding: "10px 12px", borderRadius: "9px", background: "#1A0E0E", color: "#C0392B",
            fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "1px",
            textTransform: "uppercase", cursor: "pointer", border: "1px solid #2A1515"
          }}>Delete</button>
          <button onClick={onClose} style={{
            flex: 1, padding: "10px", borderRadius: "9px", background: "#1A1A1A", color: "#444",
            fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "2px",
            textTransform: "uppercase", cursor: "pointer", border: "none"
          }}>Cancel</button>
          <button onClick={submit} style={{
            flex: 2, padding: "10px", borderRadius: "9px", background: color, color: "#0A0A0A",
            fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "2px",
            textTransform: "uppercase", cursor: "pointer", border: "none", fontWeight: 600
          }}>Save</button>
        </div>
      </div>
    </div>
  );
}

// ── Project Card ──────────────────────────────────────────────────────────────
function ProjectCard({ project, sessions, isTimerActive, elapsed, onStartTimer, onStopTimer,
  onAddSession, onEditSession, onDeleteSession, onEditProject }) {

  const [expanded, setExpanded]     = useState(false);
  const [addingLog, setAddingLog]   = useState(false);
  const [editingLog, setEditingLog] = useState(null); // session id

  const total = sessions.reduce((a, s) => a + s.duration, 0);
  const sorted = [...sessions].sort((a, b) => b.startTime - a.startTime);
  const p = project;

  return (
    <div style={{
      background: isTimerActive ? p.color + "0C" : "#111",
      border: `1px solid ${isTimerActive ? p.color + "50" : expanded ? "#252525" : "#1A1A1A"}`,
      borderRadius: "14px", overflow: "hidden", transition: "border-color 0.2s",
    }}>
      {/* ── Header row ── */}
      <div style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{
          width: "9px", height: "9px", borderRadius: "50%", background: p.color, flexShrink: 0,
          ...(isTimerActive ? { animation: "pulse 1.5s infinite" } : {})
        }} />

        {/* Name + total — clicking expands */}
        <div style={{ flex: 1, cursor: "pointer", userSelect: "none" }} onClick={() => { setExpanded(e => !e); setAddingLog(false); setEditingLog(null); }}>
          <div style={{ fontSize: "14px", fontWeight: 500, color: isTimerActive ? p.color : "#D8D5D0" }}>{p.name}</div>
          <div style={{ fontSize: "11px", color: "#2E2E2E", marginTop: "1px" }}>
            {total > 0 ? formatHours(total) + " logged" : "No hours yet"}
            {sessions.length > 0 && <span style={{ marginLeft: "8px", color: "#222" }}>· {sessions.length} entr{sessions.length === 1 ? "y" : "ies"}</span>}
          </div>
        </div>

        {/* Live timer display */}
        {isTimerActive && (
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", color: p.color, letterSpacing: "-0.5px", flexShrink: 0 }}>
            {formatTime(elapsed)}
          </div>
        )}

        {/* + Log */}
        <button onClick={() => { setAddingLog(l => !l); setExpanded(true); setEditingLog(null); }} style={{
          background: addingLog ? p.color + "20" : "#161616", color: addingLog ? p.color : "#555",
          border: `1px solid ${addingLog ? p.color + "40" : "#1E1E1E"}`,
          borderRadius: "7px", padding: "6px 12px", fontSize: "11px",
          letterSpacing: "1px", fontFamily: "inherit", textTransform: "uppercase", flexShrink: 0
        }}>+ Log</button>

        {/* Timer */}
        <button onClick={() => isTimerActive ? onStopTimer() : onStartTimer(p.id)} style={{
          background: isTimerActive ? p.color : "#1A1A1A",
          color: isTimerActive ? "#0A0A0A" : p.color,
          border: `1px solid ${isTimerActive ? p.color : "#222"}`,
          borderRadius: "7px", padding: "6px 12px", fontSize: "11px",
          letterSpacing: "1px", fontFamily: "inherit", textTransform: "uppercase",
          fontWeight: 500, flexShrink: 0, minWidth: "58px"
        }}>{isTimerActive ? "Stop" : "Timer"}</button>

        {/* Edit project */}
        <button onClick={() => onEditProject(p)} style={{
          background: "#161616", color: "#444", border: "1px solid #1E1E1E",
          borderRadius: "7px", padding: "6px 9px", fontSize: "13px", lineHeight: 1, flexShrink: 0
        }}>✎</button>

        {/* Expand chevron */}
        <div onClick={() => { setExpanded(e => !e); setAddingLog(false); setEditingLog(null); }}
          style={{ color: "#2A2A2A", fontSize: "12px", cursor: "pointer", flexShrink: 0, userSelect: "none",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▼</div>
      </div>

      {/* ── Expanded body ── */}
      {expanded && (
        <div style={{ borderTop: "1px solid #181818", padding: "14px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>

          {/* Add log form */}
          {addingLog && (
            <div style={{ background: "#0D0D0D", border: `1px solid ${p.color}25`, borderRadius: "10px", padding: "14px" }}>
              <div style={{ fontSize: "9px", color: p.color, letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px" }}>New Entry</div>
              <EntryForm
                color={p.color}
                onSave={data => { onAddSession(data); setAddingLog(false); }}
                onCancel={() => setAddingLog(false)}
                saveLabel="Add"
              />
            </div>
          )}

          {/* Log entries */}
          {sorted.length === 0 && !addingLog && (
            <div style={{ textAlign: "center", color: "#222", padding: "16px 0", fontSize: "11px", letterSpacing: "1px" }}>
              NO ENTRIES — HIT "+ LOG" TO ADD HOURS
            </div>
          )}

          {sorted.map(s => {
            const isEditing = editingLog === s.id;
            const { h, m } = secToHM(s.duration);
            return (
              <div key={s.id} style={{
                background: "#0D0D0D", border: `1px solid ${isEditing ? p.color + "30" : "#161616"}`,
                borderRadius: "10px", overflow: "hidden", transition: "border-color 0.15s"
              }}>
                {isEditing ? (
                  <div style={{ padding: "12px 14px" }}>
                    <div style={{ fontSize: "9px", color: p.color, letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px" }}>Edit Entry</div>
                    <EntryForm
                      color={p.color}
                      initHours={h} initMins={m} initNote={s.note} initDate={s.date}
                      onSave={data => { onEditSession(s.id, data); setEditingLog(null); }}
                      onCancel={() => setEditingLog(null)}
                      saveLabel="Update"
                    />
                    <button onClick={() => { if (confirm("Delete this entry?")) { onDeleteSession(s.id); setEditingLog(null); } }} style={{
                      marginTop: "8px", width: "100%", padding: "8px", borderRadius: "7px",
                      background: "#1A0E0E", color: "#C0392B", fontFamily: "'DM Mono', monospace",
                      fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase",
                      cursor: "pointer", border: "1px solid #2A1515"
                    }}>Delete Entry</button>
                  </div>
                ) : (
                  <div className="log-row" style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
                    onClick={() => setEditingLog(s.id)}>
                    <div style={{ flex: 1 }}>
                      {s.note && <div style={{ fontSize: "12px", color: "#888", marginBottom: "2px" }}>{s.note}</div>}
                      <div style={{ display: "flex", gap: "10px" }}>
                        <span style={{ fontSize: "10px", color: "#2A2A2A" }}>{s.date}</span>
                        <span style={{ fontSize: "10px", color: "#1E1E1E", letterSpacing: "1px", textTransform: "uppercase" }}>{s.type === "manual" ? "manual" : "timer"}</span>
                      </div>
                    </div>
                    <div style={{ fontSize: "13px", color: p.color, fontWeight: 500, flexShrink: 0 }}>{formatHours(s.duration)}</div>
                    <div className="edit-hint" style={{ fontSize: "11px", color: "#252525", flexShrink: 0, opacity: 0, transition: "opacity 0.15s" }}>✎</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [projects, setProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ht_projects")) || []; } catch { return []; }
  });
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ht_sessions")) || []; } catch { return []; }
  });
  const [activeTimer, setActiveTimer]   = useState(null);
  const [elapsed, setElapsed]           = useState(0);
  const [newName, setNewName]           = useState("");
  const [editingProject, setEditingProject] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => { localStorage.setItem("ht_projects", JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem("ht_sessions", JSON.stringify(sessions)); }, [sessions]);

  useEffect(() => {
    if (activeTimer) {
      intervalRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - activeTimer.startTime) / 1000)), 1000);
    } else {
      clearInterval(intervalRef.current);
      setElapsed(0);
    }
    return () => clearInterval(intervalRef.current);
  }, [activeTimer]);

  const addProject = () => {
    const name = newName.trim();
    if (!name) return;
    setProjects(p => [...p, { id: Date.now().toString(), name, color: COLORS[p.length % COLORS.length] }]);
    setNewName("");
  };

  const startTimer = (projectId) => {
    if (activeTimer) {
      // save existing timer session before switching
      const dur = Math.floor((Date.now() - activeTimer.startTime) / 1000);
      if (dur > 5) setSessions(s => [...s, { id: Date.now().toString(), projectId: activeTimer.projectId, startTime: activeTimer.startTime, duration: dur, note: "", date: getTodayStr(), type: "timer" }]);
    }
    setActiveTimer({ projectId, startTime: Date.now() });
  };

  const stopTimer = () => {
    if (!activeTimer) return;
    const dur = Math.floor((Date.now() - activeTimer.startTime) / 1000);
    if (dur > 5) setSessions(s => [...s, { id: Date.now().toString(), projectId: activeTimer.projectId, startTime: activeTimer.startTime, duration: dur, note: "", date: getTodayStr(), type: "timer" }]);
    setActiveTimer(null);
  };

  const addSession = (projectId, { duration, note, date }) => {
    setSessions(s => [...s, { id: Date.now().toString(), projectId, startTime: new Date(date + "T12:00:00").getTime(), duration, note, date, type: "manual" }]);
  };

  const editSession = (id, { duration, note, date }) => {
    setSessions(s => s.map(x => x.id === id ? { ...x, duration, note, date, startTime: new Date(date + "T12:00:00").getTime() } : x));
  };

  const deleteSession = (id) => setSessions(s => s.filter(x => x.id !== id));

  const saveProject = (id, updates) => {
    setProjects(p => p.map(x => x.id === id ? { ...x, ...updates } : x));
    setEditingProject(null);
  };

  const deleteProject = (id) => {
    if (activeTimer?.projectId === id) setActiveTimer(null);
    setProjects(p => p.filter(x => x.id !== id));
    setSessions(s => s.filter(x => x.projectId !== id));
    setEditingProject(null);
  };

  const grandTotal = sessions.reduce((a, s) => a + s.duration, 0);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", color: "#F0EDE8", fontFamily: "'DM Mono', 'Courier New', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Playfair+Display:wght@700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: #FF6B35; color: #0A0A0A; }
        input { outline: none; }
        button { cursor: pointer; border: none; background: none; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes slideIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        .new-item { animation: slideIn 0.18s ease; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.3); cursor: pointer; }
        .log-row:hover .edit-hint { opacity: 1 !important; }
        .log-row:hover { background: #111 !important; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #161616", padding: "22px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "21px", fontWeight: 900, letterSpacing: "-0.5px" }}>HOURS</div>
          <div style={{ fontSize: "9px", color: "#2E2E2E", letterSpacing: "3px", marginTop: "2px" }}>TIME TRACKER</div>
        </div>
        {grandTotal > 0 && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "9px", color: "#252525", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "2px" }}>Total</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: "#F0EDE8" }}>{formatHours(grandTotal)}</div>
          </div>
        )}
      </div>

      <div style={{ maxWidth: "100%", margin: "0 auto", padding: "28px 20px" }}>

        {/* Add project row */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
          <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && addProject()}
            placeholder="New project name..."
            style={{ flex: 1, background: "#111", border: "1px solid #1A1A1A", borderRadius: "10px", padding: "11px 15px", color: "#F0EDE8", fontSize: "13px", fontFamily: "inherit", outline: "none" }} />
          <button onClick={addProject} style={{ background: "#FF6B35", color: "#0A0A0A", borderRadius: "10px", padding: "11px 20px", fontSize: "19px", fontWeight: 700, lineHeight: 1 }}>+</button>
        </div>

        {projects.length === 0 && (
          <div style={{ textAlign: "center", color: "#1E1E1E", padding: "60px 0", fontSize: "11px", letterSpacing: "2px" }}>ADD YOUR FIRST PROJECT ABOVE</div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {projects.map(p => (
            <div key={p.id} className="new-item">
              <ProjectCard
                project={p}
                sessions={sessions.filter(s => s.projectId === p.id)}
                isTimerActive={activeTimer?.projectId === p.id}
                elapsed={activeTimer?.projectId === p.id ? elapsed : 0}
                onStartTimer={startTimer}
                onStopTimer={stopTimer}
                onAddSession={data => addSession(p.id, data)}
                onEditSession={editSession}
                onDeleteSession={deleteSession}
                onEditProject={setEditingProject}
              />
            </div>
          ))}
        </div>
      </div>

      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onSave={updates => saveProject(editingProject.id, updates)}
          onDelete={() => deleteProject(editingProject.id)}
          onClose={() => setEditingProject(null)}
        />
      )}
    </div>
  );
}
