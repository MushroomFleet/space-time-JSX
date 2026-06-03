import React, { useState, useEffect, useRef } from "react";

/**
 * Two ways of measuring separation.
 * LEFT  (Euclidean): rotate your axes.  x and y trade off, but x² + y² = S² is fixed → a CIRCLE.
 * RIGHT (Minkowski): boost your velocity. x and t trade off, but t² − x² = S² is fixed → a HYPERBOLA.
 * One slider drives both: rotation on the left, rapidity (boost) on the right.
 */

// ---- physics → svg mapping -------------------------------------------------
const VB_W = 500;
const VB_H = 380;
const ORIGIN = { x: 250, y: 348 };
const K = 42; // px per unit

const toSvg = (px, py) => ({ x: ORIGIN.x + K * px, y: ORIGIN.y - K * py });

const polyline = (pts) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

// build a circular arc (Euclidean locus of fixed distance S)
function circleArc(S, degMax = 80) {
  const pts = [];
  for (let d = -degMax; d <= degMax; d += 2) {
    const th = (d * Math.PI) / 180;
    pts.push(toSvg(S * Math.sin(th), S * Math.cos(th)));
  }
  return polyline(pts);
}

// build a hyperbola (Minkowski locus of fixed interval S): t = sqrt(S² + x²)
function hyperbola(S, phiMax = 1.45) {
  const pts = [];
  for (let f = -phiMax; f <= phiMax; f += 0.04) {
    pts.push(toSvg(S * Math.sinh(f), S * Math.cosh(f)));
  }
  return polyline(pts);
}

const PHI_MAX = 1.1;
const THETA_MAX = 60; // degrees

