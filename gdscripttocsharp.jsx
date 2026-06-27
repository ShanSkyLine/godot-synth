import { useState, useCallback } from "react";

const EXAMPLE_GDSCRIPT = `extends CharacterBody2D

const SPEED = 200.0
const JUMP_VELOCITY = -400.0

func _physics_process(delta):
    if not is_on_floor():
        velocity.y += get_gravity().y * delta

    if Input.is_action_just_pressed("ui_accept") and is_on_floor():
        velocity.y = JUMP_VELOCITY

    var direction = Input.get_axis("ui_left", "ui_right")
    velocity.x = direction * SPEED

    move_and_slide()`;

const SYSTEM_PROMPT = `You are an expert Godot 4 developer. Your ONLY job is to translate GDScript code to C# (Godot 4 GodotSharp).

Rules:
- Output ONLY the translated C# code, nothing else
- No explanations, no markdown fences, no comments about what you did
- Use Godot 4 C# conventions: PascalCase methods, partial classes, correct types
- Preserve all logic exactly
- Add "using Godot;" at the top
- If input is not GDScript, output: // Error: Please provide valid GDScript code`;

// ── Palette ──────────────────────────────────────────────────────────────────
const FONT    = "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace";
const BG      = "#1a1a1a";
const SURFACE = "#242424";
const SURF2   = "#2e2e2e";
const BORDER  = "#3a3a3a";
const ACCENT  = "#8a8a8a";
const ACCENT2 = "#b0b0b0";
const TEXT    = "#d8d8d8";
const MUTED   = "#666666";
const GREEN   = "#9ab89a";

const MODELS = [
  {
    id: "qwen2.5-coder:7b",
    label: "Qwen2.5-Coder 7B",
    ram: "~5 GB",
    note: "⭐ Рекомендуется",
    hf: "https://huggingface.co/bartowski/Qwen2.5-Coder-7B-Instruct-GGUF",
  },
  {
    id: "deepseek-coder-v2:lite",
    label: "DeepSeek-Coder V2 Lite",
    ram: "~9 GB",
    note: "Сильный в коде",
    hf: "https://huggingface.co/bartowski/DeepSeek-Coder-V2-Lite-Instruct-GGUF",
  },
  {
    id: "gemma3:12b",
    label: "Gemma 3 12B",
    ram: "~8 GB",
    note: "Google, мощный",
    hf: "https://huggingface.co/unsloth/gemma-3-12b-it-GGUF",
  },
  {
    id: "gemma3:4b",
    label: "Gemma 3 4B",
    ram: "~3 GB",
    note: "Лёгкий вариант",
    hf: "https://huggingface.co/unsloth/gemma-3-12b-it-GGUF",
  },
  {
    id: "custom",
    label: "Своя модель…",
    ram: "",
    note: "",
    hf: null,
  },
];

