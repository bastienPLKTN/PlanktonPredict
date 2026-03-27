import { useState, useMemo } from "react";

const C = {
  black: "#1C1C1C",
  mez: "#B0B266",
  green: "#1D7C59",
  lightMez: "#D8D8B6",
  blue: "#0A285E",
  white: "#FFFFFF",
  card: "rgba(255,255,255,0.06)",
  cardBorder: "rgba(216,216,182,0.12)",
};

function fmt(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}
function fmtDate(d) {
  return d.toLocaleString(undefined, { weekday:"short", month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" });
}

const inp = {
  width: "100%", boxSizing: "border-box",
  padding: "11px 14px", fontSize: 15, fontWeight: 500,
  border: `1px solid rgba(216,216,182,0.25)`,
  borderRadius: 12,
  background: "rgba(255,255,255,0.08)",
  color: "#FFFFFF",
  fontFamily: "Inter, sans-serif",
  outline: "none",
  colorScheme: "dark",
};

const lbl = {
  fontSize: 10, fontWeight: 600, letterSpacing: "0.1em",
  textTransform: "uppercase", color: "#B0B266",
  marginBottom: 7, display: "block", opacity: 0.8,
};

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom: 7 }}>
        <span style={lbl}>{label}</span>
        {hint && <span style={{ fontSize:11, color:"#B0B266", opacity:0.6 }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Card({ children, style = {} }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.cardBorder}`,
      borderRadius: 18,
      padding: "18px 16px",
      ...style,
    }}>{children}</div>
  );
}

function Divider() {
  return <div style={{ height:1, background:`rgba(216,216,182,0.1)`, margin:"20px 0" }} />;
}

function PlanktonIcon({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 88" fill="none">
      <path d="M50 2 C22 2, 2 22, 2 50 C2 72, 2 86, 50 86 C98 86, 98 72, 98 50 C98 22, 78 2, 50 2Z" fill={C.lightMez} />
      <circle cx="50" cy="54" r="28" fill={C.black} />
    </svg>
  );
}

export default function App() {
  const [frameMinutes, setFrameMinutes] = useState(2);
  const [frameSeconds, setFrameSeconds] = useState(36);
  const [startFrame, setStartFrame] = useState(0);
  const [endFrame, setEndFrame] = useState(240);
  const [machines, setMachines] = useState(1);
  const [hasDeadline, setHasDeadline] = useState(true);
  const [deadlineStr, setDeadlineStr] = useState(() => {
    const d = new Date(Date.now() + 24*3600*1000); d.setMinutes(0,0,0);
    return d.toISOString().slice(0,16);
  });
  const [startNow, setStartNow] = useState(true);
  const [startStr] = useState(() => new Date().toISOString().slice(0,16));

  const secPerFrame = useMemo(() => (parseInt(frameMinutes)||0)*60+(parseInt(frameSeconds)||0), [frameMinutes, frameSeconds]);
  const frameCount = Math.max(0, endFrame - startFrame + 1);
  const eff = Math.max(1, machines);
  const totalSecs = (secPerFrame * frameCount) / eff;
  const renderStart = startNow ? new Date() : new Date(startStr);
  const renderEnd = new Date(renderStart.getTime() + totalSecs * 1000);
  const deadline = hasDeadline ? new Date(deadlineStr) : null;
  const bufferSecs = deadline ? (deadline - renderEnd) / 1000 : null;
  const status = !deadline ? "none" : bufferSecs > 3600 ? "ok" : bufferSecs > 0 ? "warn" : "over";

  const statusMap = {
    ok:   { label:"On track", bg: C.green, text: C.white },
    warn: { label:"Tight window", bg: C.mez, text: C.black },
    over: { label:"Will miss deadline", bg:"#7A1C1C", text: C.white },
    none: { label:"No deadline set", bg:"rgba(176,178,102,0.15)", text: C.mez },
  };
  const sc = statusMap[status];

  return (
    <div style={{
      background: `linear-gradient(160deg, #1a1f2e 0%, ${C.black} 60%)`,
      minHeight: "100vh",
      fontFamily: "Inter, sans-serif",
      color: C.lightMez,
      display: "flex", flexDirection: "column",
      maxWidth: 420, margin: "0 auto",
    }}>

      {/* Header */}
      <div style={{ padding:"28px 24px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap: 10 }}>
          <PlanktonIcon size={36} />
          <span style={{
            fontSize: 20, fontWeight: 400, color: C.lightMez,
            letterSpacing: "0.01em", fontFamily: "Inter, sans-serif",
          }}>Plankton Predict</span>
        </div>
      </div>

      <div style={{ padding:"20px 24px 40px" }}>

        {/* Hero card */}
        <Card style={{
          background:`linear-gradient(135deg, rgba(10,40,94,0.7) 0%, rgba(29,124,89,0.4) 100%)`,
          marginBottom: 16, position:"relative", overflow:"hidden",
        }}>
          <div style={{ position:"absolute", right:-20, top:-20, width:120, height:120, borderRadius:"50%", border:`1px solid rgba(216,216,182,0.08)` }} />
          <div style={{ position:"absolute", right:15, top:15, width:70, height:70, borderRadius:"50%", border:`1px solid rgba(216,216,182,0.06)` }} />

          <div style={{ fontSize:10, color:C.lightMez, opacity:0.6, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:4 }}>Total render time</div>
          <div style={{ fontSize:48, fontWeight:600, color:C.white, lineHeight:1, letterSpacing:"-0.02em", marginBottom:12 }}>{fmt(totalSecs)}</div>

          <div style={{ display:"flex", gap:20 }}>
            <div>
              <div style={{ fontSize:10, color:C.lightMez, opacity:0.5, marginBottom:2 }}>Frames</div>
              <div style={{ fontSize:13, fontWeight:500, color:C.lightMez }}>{frameCount}</div>
            </div>
            <div>
              <div style={{ fontSize:10, color:C.lightMez, opacity:0.5, marginBottom:2 }}>Computers</div>
              <div style={{ fontSize:13, fontWeight:500, color:C.lightMez }}>{eff}</div>
            </div>
            <div>
              <div style={{ fontSize:10, color:C.lightMez, opacity:0.5, marginBottom:2 }}>Per frame</div>
              <div style={{ fontSize:13, fontWeight:500, color:C.lightMez }}>{fmt(secPerFrame)}</div>
            </div>
          </div>

          {deadline && (
            <div style={{ marginTop:14, paddingTop:14, borderTop:`1px solid rgba(216,216,182,0.15)`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:10, color:C.lightMez, opacity:0.5, marginBottom:2 }}>Completes</div>
                <div style={{ fontSize:12, fontWeight:500, color:C.white }}>{fmtDate(renderEnd)}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:10, color:C.lightMez, opacity:0.5, marginBottom:2 }}>{bufferSecs >= 0 ? "Buffer" : "Overrun"}</div>
                <div style={{ fontSize:13, fontWeight:600, color: bufferSecs >= 0 ? "#5ecfa0" : "#E24B4A" }}>{fmt(Math.abs(bufferSecs))}</div>
              </div>
            </div>
          )}
        </Card>

        {/* Status badge */}
        <div style={{ marginBottom: 16 }}>
          <span style={{
            display:"inline-block",
            background: sc.bg, color: sc.text,
            fontSize:10, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase",
            padding:"6px 14px", borderRadius:999,
          }}>{sc.label}</span>
          {status === "over" && (
            <div style={{ marginTop:8, fontSize:12, color:"#E24B4A", lineHeight:1.6 }}>
              Needs {Math.ceil(secPerFrame * frameCount / ((deadline - renderStart) / 1000))} computers to finish on time.
            </div>
          )}
          {status === "warn" && (
            <div style={{ marginTop:8, fontSize:12, color:C.mez, lineHeight:1.6 }}>
              Less than 1 hour of buffer — any re-renders could push past deadline.
            </div>
          )}
        </div>

        {/* Input card */}
        <Card>
          <div style={{ fontSize:13, fontWeight:600, color:C.white, marginBottom:18, letterSpacing:"0.02em" }}>Configure render</div>

          <Field label="Time per frame">
            <div style={{ display:"flex", gap:10 }}>
              <div style={{ position:"relative", flex:1 }}>
                <input type="number" min="0" value={frameMinutes} onChange={e => setFrameMinutes(e.target.value)} style={inp} />
                <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", fontSize:11, color:C.mez, opacity:0.7, pointerEvents:"none" }}>min</span>
              </div>
              <div style={{ position:"relative", flex:1 }}>
                <input type="number" min="0" max="59" value={frameSeconds} onChange={e => setFrameSeconds(e.target.value)} style={inp} />
                <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", fontSize:11, color:C.mez, opacity:0.7, pointerEvents:"none" }}>sec</span>
              </div>
            </div>
          </Field>

          <Divider />

          <Field label="Frame range" hint={`${frameCount} frames`}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div style={{ position:"relative" }}>
                <input type="number" value={startFrame} onChange={e => setStartFrame(Number(e.target.value))} style={inp} />
                <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", fontSize:10, color:C.mez, opacity:0.5, pointerEvents:"none" }}>start</span>
              </div>
              <div style={{ position:"relative" }}>
                <input type="number" value={endFrame} onChange={e => setEndFrame(Number(e.target.value))} style={inp} />
                <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", fontSize:10, color:C.mez, opacity:0.5, pointerEvents:"none" }}>end</span>
              </div>
            </div>
          </Field>

          <Divider />

          <Field label="Farm setup">
            <div style={{ position:"relative" }}>
              <input type="number" min="1" value={machines} onChange={e => setMachines(Number(e.target.value))} style={inp} />
              <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", fontSize:11, color:C.mez, opacity:0.7, pointerEvents:"none" }}>computers</span>
            </div>
          </Field>

          <Divider />

          <Field label="Deadline">
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom: hasDeadline ? 12 : 0 }}>
              <div onClick={() => setHasDeadline(!hasDeadline)} style={{
                width:44, height:24, borderRadius:999, cursor:"pointer",
                background: hasDeadline ? C.green : "rgba(255,255,255,0.1)",
                position:"relative", transition:"background 0.2s",
                border: hasDeadline ? `1px solid ${C.green}` : "1px solid rgba(255,255,255,0.15)",
              }}>
                <div style={{
                  position:"absolute", top:3,
                  left: hasDeadline ? 22 : 3,
                  width:16, height:16, borderRadius:"50%",
                  background:C.white, transition:"left 0.2s",
                }} />
              </div>
              <span style={{ fontSize:13, color: hasDeadline ? C.lightMez : "rgba(216,216,182,0.35)" }}>
                {hasDeadline ? "Set deadline" : "No deadline"}
              </span>
            </div>
            {hasDeadline && (
              <input type="datetime-local" value={deadlineStr} onChange={e => setDeadlineStr(e.target.value)}
                style={{ ...inp, colorScheme:"dark" }} />
            )}
          </Field>
        </Card>
      </div>
    </div>
  );
}