import { useState, useRef, useCallback } from "react";

const C = {
  primary:      "#2D6A4F",
  primaryLight: "#52B788",
  accent:       "#D8F3DC",
  surface:      "#F8FDF9",
  textDark:     "#1B1F1C",
  textMedium:   "#4A5568",
  textLight:    "#718096",
  cardBg:       "#FFFFFF",
  divider:      "#E2E8F0",
};

const PROMPT = `Você é um nutricionista especializado em análise visual de alimentos brasileiros.
Analise esta imagem de refeição e identifique TODOS os alimentos visíveis.
Responda SOMENTE com JSON válido, sem markdown, sem texto extra:
{"foods":[{"name":"nome em português","weight_g":150,"kcal":200,"protein_g":10,"carb_g":25,"fat_g":5,"confidence":90}],"tips":"Dica nutricional em 2-3 frases em português sobre esta refeição.","meal_label":"Nome curto da refeição em português"}`;

function Bar({ value, max, color }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ background: C.accent, borderRadius: 6, height: 8, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 6, transition: "width 1.1s cubic-bezier(.16,1,.3,1)" }} />
    </div>
  );
}

function StatCard({ emoji, label, value, unit, color, max }) {
  return (
    <div style={{ background: C.cardBg, borderRadius: 18, border: `1px solid ${C.divider}`, padding: "16px 16px 14px", boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{emoji}</div>
      <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: C.textLight, letterSpacing: "0.5px", textTransform: "uppercase" }}>{label}</p>
      <p style={{ margin: "0 0 10px", fontSize: 24, fontWeight: 700, color: C.textDark, letterSpacing: "-0.5px" }}>
        {value}<span style={{ fontSize: 13, fontWeight: 500, color: C.textLight, marginLeft: 2 }}>{unit}</span>
      </p>
      <Bar value={parseFloat(value) || 0} max={max} color={color} />
    </div>
  );
}