export default function App() {
  const [input, setInput]       = useState(EXAMPLE_GDSCRIPT);
  const [output, setOutput]     = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [copied, setCopied]     = useState(false);
  const [view, setView]         = useState("input");
  const [modelId, setModelId]   = useState(MODELS[0].id);
  const [customModel, setCustomModel] = useState("");
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [showSettings, setShowSettings] = useState(false);

  const activeModel = modelId === "custom" ? customModel.trim() || "llama3" : modelId;

  const translate = useCallback(async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setOutput("");
    setView("output");

    try {
      const response = await fetch(`${ollamaUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: activeModel,
          stream: false,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user",   content: input },
          ],
        }),
      });

      if (!response.ok) {
        const txt = await response.text();
        throw new Error(txt || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const text = data?.message?.content || "";
      // strip accidental markdown fences
      setOutput(text.replace(/^```[\w]*\n?/gm, "").replace(/```$/gm, "").trim());
    } catch (e) {
      if (e.message.includes("Failed to fetch") || e.message.includes("NetworkError")) {
        setError(`❌ Ollama не запущен или недоступен по адресу ${ollamaUrl}\n\nЗапусти: ollama serve`);
      } else {
        setError(e.message || "Translation failed");
      }
    } finally {
      setLoading(false);
    }
  }, [input, activeModel, ollamaUrl]);

  const copyOutput = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setInput("");
    setOutput("");
    setError("");
    setView("input");
  };

  const selectedMeta = MODELS.find(m => m.id === modelId);

  return (
    <div style={S.root}>
      {/* ── Header ── */}
      <header style={S.header}>
        <div style={S.logoRow}>
          <span style={S.logoHex}>⬡</span>
          <span style={S.logoTitle}>GODOT SYNTH</span>
        </div>
        <p style={S.subtitle}>GDScript → C# · Powered by Ollama · No API key needed</p>
      </header>

      {/* ── Model selector ── */}
      <div style={S.modelBar}>
        <div style={S.modelLeft}>
          <span style={S.modelLabel}>Модель:</span>
          <select
            value={modelId}
            onChange={e => setModelId(e.target.value)}
            style={S.select}
          >
            {MODELS.map(m => (
              <option key={m.id} value={m.id}>
                {m.label}{m.ram ? ` — ${m.ram}` : ""}
              </option>
            ))}
          </select>
          {modelId === "custom" && (
            <input
              style={S.customInput}
              placeholder="название модели в ollama"
              value={customModel}
              onChange={e => setCustomModel(e.target.value)}
            />
          )}
          {selectedMeta?.note && (
            <span style={S.modelNote}>{selectedMeta.note}</span>
          )}
          {selectedMeta?.hf && (
            <a href={selectedMeta.hf} target="_blank" rel="noreferrer" style={S.hfLink}>
              HF ↗
            </a>
          )}
        </div>
        <button onClick={() => setShowSettings(v => !v)} style={S.settingsBtn}>
          {showSettings ? "✕" : "⚙"}
        </button>
      </div>

      {/* ── Settings panel ── */}
      {showSettings && (
        <div style={S.settingsPanel}>
          <label style={S.settingsLabel}>Ollama URL</label>
          <input
            style={S.urlInput}
            value={ollamaUrl}
            onChange={e => setOllamaUrl(e.target.value)}
            placeholder="http://localhost:11434"
          />
          <p style={S.settingsTip}>
            По умолчанию Ollama работает на <code>localhost:11434</code>.
            Если запускаешь в Docker или на удалённой машине — смени адрес.
          </p>
        </div>
      )}

      {/* ── Mobile tabs ── */}
      <div style={S.tabs}>
        <button
          onClick={() => setView("input")}
          style={{ ...S.tab, ...(view === "input" ? S.tabActive : {}) }}
        >GDScript</button>
        <button
          onClick={() => setView("output")}
          style={{ ...S.tab, ...(view === "output" ? S.tabActiveCs : {}) }}
        >C# Output</button>
      </div>

      {/* ── Editor ── */}
      <div style={S.editorWrap}>
        {/* INPUT */}
        <div style={{ ...S.panel, ...(view === "output" ? S.hideMobile : {}) }}>
          <div style={S.panelHeader}>
            <span style={S.badgeGd}>GDScript</span>
            <button onClick={clearAll} style={S.ghostBtn}>Clear</button>
          </div>
          <textarea
            style={S.textarea}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Paste GDScript here…"
            spellCheck={false}
          />
          <div style={S.panelFooter}>
            <span style={S.lineCount}>{input.split("\n").length} lines</span>
            <button
              onClick={translate}
              disabled={loading || !input.trim()}
              style={{ ...S.mobileBtn, ...(loading || !input.trim() ? S.btnOff : {}) }}
            >
              {loading ? "…" : "Translate →"}
            </button>
          </div>
        </div>

        {/* Desktop center */}
        <div style={S.centerCol}>
          <button
            onClick={translate}
            disabled={loading || !input.trim()}
            style={{ ...S.roundBtn, ...(loading || !input.trim() ? S.btnOff : {}) }}
          >
            {loading ? <span style={S.spin}>⟳</span> : "→"}
          </button>
          {loading && <span style={S.loadingLabel}>…</span>}
        </div>

        {/* OUTPUT */}
        <div style={{ ...S.panel, ...(view === "input" ? S.hideMobile : {}) }}>
          <div style={S.panelHeader}>
            <span style={S.badgeCs}>C# / Godot 4</span>
            <button
              onClick={copyOutput}
              disabled={!output}
              style={{ ...S.ghostBtn, ...(!output ? S.ghostOff : {}) }}
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </div>
          {error ? (
            <pre style={S.errorBox}>{error}</pre>
          ) : (
            <textarea
              style={{ ...S.textarea, color: GREEN }}
              value={output}
              readOnly
              placeholder="C# output will appear here…"
              spellCheck={false}
            />
          )}
          <div style={S.panelFooter}>
            <span style={S.lineCount}>{output ? output.split("\n").length + " lines" : ""}</span>
          </div>
        </div>
      </div>

      <p style={S.hint}>Supports nodes · signals · @export · autoloads · 100% offline</p>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const S = {
  root: {
    minHeight: "100vh", background: BG, color: TEXT, fontFamily: FONT,
    display: "flex", flexDirection: "column", alignItems: "center",
    padding: "24px 12px 40px", boxSizing: "border-box",
  },
  header: { textAlign: "center", marginBottom: "16px" },
  logoRow: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "10px", marginBottom: "6px",
  },
  logoHex: { fontSize: "22px", color: ACCENT },
  logoTitle: {
    fontSize: "22px", fontWeight: 800, letterSpacing: "0.18em",
    color: TEXT, textTransform: "uppercase",
  },
  subtitle: { margin: 0, color: MUTED, fontSize: "11px", letterSpacing: "0.05em" },

  // Model bar
  modelBar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    width: "100%", maxWidth: "1120px",
    background: SURF2, border: `1px solid ${BORDER}`, borderRadius: "8px",
    padding: "8px 12px", marginBottom: "8px", boxSizing: "border-box",
    flexWrap: "wrap", gap: "8px",
  },
  modelLeft: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" },
  modelLabel: { fontSize: "10px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em" },
  select: {
    background: SURFACE, border: `1px solid ${BORDER}`, color: TEXT,
    fontFamily: FONT, fontSize: "12px", borderRadius: "5px",
    padding: "3px 8px", cursor: "pointer", outline: "none",
  },
  customInput: {
    background: SURFACE, border: `1px solid ${BORDER}`, color: TEXT,
    fontFamily: FONT, fontSize: "12px", borderRadius: "5px",
    padding: "3px 8px", outline: "none", width: "180px",
  },
  modelNote: { fontSize: "10px", color: MUTED },
  hfLink: {
    fontSize: "10px", color: ACCENT2, textDecoration: "none",
    border: `1px solid ${BORDER}`, borderRadius: "4px", padding: "2px 6px",
  },
  settingsBtn: {
    background: "none", border: `1px solid ${BORDER}`, color: MUTED,
    fontFamily: FONT, fontSize: "14px", borderRadius: "5px",
    padding: "3px 10px", cursor: "pointer",
  },

  // Settings panel
  settingsPanel: {
    width: "100%", maxWidth: "1120px",
    background: SURF2, border: `1px solid ${BORDER}`, borderRadius: "8px",
    padding: "12px 14px", marginBottom: "8px", boxSizing: "border-box",
  },
  settingsLabel: { fontSize: "10px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em" },
  urlInput: {
    display: "block", width: "100%", marginTop: "6px",
    background: SURFACE, border: `1px solid ${BORDER}`, color: TEXT,
    fontFamily: FONT, fontSize: "12px", borderRadius: "5px",
    padding: "5px 10px", outline: "none", boxSizing: "border-box",
  },
  settingsTip: { margin: "8px 0 0", fontSize: "11px", color: MUTED, lineHeight: "1.5" },

  // Mobile tabs
  tabs: {
    display: "flex", width: "100%", maxWidth: "600px",
    marginBottom: "12px", border: `1px solid ${BORDER}`,
    borderRadius: "8px", overflow: "hidden",
  },
  tab: {
    flex: 1, padding: "9px 0", background: SURF2, border: "none",
    color: MUTED, fontFamily: FONT, fontSize: "11px", fontWeight: 700,
    letterSpacing: "0.08em", cursor: "pointer", textTransform: "uppercase",
  },
  tabActive:   { background: SURFACE, color: ACCENT,  borderBottom: `2px solid ${ACCENT}` },
  tabActiveCs: { background: SURFACE, color: ACCENT2, borderBottom: `2px solid ${ACCENT2}` },

  // Editor
  editorWrap: {
    display: "flex", gap: "10px", width: "100%",
    maxWidth: "1120px", alignItems: "stretch",
  },
  panel: {
    flex: 1, display: "flex", flexDirection: "column",
    background: SURFACE, border: `1px solid ${BORDER}`,
    borderRadius: "10px", overflow: "hidden", minWidth: 0,
  },
  hideMobile: { display: "none" },
  panelHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "9px 14px", borderBottom: `1px solid ${BORDER}`, background: SURF2,
  },
  badgeGd: { fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: ACCENT, textTransform: "uppercase" },
  badgeCs: { fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: ACCENT2, textTransform: "uppercase" },
  ghostBtn: {
    background: "none", border: `1px solid ${BORDER}`, color: MUTED,
    borderRadius: "5px", padding: "3px 10px", fontSize: "10px",
    cursor: "pointer", fontFamily: FONT,
  },
  ghostOff: { opacity: 0.3, cursor: "default" },
  textarea: {
    flex: 1, background: "transparent", border: "none", outline: "none",
    color: TEXT, fontFamily: FONT, fontSize: "13px", lineHeight: "1.7",
    padding: "14px 16px", resize: "none", minHeight: "360px", tabSize: 4,
  },
  panelFooter: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "6px 14px 10px", borderTop: `1px solid ${BORDER}`,
  },
  lineCount: { fontSize: "10px", color: MUTED },

  centerCol: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", gap: "6px", flexShrink: 0, width: "52px",
  },
  roundBtn: {
    width: "42px", height: "42px", borderRadius: "50%",
    background: SURF2, border: `1px solid ${BORDER}`,
    color: TEXT, fontSize: "18px", cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  mobileBtn: {
    background: SURF2, border: `1px solid ${BORDER}`, color: TEXT,
    borderRadius: "6px", padding: "5px 14px", fontSize: "11px",
    fontWeight: 700, cursor: "pointer", fontFamily: FONT, letterSpacing: "0.05em",
  },
  btnOff: { opacity: 0.35, cursor: "default" },
  loadingLabel: { fontSize: "9px", color: MUTED },
  spin: { display: "inline-block", animation: "spin 1s linear infinite" },

  errorBox: {
    flex: 1, padding: "16px", color: "#b87070", fontSize: "12px",
    lineHeight: "1.7", margin: 0, whiteSpace: "pre-wrap",
  },
  hint: { marginTop: "18px", color: MUTED, fontSize: "10px", letterSpacing: "0.04em" },
};