export default function SpacetimeInvariance() {
  const [u, setU] = useState(0.38); // master perspective, -1..1
  const [S, setS] = useState(3); // the invariant magnitude
  const [playing, setPlaying] = useState(false);
  const raf = useRef(null);
  const t0 = useRef(null);

  useEffect(() => {
    if (!playing) {
      if (raf.current) cancelAnimationFrame(raf.current);
      t0.current = null;
      return;
    }
    const tick = (ts) => {
      if (t0.current == null) t0.current = ts;
      const el = (ts - t0.current) / 1000;
      setU(Math.sin(el * 0.9));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [playing]);

  // derived values --------------------------------------------------------
  const theta = (u * THETA_MAX * Math.PI) / 180;
  const phi = u * PHI_MAX;

  const euc = { x: S * Math.sin(theta), y: S * Math.cos(theta) };
  const mink = { x: S * Math.sinh(phi), t: S * Math.cosh(phi) };

  const S2 = (S * S).toFixed(2);

  const fmt = (n) => n.toFixed(2);

  // svg points ------------------------------------------------------------
  const eP = toSvg(euc.x, euc.y);
  const eA = toSvg(0, euc.y); // top of vertical leg
  const O = toSvg(0, 0);

  const mP = toSvg(mink.x, mink.t);
  const mA = toSvg(0, mink.t);

  const lightEnd = 8.2; // length of light lines in units
  const lL = toSvg(-lightEnd, lightEnd);
  const lR = toSvg(lightEnd, lightEnd);

  return (
    <div style={styles.root}>
      <style>{css}</style>

      <div style={styles.grain} />

      <header style={styles.header}>
        <div style={styles.kicker}>SPECIAL&nbsp;RELATIVITY · GEOMETRY OF SEPARATION</div>
        <h1 style={styles.h1}>
          Two ways to measure <span style={styles.em}>distance</span>
        </h1>
        <p style={styles.sub}>
          Drag the perspective. The green and gold legs keep changing — yet the invariant
          (the curve you sit on) never moves. The only difference between the two worlds is a{" "}
          <span style={{ color: "var(--light)" }}>single minus sign</span>.
        </p>
      </header>

      <div style={styles.grid}>
        {/* ---------------- EUCLIDEAN ---------------- */}
        <Panel
          tag="ORDINARY SPACE"
          subtitle="Rotate your axes"
          equation={
            <>
              S<sup>2</sup> = <i style={{ color: "var(--gold)" }}>y</i>
              <sup>2</sup> <span style={{ color: "var(--text-dim)" }}>+</span>{" "}
              <i style={{ color: "var(--green)" }}>x</i>
              <sup>2</sup>
            </>
          }
        >
          <svg viewBox={`0 0 ${VB_W} ${VB_H}`} style={styles.svg}>
            <defs>
              <radialGradient id="glowL" cx="50%" cy="92%" r="80%">
                <stop offset="0%" stopColor="#1a0b1e" />
                <stop offset="100%" stopColor="#05060a" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width={VB_W} height={VB_H} fill="url(#glowL)" />

            {/* faint nested loci */}
            {[1.5, 3, 4.5].map((r, i) => (
              <polyline
                key={i}
                points={circleArc(r)}
                fill="none"
                stroke="var(--curve)"
                strokeOpacity={r === S ? 0 : 0.16}
                strokeWidth="1.2"
              />
            ))}

            {/* axes */}
            <line x1={O.x} y1={O.y} x2={O.x} y2={40} stroke="#2a3550" strokeWidth="1" />
            <line x1={20} y1={O.y} x2={VB_W - 20} y2={O.y} stroke="#2a3550" strokeWidth="1" />

            {/* the active circle = invariant locus */}
            <polyline
              points={circleArc(S)}
              fill="none"
              stroke="var(--curve)"
              strokeWidth="2.6"
              className="locus"
            />

            {/* legs */}
            <line x1={O.x} y1={O.y} x2={eA.x} y2={eA.y} stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" />
            <line x1={eA.x} y1={eA.y} x2={eP.x} y2={eP.y} stroke="var(--green)" strokeWidth="3.5" strokeLinecap="round" />
            {/* hypotenuse = S (truly equals S here) */}
            <line x1={O.x} y1={O.y} x2={eP.x} y2={eP.y} stroke="#cdd6ea" strokeWidth="1.6" strokeDasharray="2 4" />

            {/* labels */}
            <Tick x={(O.x + eA.x) / 2 - 14} y={(O.y + eA.y) / 2} color="var(--gold)" t="y" />
            <Tick x={(eA.x + eP.x) / 2} y={eA.y - 10} color="var(--green)" t="x" />

            {/* origin + point */}
            <circle cx={O.x} cy={O.y} r="5" fill="#cdd6ea" />
            <circle cx={eP.x} cy={eP.y} r="7.5" fill="var(--curve)" className="pt" />
          </svg>

          <Readout
            parts={[
              { label: "y", val: fmt(euc.y), color: "var(--gold)" },
              { label: "x", val: fmt(euc.x), color: "var(--green)" },
            ]}
            lhs={`${fmt(euc.y)}² + ${fmt(euc.x)}²`}
            rhs={S2}
            sign="+"
          />
          <p style={styles.note}>
            Tilt your viewpoint and the split between <b style={{ color: "var(--green)" }}>sideways</b> and{" "}
            <b style={{ color: "var(--gold)" }}>forward</b> changes — but the straight-line distance{" "}
            <b>S</b> is fixed. Every point on the circle is the same distance away.
          </p>
        </Panel>

        {/* ---------------- MINKOWSKI ---------------- */}
        <Panel
          tag="SPACETIME"
          subtitle="Boost your velocity"
          equation={
            <>
              S<sup>2</sup> = <i style={{ color: "var(--gold)" }}>t</i>
              <sup>2</sup> <span style={{ color: "var(--light)" }}>−</span>{" "}
              <i style={{ color: "var(--green)" }}>x</i>
              <sup>2</sup>
            </>
          }
        >
          <svg viewBox={`0 0 ${VB_W} ${VB_H}`} style={styles.svg}>
            <defs>
              <radialGradient id="glowR" cx="50%" cy="92%" r="80%">
                <stop offset="0%" stopColor="#1a0b1e" />
                <stop offset="100%" stopColor="#05060a" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width={VB_W} height={VB_H} fill="url(#glowR)" />

            {/* faint nested hyperbolae */}
            {[1.5, 3, 4.5].map((r, i) => (
              <polyline
                key={i}
                points={hyperbola(r)}
                fill="none"
                stroke="var(--curve)"
                strokeOpacity={r === S ? 0 : 0.16}
                strokeWidth="1.2"
              />
            ))}

            {/* axes */}
            <line x1={O.x} y1={O.y} x2={O.x} y2={40} stroke="#2a3550" strokeWidth="1" />
            <line x1={20} y1={O.y} x2={VB_W - 20} y2={O.y} stroke="#2a3550" strokeWidth="1" />

            {/* light cone (asymptotes, x = ±t) */}
            <line x1={O.x} y1={O.y} x2={lL.x} y2={lL.y} stroke="var(--light)" strokeWidth="2.4" className="light" />
            <line x1={O.x} y1={O.y} x2={lR.x} y2={lR.y} stroke="var(--light)" strokeWidth="2.4" className="light" />
            <text x={lL.x + 18} y={lL.y + 4} fill="var(--light)" style={svgText(13)}>Light</text>
            <text x={lR.x - 52} y={lR.y + 4} fill="var(--light)" style={svgText(13)}>Light</text>

            {/* the active hyperbola = invariant locus */}
            <polyline
              points={hyperbola(S)}
              fill="none"
              stroke="var(--curve)"
              strokeWidth="2.6"
              className="locus"
            />

            {/* legs */}
            <line x1={O.x} y1={O.y} x2={mA.x} y2={mA.y} stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" />
            <line x1={mA.x} y1={mA.y} x2={mP.x} y2={mP.y} stroke="var(--green)" strokeWidth="3.5" strokeLinecap="round" />
            <line x1={O.x} y1={O.y} x2={mP.x} y2={mP.y} stroke="#cdd6ea" strokeWidth="1.6" strokeDasharray="2 4" strokeOpacity="0.6" />

            <Tick x={(O.x + mA.x) / 2 - 14} y={(O.y + mA.y) / 2} color="var(--gold)" t="t" />
            <Tick x={(mA.x + mP.x) / 2} y={mA.y - 10} color="var(--green)" t="x" />

            <circle cx={O.x} cy={O.y} r="5" fill="#cdd6ea" />
            <circle cx={mP.x} cy={mP.y} r="7.5" fill="var(--curve)" className="pt" />
          </svg>

          <Readout
            parts={[
              { label: "t", val: fmt(mink.t), color: "var(--gold)" },
              { label: "x", val: fmt(mink.x), color: "var(--green)" },
            ]}
            lhs={`${fmt(mink.t)}² − ${fmt(mink.x)}²`}
            rhs={S2}
            sign="−"
          />
          <p style={styles.note}>
            Change speed and observers disagree on <b style={{ color: "var(--gold)" }}>time</b> and{" "}
            <b style={{ color: "var(--green)" }}>distance</b> — that's time dilation & length contraction.
            But the interval <b>S</b> is fixed, and <b style={{ color: "var(--light)" }}>light</b> rides the
            45° line where t² − x² = 0.
          </p>
        </Panel>
      </div>

      {/* ---------------- CONTROLS ---------------- */}
      <div style={styles.controls}>
        <div style={styles.ctrlRow}>
          <button style={styles.play} onClick={() => setPlaying((p) => !p)}>
            {playing ? "❚❚  Pause" : "▶  Auto-sweep"}
          </button>
          <div style={styles.sliderWrap}>
            <label style={styles.label}>
              Change of perspective
              <span style={styles.labelHint}>← rotation · boost →</span>
            </label>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.005}
              value={u}
              onChange={(e) => {
                setPlaying(false);
                setU(parseFloat(e.target.value));
              }}
              style={styles.range}
            />
          </div>
        </div>

        <div style={styles.sliderWrap}>
          <label style={styles.label}>
            Invariant magnitude&nbsp; S = {S.toFixed(2)}
            <span style={styles.labelHint}>same S² = {S2} in both worlds</span>
          </label>
          <input
            type="range"
            min={2}
            max={4.5}
            step={0.05}
            value={S}
            onChange={(e) => setS(parseFloat(e.target.value))}
            style={styles.range}
          />
        </div>
      </div>

      <footer style={styles.footer}>
        A <span style={{ color: "var(--gold)" }}>rotation</span> mixes space into space and traces a{" "}
        <span style={{ color: "var(--curve)" }}>circle</span>. A{" "}
        <span style={{ color: "var(--gold)" }}>boost</span> mixes space into time and traces a{" "}
        <span style={{ color: "var(--curve)" }}>hyperbola</span>. Flip the sign, and the whole of
        relativity follows.
      </footer>
    </div>
  );
}

// ---- small components ------------------------------------------------------
function Panel({ tag, subtitle, equation, children }) {
  return (
    <section style={styles.panel}>
      <div style={styles.panelHead}>
        <div>
          <div style={styles.panelTag}>{tag}</div>
          <div style={styles.panelSub}>{subtitle}</div>
        </div>
        <div style={styles.eq}>{equation}</div>
      </div>
      {children}
    </section>
  );
}

function Tick({ x, y, color, t }) {
  return (
    <text x={x} y={y} fill={color} style={svgText(16, true)} textAnchor="middle">
      {t}
    </text>
  );
}

function Readout({ parts, lhs, rhs, sign }) {
  return (
    <div style={styles.readout}>
      <div style={styles.chips}>
        {parts.map((p) => (
          <span key={p.label} style={{ ...styles.chip, borderColor: p.color }}>
            <i style={{ color: p.color }}>{p.label}</i> = {p.val}
          </span>
        ))}
      </div>
      <div style={styles.eqLive}>
        <span style={styles.eqLhs}>{lhs}</span>
        <span style={styles.eqEq}>=</span>
        <span style={styles.eqRhs}>{rhs}</span>
        <span style={styles.eqConst}>constant</span>
      </div>
    </div>
  );
}

// ---- style helpers ---------------------------------------------------------
const svgText = (size, italic) => ({
  font: `${italic ? "italic " : ""}500 ${size}px "Newsreader", Georgia, serif`,
});

const styles = {
  root: {
    "--bg": "#05060a",
    "--curve": "#ff2e88",
    "--light": "#ffd23f",
    "--green": "#46e89a",
    "--gold": "#ffb13d",
    "--text": "#e8ecf4",
    "--text-dim": "#8a93ad",
    position: "relative",
    minHeight: "100%",
    background:
      "radial-gradient(1200px 600px at 50% -10%, #140a1c 0%, #05060a 60%)",
    color: "var(--text)",
    fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
    padding: "32px clamp(16px, 4vw, 48px) 44px",
    overflow: "hidden",
  },
  grain: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    opacity: 0.05,
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
    mixBlendMode: "overlay",
  },
  header: { maxWidth: 760, margin: "0 auto 26px", textAlign: "center", position: "relative" },
  kicker: {
    fontSize: 11,
    letterSpacing: "0.28em",
    color: "var(--curve)",
    marginBottom: 14,
  },
  h1: {
    font: '400 clamp(30px, 5vw, 46px)/1.05 "Newsreader", Georgia, serif',
    margin: 0,
    letterSpacing: "-0.01em",
  },
  em: { fontStyle: "italic", color: "var(--light)" },
  sub: {
    fontSize: 13.5,
    lineHeight: 1.65,
    color: "var(--text-dim)",
    maxWidth: 600,
    margin: "14px auto 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 20,
    maxWidth: 1080,
    margin: "0 auto",
    position: "relative",
  },
  panel: {
    background: "linear-gradient(180deg, rgba(255,255,255,0.035), rgba(255,255,255,0.01))",
    border: "1px solid rgba(255,46,136,0.18)",
    borderRadius: 18,
    padding: 18,
    boxShadow: "0 24px 60px -30px rgba(255,46,136,0.4)",
    backdropFilter: "blur(2px)",
  },
  panelHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  panelTag: { fontSize: 11, letterSpacing: "0.22em", color: "var(--text)" },
  panelSub: { fontSize: 12, color: "var(--text-dim)", marginTop: 3 },
  eq: { font: 'italic 400 26px "Newsreader", Georgia, serif', whiteSpace: "nowrap" },
  svg: { width: "100%", height: "auto", display: "block", borderRadius: 12 },
  readout: { marginTop: 6 },
  chips: { display: "flex", gap: 10, justifyContent: "center", marginBottom: 10 },
  chip: {
    fontSize: 13,
    padding: "5px 12px",
    borderRadius: 999,
    border: "1px solid",
    background: "rgba(0,0,0,0.3)",
    fontFamily: '"Newsreader", serif',
  },
  eqLive: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    fontFamily: '"Newsreader", serif',
    fontSize: 19,
  },
  eqLhs: { color: "var(--text)" },
  eqEq: { color: "var(--text-dim)" },
  eqRhs: { color: "var(--curve)", fontWeight: 600, fontSize: 22 },
  eqConst: {
    fontFamily: '"IBM Plex Mono", monospace',
    fontSize: 10,
    letterSpacing: "0.15em",
    color: "var(--text-dim)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 6,
    padding: "2px 6px",
    marginLeft: 2,
  },
  note: {
    fontSize: 12,
    lineHeight: 1.6,
    color: "var(--text-dim)",
    margin: "12px 4px 2px",
  },
  controls: {
    maxWidth: 760,
    margin: "26px auto 0",
    display: "flex",
    flexDirection: "column",
    gap: 18,
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: "20px 22px",
  },
  ctrlRow: { display: "flex", gap: 18, alignItems: "flex-end", flexWrap: "wrap" },
  play: {
    background: "var(--curve)",
    color: "#0a0410",
    border: "none",
    borderRadius: 10,
    padding: "11px 16px",
    fontFamily: '"IBM Plex Mono", monospace',
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
    whiteSpace: "nowrap",
    boxShadow: "0 8px 24px -8px rgba(255,46,136,0.7)",
  },
  sliderWrap: { flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 8 },
  label: {
    fontSize: 11.5,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "var(--text)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 12,
  },
  labelHint: { fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.06em", textTransform: "none" },
  range: { width: "100%", accentColor: "#ff2e88", cursor: "pointer" },
  footer: {
    maxWidth: 700,
    margin: "26px auto 0",
    textAlign: "center",
    fontSize: 12.5,
    lineHeight: 1.7,
    color: "var(--text-dim)",
  },
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400;1,6..72,500&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
.locus { filter: drop-shadow(0 0 6px rgba(255,46,136,0.7)); transition: none; }
.light { filter: drop-shadow(0 0 5px rgba(255,210,63,0.6)); }
.pt { filter: drop-shadow(0 0 8px rgba(255,46,136,0.95)); }
input[type=range]::-webkit-slider-thumb { box-shadow: 0 0 10px rgba(255,46,136,0.8); }
`;