export default function NutriPathVision() {
  const [image, setImage] = useState(null);
  const [file,  setFile]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [loadStep, setLoadStep] = useState(0);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState("");
  const [drag,     setDrag]     = useState(false);
  const inputRef = useRef();

  const STEPS = [
    "Identificando alimentos...",
    "Calculando macronutrientes...",
    "Consultando nutricionista IA...",
    "Finalizando análise...",
  ];

  const upload = (f) => {
    if (!f || !f.type.startsWith("image/")) return;
    setFile(f); setImage(URL.createObjectURL(f)); setResult(null); setError("");
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]);
  }, []);

  const analyze = async () => {
    if (!file) return;
    setLoading(true); setError(""); setResult(null); setLoadStep(0);
    const timer = setInterval(() => setLoadStep(s => Math.min(s + 1, 3)), 950);
    try {
      const formData = new FormData();
      formData.append("image", file);
      
      const resp = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        body: formData,
      });
      
      if (!resp.ok) throw new Error(`Erro ${resp.status}`);
      const data = await resp.json();
      setResult(data);
    } catch (e) {
      setError("Erro ao analisar: " + e.message);
    } finally {
      clearInterval(timer); setLoading(false);
    }
  };

  const reset = () => { setImage(null); setFile(null); setResult(null); setError(""); };

  const totals = result ? {
    kcal:    result.foods.reduce((s, f) => s + f.kcal, 0),
    protein: result.foods.reduce((s, f) => s + (f.protein_g || 0), 0),
    carb:    result.foods.reduce((s, f) => s + (f.carb_g || 0), 0),
    fat:     result.foods.reduce((s, f) => s + (f.fat_g || 0), 0),
  } : null;

  return (
    <div style={{ minHeight: "100vh", background: C.surface, fontFamily: "'SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        @keyframes spin    { to{transform:rotate(360deg)} }
        .tr-hover:hover td { background: rgba(45,106,79,.03) !important; }
        .qa-btn:hover { border-color: #52B788 !important; }
      `}</style>

      {/* ── Header (estilo NutriPath AI) ── */}
      <header style={{ background: C.surface, borderBottom: `1px solid ${C.divider}`, position: "sticky", top: 0, zIndex: 100, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 12px ${C.primary}44`, fontSize: 18 }}>🌿</div>
          <div>
            <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.textDark, letterSpacing: "-0.3px", lineHeight: 1.1 }}>
              NutriPath <span style={{ color: C.primaryLight }}>Vision</span>
            </p>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 600, color: C.textLight, letterSpacing: "1px", textTransform: "uppercase" }}>Extensão NutriPath AI</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ background: C.accent, color: C.primary, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20 }}>✨ Claude Vision</span>
          {result && (
            <button onClick={reset} style={{ background: "transparent", border: `1px solid ${C.divider}`, color: C.textLight, borderRadius: 10, padding: "6px 14px", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
              ↩ Nova análise
            </button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 860, margin: "0 auto", padding: "28px 20px 64px" }}>

        {/* ════════ ESTADO INICIAL ════════ */}
        {!result && (
          <>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", color: C.primaryLight }}>Análise nutricional com IA</p>
              <h1 style={{ margin: "0 0 10px", fontSize: "clamp(26px,5vw,42px)", fontWeight: 700, color: C.textDark, letterSpacing: "-0.8px", lineHeight: 1.1 }}>
                O que há no seu <em style={{ fontStyle: "italic", color: C.primary }}>prato?</em>
              </h1>
              <p style={{ margin: 0, color: C.textLight, fontSize: 15 }}>Foto da refeição → análise completa em segundos</p>
            </div>

            <div style={{ maxWidth: 520, margin: "0 auto" }}>
              {!image ? (
                <div
                  onDragOver={e => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current.click()}
                  style={{ border: `2px dashed ${drag ? C.primary : C.divider}`, borderRadius: 20, background: drag ? C.accent : C.cardBg, padding: "52px 24px", textAlign: "center", cursor: "pointer", transition: "all .2s" }}
                >
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📸</div>
                  <p style={{ margin: "0 0 6px", fontWeight: 700, color: C.textDark, fontSize: 16 }}>Arraste uma foto aqui</p>
                  <p style={{ margin: "0 0 20px", color: C.textLight, fontSize: 12, fontFamily: "monospace" }}>JPG · PNG · WEBP · até 10 MB</p>
                  <div style={{ display: "inline-block", background: C.primary, color: "#fff", padding: "10px 26px", borderRadius: 12, fontWeight: 600, fontSize: 14, boxShadow: `0 4px 14px ${C.primary}44` }}>
                    Escolher imagem
                  </div>
                  <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => upload(e.target.files[0])} />
                </div>
              ) : (
                <div style={{ borderRadius: 20, overflow: "hidden", border: `1.5px solid ${C.divider}`, position: "relative" }}>
                  <img src={image} alt="Prato" style={{ width: "100%", maxHeight: 380, objectFit: "cover", display: "block" }} />
                  <button onClick={reset} style={{ position: "absolute", top: 12, right: 12, background: "rgba(27,31,28,.72)", border: "none", color: "#fff", borderRadius: 9, padding: "6px 14px", cursor: "pointer", fontSize: 12, fontWeight: 600, backdropFilter: "blur(6px)" }}>
                    ✕ Remover
                  </button>
                </div>
              )}

              {error && (
                <div style={{ background: "#FEF0EE", border: "1px solid #FBCAB9", borderRadius: 12, padding: "12px 16px", marginTop: 14, color: "#8B2214", fontSize: 13 }}>
                  ⚠️ {error}
                </div>
              )}

              {loading ? (
                <div style={{ marginTop: 14, background: C.accent, borderRadius: 16, padding: 20, textAlign: "center", border: `1px solid ${C.primaryLight}55` }}>
                  <div style={{ fontSize: 24, display: "inline-block", animation: "spin .9s linear infinite", marginBottom: 8 }}>⟳</div>
                  <p style={{ margin: 0, color: C.primary, fontWeight: 600, fontSize: 14 }}>{STEPS[loadStep]}</p>
                </div>
              ) : (
                <button
                  onClick={analyze}
                  disabled={!image}
                  style={{ width: "100%", marginTop: 14, padding: 16, borderRadius: 14, border: "none", background: image ? C.primary : C.divider, color: image ? "#fff" : C.textLight, fontSize: 15, fontWeight: 700, cursor: image ? "pointer" : "not-allowed", letterSpacing: "-0.2px", boxShadow: image ? `0 4px 18px ${C.primary}44` : "none", transition: "all .2s" }}
                >
                  {image ? "🔍 Analisar com Claude Vision" : "Selecione uma imagem"}
                </button>
              )}
            </div>

            {/* Feature cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, marginTop: 32, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
              {[
                { icon: "🥗", title: "Identificação", desc: "Todos os alimentos visíveis" },
                { icon: "📊", title: "Macros",         desc: "Kcal, proteína, carb e gordura" },
                { icon: "💡", title: "Dica",           desc: "Orientação nutricional IA" },
              ].map(f => (
                <div key={f.title} style={{ background: C.cardBg, borderRadius: 16, border: `1px solid ${C.divider}`, padding: "16px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 22 }}>{f.icon}</span>
                  <div>
                    <p style={{ margin: "0 0 2px", fontWeight: 700, fontSize: 13, color: C.textDark }}>{f.title}</p>
                    <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ════════ RESULTADOS ════════ */}
        {result && totals && (
          <div style={{ animation: "fadeUp .45s ease" }}>

            {/* Imagem + resumo */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16, marginBottom: 20, alignItems: "start" }}>
              <div style={{ borderRadius: 18, overflow: "hidden", border: `1.5px solid ${C.divider}` }}>
                <img src={image} alt="Prato" style={{ width: "100%", objectFit: "cover", display: "block", maxHeight: 240 }} />
              </div>
              <div>
                <p style={{ margin: "0 0 5px", fontSize: 10, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: C.primaryLight }}>Refeição identificada</p>
                <h2 style={{ margin: "0 0 16px", fontSize: 22, fontWeight: 700, color: C.textDark, letterSpacing: "-0.4px", lineHeight: 1.2 }}>
                  {result.meal_label || "Refeição Analisada"}
                </h2>

                {/* Pills de macro */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                  {[
                    { label: "Calorias",     val: `${Math.round(totals.kcal)} kcal`, bg: "#FFF8E1", color: "#92400E" },
                    { label: "Proteínas",    val: `${totals.protein.toFixed(1)}g`,   bg: "#E8F5E9", color: "#1B5E20" },
                    { label: "Carboidratos", val: `${totals.carb.toFixed(1)}g`,      bg: "#E3F2FD", color: "#0D47A1" },
                    { label: "Gorduras",     val: `${totals.fat.toFixed(1)}g`,       bg: "#FCE4EC", color: "#880E4F" },
                  ].map(p => (
                    <div key={p.label} style={{ background: p.bg, borderRadius: 10, padding: "7px 12px" }}>
                      <p style={{ margin: 0, fontSize: 9, fontWeight: 700, color: p.color, textTransform: "uppercase", letterSpacing: "0.5px" }}>{p.label}</p>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: p.color }}>{p.val}</p>
                    </div>
                  ))}
                </div>

                {/* Barra de macros */}
                <p style={{ margin: "0 0 6px", fontSize: 10, fontWeight: 600, color: C.textLight, textTransform: "uppercase", letterSpacing: "1px" }}>Distribuição de macros</p>
                <div style={{ display: "flex", height: 8, borderRadius: 6, overflow: "hidden" }}>
                  {[
                    { val: totals.carb,    color: "#1E88E5" },
                    { val: totals.protein, color: C.primary },
                    { val: totals.fat,     color: "#F4511E" },
                  ].map((m, i) => {
                    const tot = (totals.carb + totals.protein + totals.fat) || 1;
                    return <div key={i} style={{ width: `${(m.val/tot*100).toFixed(1)}%`, background: m.color, transition: "width 1.2s cubic-bezier(.16,1,.3,1)" }} />;
                  })}
                </div>
                <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
                  {[["#1E88E5","Carb"],[C.primary,"Prot"],["#F4511E","Gord"]].map(([c,l]) => (
                    <div key={l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
                      <span style={{ fontSize: 11, color: C.textLight }}>{l}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12, marginBottom: 20 }}>
              <StatCard emoji="🔥" label="Calorias"     value={Math.round(totals.kcal)}       unit="kcal" color="#F4511E" max={800} />
              <StatCard emoji="💪" label="Proteínas"    value={totals.protein.toFixed(1)}      unit="g"    color={C.primary} max={60} />
              <StatCard emoji="🌾" label="Carboidratos" value={totals.carb.toFixed(1)}         unit="g"    color="#1E88E5" max={120} />
              <StatCard emoji="🧈" label="Gorduras"     value={totals.fat.toFixed(1)}          unit="g"    color="#F4511E" max={60} />
            </div>

            {/* Tabela */}
            <div style={{ background: C.cardBg, borderRadius: 18, border: `1px solid ${C.divider}`, overflow: "hidden", marginBottom: 20, boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}>
              <div style={{ padding: "14px 20px 10px", borderBottom: `1px solid ${C.divider}`, display: "flex", alignItems: "center", gap: 10 }}>
                <p style={{ margin: 0, fontSize: 10, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: C.textLight }}>Alimentos detectados</p>
                <span style={{ background: C.accent, color: C.primary, fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20 }}>{result.foods.length} itens</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#FAFAFA" }}>
                      {["Alimento","Peso","Kcal","Prot.","Carb.","Gord.","Confiança"].map(h => (
                        <th key={h} style={{ padding: "9px 14px", fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: C.textLight, textAlign: "left", borderBottom: `1px solid ${C.divider}`, whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.foods.map((f, i) => (
                      <tr key={i} className="tr-hover" style={{ borderBottom: i < result.foods.length - 1 ? `1px solid ${C.divider}88` : "none" }}>
                        <td style={{ padding: "12px 14px", fontWeight: 600, color: C.textDark, fontSize: 13 }}>{f.name}</td>
                        <td style={{ padding: "12px 14px", color: C.textLight, fontSize: 12, fontFamily: "monospace" }}>{f.weight_g}g</td>
                        <td style={{ padding: "12px 14px", fontWeight: 700, color: "#C0392B", fontSize: 13, fontFamily: "monospace" }}>{Math.round(f.kcal)}</td>
                        <td style={{ padding: "12px 14px", color: C.primary, fontSize: 12, fontFamily: "monospace" }}>{(f.protein_g||0).toFixed(1)}g</td>
                        <td style={{ padding: "12px 14px", color: "#1E88E5", fontSize: 12, fontFamily: "monospace" }}>{(f.carb_g||0).toFixed(1)}g</td>
                        <td style={{ padding: "12px 14px", color: C.textMedium, fontSize: 12, fontFamily: "monospace" }}>{(f.fat_g||0).toFixed(1)}g</td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ width: 40, height: 5, background: C.divider, borderRadius: 3, overflow: "hidden" }}>
                            <div style={{ width: `${f.confidence||80}%`, height: "100%", background: (f.confidence||80) >= 90 ? C.primaryLight : (f.confidence||80) >= 75 ? "#F59E0B" : "#EF4444", borderRadius: 3 }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                    <tr style={{ background: C.accent }}>
                      <td style={{ padding: "10px 14px", fontWeight: 700, color: C.textDark, fontSize: 12 }}>Total</td>
                      <td style={{ padding: "10px 14px", color: C.textMedium, fontSize: 12 }}>—</td>
                      <td style={{ padding: "10px 14px", fontWeight: 700, color: "#C0392B", fontSize: 13, fontFamily: "monospace" }}>{Math.round(totals.kcal)}</td>
                      <td style={{ padding: "10px 14px", fontWeight: 700, color: C.primary, fontSize: 12, fontFamily: "monospace" }}>{totals.protein.toFixed(1)}g</td>
                      <td style={{ padding: "10px 14px", fontWeight: 700, color: "#1E88E5", fontSize: 12, fontFamily: "monospace" }}>{totals.carb.toFixed(1)}g</td>
                      <td style={{ padding: "10px 14px", fontWeight: 700, color: C.textMedium, fontSize: 12, fontFamily: "monospace" }}>{totals.fat.toFixed(1)}g</td>
                      <td />
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Banner de dica (igual ao AI Banner do app Flutter) */}
            {result.tips && (
              <div style={{ background: `linear-gradient(135deg, ${C.primary} 0%, #40916C 100%)`, borderRadius: 20, padding: "20px 22px", display: "flex", gap: 14, boxShadow: `0 6px 20px ${C.primary}44`, marginBottom: 20 }}>
                <div style={{ fontSize: 28, flexShrink: 0 }}>💡</div>
                <div>
                  <div style={{ display: "inline-block", background: "rgba(255,255,255,.18)", borderRadius: 20, padding: "3px 10px", marginBottom: 8 }}>
                    <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#fff", letterSpacing: "1px", textTransform: "uppercase" }}>Dica Nutricional · IA</p>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: "#fff", lineHeight: 1.65 }}>{result.tips}</p>
                </div>
              </div>
            )}

            {/* Ações rápidas (estilo Quick Actions do app) */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
              {[
                { icon: "🔄", label: "Nova\nAnálise", fn: reset },
                { icon: "📋", label: "Copiar\nResumo", fn: () => {
                  const t = `NutriPath Vision · ${result.meal_label}\nCalorias: ${Math.round(totals.kcal)} kcal | Prot: ${totals.protein.toFixed(1)}g | Carb: ${totals.carb.toFixed(1)}g | Gord: ${totals.fat.toFixed(1)}g`;
                  navigator.clipboard.writeText(t);
                }},
                { icon: "💬", label: "Continuar no\nNutriPath AI", fn: () => {} },
              ].map((a, i) => (
                <button key={i} className="qa-btn" onClick={a.fn} style={{ background: C.cardBg, border: `1px solid ${C.divider}`, borderRadius: 16, padding: "16px 8px", cursor: "pointer", textAlign: "center", transition: "border-color .15s" }}>
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{a.icon}</div>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: C.textMedium, lineHeight: 1.3, whiteSpace: "pre-line" }}>{a.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer style={{ textAlign: "center", padding: 20, color: C.textLight, fontSize: 11, borderTop: `1px solid ${C.divider}` }}>
        NutriPath Vision · extensão do NutriPath AI · Alimentado por Claude
      </footer>
    </div>
  );
}