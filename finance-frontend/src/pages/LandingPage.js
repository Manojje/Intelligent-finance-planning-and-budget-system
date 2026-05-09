import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css"; // scoped fp-auth__ classes only — does NOT affect landing styles

/*
  FinPlan Landing Page
  Theme: Light editorial — cream white canvas, charcoal ink, terracotta/ember accent
  Fonts: Fraunces (display serif) + Epilogue (clean grotesque)
  All styles are INLINE — zero reliance on auth.css or any external stylesheet.
  auth.css is imported here so the module is bundled, but its classes
  (all prefixed fp-auth__) never touch any element on this page.
*/

// ── DATA ────────────────────────────────────────────────────

const FEATURES = [
  { icon: "◈", title: "Income Tracking",       desc: "Log every rupee earned. Categorise by source, monthly trends, understand your true earning power.", accent: "#c0392b" },
  { icon: "◇", title: "Expense Analytics",      desc: "Smart category breakdown. Spot where money leaks before it becomes a habit.", accent: "#16a085" },
  { icon: "◉", title: "Goal Engine",            desc: "Set targets with deadlines. Watch progress bars fill as you contribute.", accent: "#8e44ad" },
  { icon: "◈", title: "Financial Health Score", desc: "A single number summarising savings rate, emergency fund, debt ratio and goal momentum.", accent: "#c0392b" },
  { icon: "◆", title: "7 Rules of Wealth",      desc: "50/30/20, emergency fund, 100-age rule — applied automatically to your data.", accent: "#d35400" },
  { icon: "◎", title: "Smart Budget AI",        desc: "Personalised recommendations based on your income pattern and lifestyle goals.", accent: "#16a085" },
  { icon: "◈", title: "Demat Integration",      desc: "Live Angel One portfolio sync. Holdings, P&L and funds in one unified view.", accent: "#8e44ad" },
  { icon: "◇", title: "Emergency Fund Radar",   desc: "Auto-calculates your 3-month target. Alerts when you drift below the threshold.", accent: "#d35400" },
];

const ML_CARDS = [
  { tag: "Linear Regression",  title: "Expense Prediction",    desc: "Analyses 6 months of history to forecast next month category by category.", icon: "▲", color: "#c0392b" },
  { tag: "Isolation Forest",   title: "Anomaly Detection",      desc: "Spots unusual spending spikes in real time before a bad month becomes a habit.", icon: "◉", color: "#16a085" },
  { tag: "Classification",     title: "Financial Score AI",     desc: "Rates your stability as Excellent / Good / At Risk from savings and fund data.", icon: "◆", color: "#8e44ad" },
  { tag: "Rule Engine + ML",   title: "Smart Recommendations",  desc: "Context-aware nudges: cut dining 12%, top up emergency fund, reallocate spend.", icon: "◎", color: "#d35400" },
];

const STACK = [
  { layer: "Frontend",   name: "React.js",     detail: "Recharts · Axios · React Router · Tailwind", color: "#0ea5e9", num: "01" },
  { layer: "Backend",    name: "Spring Boot",  detail: "JWT · REST · Spring Data JPA · Maven",       color: "#22c55e", num: "02" },
  { layer: "ML Service", name: "Flask / Python",detail: "scikit-learn · Pandas · NumPy · IsoForest", color: "#f59e0b", num: "03" },
  { layer: "Database",   name: "MySQL",        detail: "User · Income · Expense · Goals tables",     color: "#06b6d4", num: "04" },
];

const APIS = [
  { method: "POST",   path: "/api/register",                  desc: "Create account",        tag: "Auth" },
  { method: "POST",   path: "/api/login",                     desc: "JWT token issue",       tag: "Auth" },
  { method: "POST",   path: "/api/income/add",                desc: "Log income entry",      tag: "Income" },
  { method: "GET",    path: "/api/income/user/{id}",          desc: "Fetch income history",  tag: "Income" },
  { method: "POST",   path: "/api/expenses/add",              desc: "Record expense",        tag: "Expense" },
  { method: "GET",    path: "/api/expenses/user/{id}",        desc: "Expense history",       tag: "Expense" },
  { method: "DELETE", path: "/api/expenses/{id}",             desc: "Delete expense",        tag: "Expense" },
  { method: "POST",   path: "/api/goals/create",              desc: "Create financial goal", tag: "Goals" },
  { method: "GET",    path: "/api/goals/user/{id}",           desc: "Goal list & progress",  tag: "Goals" },
  { method: "GET",    path: "/api/financial-health/{userId}", desc: "Health score",          tag: "Analytics" },
  { method: "GET",    path: "/api/emergency-fund/{userId}",   desc: "Fund status",           tag: "Analytics" },
  { method: "GET",    path: "/api/smart-budget/{userId}",     desc: "50/30/20 plan",         tag: "Analytics" },
  { method: "GET",    path: "/api/savings-rate/{userId}",     desc: "Monthly savings %",     tag: "Analytics" },
  { method: "GET",    path: "/api/ml/predict-expense/{userId}",desc: "ML forecast",          tag: "ML" },
];

const STEPS = [
  { n: "01", title: "Create your account",   desc: "Sign up in under 60 seconds. No credit card required." },
  { n: "02", title: "Log income & expenses", desc: "Add your first entry and watch the dashboard come alive." },
  { n: "03", title: "Set a financial goal",  desc: "Name it, date it, fund it — house, car, sabbatical." },
  { n: "04", title: "Connect your Demat",    desc: "Link Angel One. Investments sit beside savings." },
  { n: "05", title: "Watch the score climb", desc: "Financial Health Score updates daily. The game begins." },
];

const PAGES = [
  { name: "Dashboard",   desc: "All KPIs, charts and recent transactions at a glance.",           color: "#c0392b" },
  { name: "Income",      desc: "Log sources, view history, monthly trend line.",                  color: "#16a085" },
  { name: "Expenses",    desc: "Category breakdown, pie chart, ML anomaly flags.",                color: "#d35400" },
  { name: "Goals",       desc: "Create milestones, track progress, get deadline alerts.",         color: "#8e44ad" },
  { name: "Analytics",   desc: "Deep-dive charts — budget utilisation, savings trajectory.",      color: "#c0392b" },
  { name: "AI Insights", desc: "ML predictions, pattern alerts, personalised recommendations.",   color: "#16a085" },
];

const ENTITIES = [
  { name: "User",          color: "#8e44ad", fields: ["id (PK)", "name", "email", "password (BCrypt)", "createdAt"] },
  { name: "Income",        color: "#16a085", fields: ["id (PK)", "userId (FK)", "amount", "source", "date"] },
  { name: "Expense",       color: "#d35400", fields: ["id (PK)", "userId (FK)", "amount", "category", "date", "description"] },
  { name: "FinancialGoal", color: "#c0392b", fields: ["id (PK)", "userId (FK)", "goalName", "targetAmount", "months", "progress"] },
];

const TAG_META = {
  Auth:      { bg: "#f3f0ff", color: "#6d28d9", border: "#ddd6fe" },
  Income:    { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" },
  Expense:   { bg: "#fff7ed", color: "#c2410c", border: "#fed7aa" },
  Goals:     { bg: "#fdf4ff", color: "#86198f", border: "#f0abfc" },
  Analytics: { bg: "#f0f9ff", color: "#0369a1", border: "#bae6fd" },
  ML:        { bg: "#fffbeb", color: "#b45309", border: "#fde68a" },
};

const METHOD_META = {
  GET:    { bg: "#f0fdf4", color: "#15803d", border: "#86efac" },
  POST:   { bg: "#eff6ff", color: "#1d4ed8", border: "#93c5fd" },
  DELETE: { bg: "#fef2f2", color: "#b91c1c", border: "#fca5a5" },
  PUT:    { bg: "#fffbeb", color: "#b45309", border: "#fcd34d" },
};

// ── Colours & typography (all inline — NO external classes) ──
const C = {
  bg:        "#faf9f7",      // warm off-white canvas
  bgAlt:     "#f3f1ee",      // slightly darker panels
  bgCard:    "#ffffff",
  ink:       "#1a1612",      // near-black charcoal
  inkMid:    "#4a443c",
  inkLight:  "#8c8479",
  inkFaint:  "#c4bfb8",
  rule:      "#e8e4de",
  ember:     "#c0392b",      // primary accent — terracotta ember
  emberDark: "#922b21",
  emberBg:   "rgba(192,57,43,0.07)",
  teal:      "#16a085",
  tealBg:    "rgba(22,160,133,0.07)",
};

// ── Fonts (loaded via <style> tag inside component) ──
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,300;1,9..144,600&family=Epilogue:wght@300;400;500;600;700&display=swap');`;

// ── Intersection observer ──
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ── Shared reveal wrapper ──
function Reveal({ children, delay = 0, x = 0, y = 24 }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : `translate(${x}px,${y}px)`, transition: `opacity 0.6s ${delay}ms, transform 0.6s ${delay}ms` }}>
      {children}
    </div>
  );
}

// ── Method badge ──
function Badge({ label, meta }) {
  return (
    <span style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}`, borderRadius: "4px", padding: "2px 7px", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", fontFamily: "'Epilogue', sans-serif", whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

// ── Dashboard Mockup ──
function DashMockup() {
  return (
    <div style={{ background: "#fff", border: `1px solid ${C.rule}`, borderRadius: "12px", overflow: "hidden", boxShadow: "0 24px 64px rgba(26,22,18,0.1), 0 4px 12px rgba(26,22,18,0.06)", maxWidth: 760, margin: "0 auto", fontFamily: "'Epilogue', sans-serif" }}>
      {/* Title bar */}
      <div style={{ background: C.bgAlt, padding: "0.7rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", borderBottom: `1px solid ${C.rule}` }}>
        {["#ff5f57","#ffbd2e","#28ca41"].map((c,i) => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
        <span style={{ marginLeft: "0.75rem", color: C.inkFaint, fontSize: "0.7rem", letterSpacing: "0.05em" }}>FinPlan — Dashboard</span>
      </div>
      <div style={{ display: "flex", minHeight: 340 }}>
        {/* Sidebar */}
        <div style={{ width: 44, background: C.bg, borderRight: `1px solid ${C.rule}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "1.25rem 0", gap: "1.4rem" }}>
          {["◈","◇","◉","◆","◎"].map((s,i) => <div key={i} style={{ fontSize: "0.85rem", color: i === 0 ? C.ember : C.inkFaint }}>{s}</div>)}
        </div>
        {/* Content */}
        <div style={{ flex: 1, padding: "1.25rem", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.7rem" }}>
          {/* KPI cards */}
          {[
            { label: "Health Score", value: "78", unit: "▲ 4 pts", valueColor: "#8e44ad" },
            { label: "Income",       value: "₹84K",unit: "March 2026", valueColor: "#16a085" },
            { label: "Expenses",     value: "₹41K",unit: "49% of income", valueColor: C.ember },
          ].map((k,i) => (
            <div key={i} style={{ background: C.bg, border: `1px solid ${C.rule}`, borderRadius: "8px", padding: "0.85rem" }}>
              <div style={{ fontSize: "0.55rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: C.inkLight, marginBottom: "0.35rem" }}>{k.label}</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: k.valueColor, lineHeight: 1.1, fontFamily: "'Fraunces', serif" }}>{k.value}</div>
              <div style={{ fontSize: "0.58rem", color: C.inkFaint, marginTop: "0.2rem" }}>{k.unit}</div>
            </div>
          ))}

          {/* Bar chart */}
          <div style={{ gridColumn: "1/3", background: C.bg, border: `1px solid ${C.rule}`, borderRadius: "8px", padding: "0.85rem" }}>
            <div style={{ fontSize: "0.55rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: C.inkLight, marginBottom: "0.65rem" }}>Monthly Trend</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "5px", height: 52 }}>
              {[40,58,35,70,52,82,65].map((h,i) => (
                <div key={i} style={{ flex: 1, height: h*0.63, background: i === 5 ? C.ember : C.emberBg, borderRadius: "2px", transition: "background 0.2s" }} />
              ))}
            </div>
          </div>

          {/* Goal */}
          <div style={{ background: C.bg, border: `1px solid ${C.rule}`, borderRadius: "8px", padding: "0.85rem" }}>
            <div style={{ fontSize: "0.55rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: C.inkLight, marginBottom: "0.3rem" }}>Goal</div>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#8e44ad", marginBottom: "0.5rem" }}>MacBook Pro</div>
            <div style={{ height: 4, background: C.rule, borderRadius: 2 }}>
              <div style={{ width: "68%", height: "100%", background: "#8e44ad", borderRadius: 2 }} />
            </div>
            <div style={{ fontSize: "0.55rem", color: C.inkFaint, marginTop: "0.25rem" }}>68% complete</div>
          </div>

          {/* Portfolio */}
          <div style={{ gridColumn: "1/4", background: C.bg, border: `1px solid ${C.rule}`, borderRadius: "8px", padding: "0.7rem 0.9rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: "0.55rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: C.inkLight }}>Angel One Portfolio</div>
              <div style={{ fontSize: "0.9rem", fontWeight: 700, color: C.ink, marginTop: "0.15rem" }}>₹23.27 → ₹22.23</div>
            </div>
            <div style={{ color: "#c0392b", fontSize: "0.72rem", fontWeight: 700 }}>-4.47% ▼</div>
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "4px", padding: "0.25rem 0.65rem", color: "#16a34a", fontSize: "0.6rem", fontWeight: 700 }}>LIVE</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Auth Preview (showcases auth.css fp-auth__ classes) ──
function AuthPreview({ mode }) {
  const isLogin = mode === "login";
  return (
    <div style={{ background: "#111618", borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(201,168,76,0.12)", boxShadow: "0 24px 64px rgba(0,0,0,0.55)", maxWidth: 780, margin: "0 auto", fontFamily: "'DM Sans', sans-serif" }}>
      {/* Title bar */}
      <div style={{ background: "#0b0e0f", padding: "0.6rem 1.2rem", display: "flex", alignItems: "center", gap: "0.45rem", borderBottom: "1px solid rgba(201,168,76,0.07)" }}>
        {["#ff5f57","#ffbd2e","#28ca41"].map((c,i) => <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: c }} />)}
        <span style={{ marginLeft: "1rem", color: "#524c45", fontSize: "0.65rem" }}>FinPlan — {isLogin ? "Sign In" : "Create Account"}</span>
      </div>
      <div style={{ display: "flex", minHeight: 390 }}>
        {/* Left */}
        <div style={{ width: 225, background: "linear-gradient(155deg,#0d1f1a 0%,#0b0e0f 55%,#111008 100%)", borderRight: "1px solid rgba(201,168,76,0.08)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(201,168,76,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,0.03) 1px,transparent 1px)", backgroundSize: "28px 28px" }} />
          <div style={{ position: "absolute", width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle,rgba(22,163,74,0.14),transparent 70%)", top: "5%", left: "-8%", filter: "blur(20px)" }} />
          <div style={{ width: 50, height: 50, background: "linear-gradient(135deg,#c9a84c,#8b7230)", borderRadius: "13px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.2rem", boxShadow: "0 10px 28px rgba(201,168,76,0.3)", position: "relative", zIndex: 1, fontFamily: "Georgia, serif", fontSize: "1.5rem", color: "#0b0e0f", fontWeight: 900 }}>F</div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: "1.2rem", color: "#f0ede8", textAlign: "center", marginBottom: "0.35rem", position: "relative", zIndex: 1 }}>Fin<span style={{ color: "#c9a84c", fontStyle: "italic" }}>Plan</span></div>
          <div style={{ color: "rgba(255,255,255,0.32)", fontSize: "0.65rem", textAlign: "center", lineHeight: 1.65, marginBottom: "1.75rem", position: "relative", zIndex: 1, fontWeight: 300 }}>Intelligent financial planning</div>
          {isLogin
            ? [{ i: "◈", t: "Health Score" },{ i: "◇", t: "ML Predictions" },{ i: "◆", t: "Goal Engine" }].map((f,idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.025)", border: "1px solid rgba(201,168,76,0.1)", borderRadius: "8px", padding: "8px 10px", marginBottom: "7px", width: "100%", position: "relative", zIndex: 1 }}>
                  <span style={{ color: "#c9a84c", fontSize: "0.75rem" }}>{f.i}</span>
                  <span style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.7rem" }}>{f.t}</span>
                </div>
              ))
            : [{ n:"01",t:"Create account" },{ n:"02",t:"Log transactions" },{ n:"03",t:"Set goals" }].map((s,idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", width: "100%", position: "relative", zIndex: 1 }}>
                  <div style={{ width: 26, height: 26, background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.25)", borderRadius: "7px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.6rem", fontWeight: 800, color: "#c9a84c", flexShrink: 0 }}>{s.n}</div>
                  <span style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.7rem" }}>{s.t}</span>
                </div>
              ))
          }
        </div>
        {/* Right */}
        <div style={{ flex: 1, background: "#111618", padding: "2.25rem 2rem", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(201,168,76,0.09)", border: "1px solid rgba(201,168,76,0.2)", borderRadius: "100px", padding: "3px 12px", marginBottom: "1rem", width: "fit-content" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#c9a84c" }} />
            <span style={{ color: "#c9a84c", fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase" }}>{isLogin ? "Welcome Back" : "Get Started"}</span>
          </div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: "1.65rem", color: "#f0ede8", marginBottom: "0.35rem", letterSpacing: "-0.02em" }}>
            {isLogin ? <>Sign <em style={{ color: "#c9a84c" }}>in</em></> : <>Create <em style={{ color: "#c9a84c" }}>account</em></>}
          </div>
          <div style={{ color: "#786f65", fontSize: "0.75rem", marginBottom: "1.75rem", fontWeight: 300 }}>
            {isLogin ? "Access your financial dashboard" : "Start your financial journey today"}
          </div>
          {!isLogin && (
            <div style={{ marginBottom: "0.8rem" }}>
              <div style={{ fontSize: "0.55rem", fontWeight: 700, color: "#786f65", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "5px" }}>Full Name</div>
              <div style={{ background: "#181e20", border: "1px solid rgba(201,168,76,0.1)", borderRadius: "8px", padding: "0.6rem 0.9rem", color: "#524c45", fontSize: "0.76rem" }}>Arjun Sharma</div>
            </div>
          )}
          <div style={{ marginBottom: "0.8rem" }}>
            <div style={{ fontSize: "0.55rem", fontWeight: 700, color: "#786f65", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "5px" }}>Email</div>
            <div style={{ background: "#1f2729", border: "1px solid rgba(201,168,76,0.35)", borderRadius: "8px", padding: "0.6rem 0.9rem", color: "#c9a84c", fontSize: "0.76rem", boxShadow: "0 0 0 3px rgba(201,168,76,0.1)" }}>arjun@example.com</div>
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ fontSize: "0.55rem", fontWeight: 700, color: "#786f65", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "5px" }}>Password</div>
            <div style={{ background: "#181e20", border: "1px solid rgba(201,168,76,0.1)", borderRadius: "8px", padding: "0.6rem 0.9rem", color: "#524c45", fontSize: "0.76rem", display: "flex", justifyContent: "space-between" }}>
              <span>••••••••••</span><span style={{ color: "#524c45" }}>👁</span>
            </div>
            {!isLogin && (
              <div style={{ marginTop: "6px", height: 3, background: "rgba(255,255,255,0.05)", borderRadius: "100px", overflow: "hidden" }}>
                <div style={{ width: "66%", height: "100%", background: "#fbbf24", borderRadius: "100px" }} />
              </div>
            )}
          </div>
          <div style={{ background: "linear-gradient(135deg,#c9a84c,#8b7230)", borderRadius: "8px", padding: "0.7rem 1rem", textAlign: "center", color: "#0b0e0f", fontWeight: 700, fontSize: "0.75rem", letterSpacing: "0.07em", textTransform: "uppercase", boxShadow: "0 4px 18px rgba(201,168,76,0.28)", marginBottom: "1rem", cursor: "pointer" }}>
            {isLogin ? "Sign In →" : "Create Account →"}
          </div>
          <div style={{ textAlign: "center", color: "#524c45", fontSize: "0.7rem" }}>
            {isLogin ? "No account? " : "Already registered? "}
            <span style={{ color: "#c9a84c", fontWeight: 600, cursor: "pointer" }}>{isLogin ? "Register free" : "Sign in"}</span>
          </div>
          {isLogin && (
            <div style={{ marginTop: "1.1rem", background: "rgba(201,168,76,0.06)", border: "1px solid rgba(201,168,76,0.15)", borderRadius: "9px", padding: "11px 14px" }}>
              <div style={{ color: "#c9a84c", fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>⚡ Demo Credentials</div>
              <div style={{ color: "#786f65", fontSize: "0.65rem", marginTop: "3px" }}>Email: <code style={{ background: "rgba(201,168,76,0.1)", color: "#c9a84c", padding: "1px 5px", borderRadius: "3px" }}>demo@finplan.in</code></div>
              <div style={{ color: "#786f65", fontSize: "0.65rem", marginTop: "4px" }}>Pass: <code style={{ background: "rgba(201,168,76,0.1)", color: "#c9a84c", padding: "1px 5px", borderRadius: "3px" }}>demo1234</code></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [authTab, setAuthTab] = useState("login");
  const [hovNav, setHovNav] = useState(null);

  useEffect(() => {
    const h = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const navScrolled = scrollY > 48;

  return (
    <div className="login" style={{ background: C.bg, color: C.ink, fontFamily: "'Epilogue', sans-serif", overflowX: "hidden", minHeight: "100vh" }}>

      {/* ── Google Fonts + keyframes (inline style tag) ── */}
      <style>{`
        ${FONT_IMPORT}
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: ${C.bgAlt}; }
        ::-webkit-scrollbar-thumb { background: ${C.inkFaint}; border-radius: 3px; }

        @keyframes lp-ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes lp-fadeup { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes lp-fadein { from{opacity:0} to{opacity:1} }
        @keyframes lp-pulse  { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes lp-blink-caret { 0%,100%{border-color:transparent} 50%{border-color:${C.ember}} }

        .lp-anim-fadeup-1 { animation: lp-fadeup 0.85s 0.15s both; }
        .lp-anim-fadeup-2 { animation: lp-fadeup 0.85s 0.35s both; }
        .lp-anim-fadeup-3 { animation: lp-fadeup 0.85s 0.55s both; }
        .lp-anim-fadein   { animation: lp-fadein 1s 0.05s both; }

        .lp-btn-primary {
          display: inline-flex; align-items: center; gap: 0.5rem;
          background: ${C.ember}; color: #fff;
          border: none; padding: 0.88rem 2rem;
          font-family: 'Epilogue', sans-serif; font-weight: 700;
          font-size: 0.82rem; letter-spacing: 0.07em; text-transform: uppercase;
          cursor: pointer; border-radius: 6px;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 16px rgba(192,57,43,0.3);
        }
        .lp-btn-primary:hover { background: ${C.emberDark}; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(192,57,43,0.4); }
        .lp-btn-primary:active { transform: translateY(0); }

        .lp-btn-outline {
          display: inline-flex; align-items: center; gap: 0.5rem;
          background: transparent; color: ${C.inkMid};
          border: 1.5px solid ${C.rule}; padding: 0.88rem 2rem;
          font-family: 'Epilogue', sans-serif; font-weight: 600;
          font-size: 0.82rem; letter-spacing: 0.05em; text-transform: uppercase;
          cursor: pointer; border-radius: 6px;
          transition: border-color 0.2s, color 0.2s;
        }
        .lp-btn-outline:hover { border-color: ${C.inkMid}; color: ${C.ink}; }

        .lp-nav-link {
          font-size: 0.78rem; font-weight: 500; letter-spacing: 0.05em;
          text-transform: uppercase; text-decoration: none; color: ${C.inkLight};
          transition: color 0.2s; padding: 0.25rem 0;
          border-bottom: 1.5px solid transparent;
        }
        .lp-nav-link:hover { color: ${C.ink}; border-bottom-color: ${C.ember}; }

        .lp-feat-card {
          background: ${C.bgCard}; border: 1px solid ${C.rule};
          border-radius: 8px; padding: 1.75rem;
          transition: box-shadow 0.25s, transform 0.25s, border-color 0.25s;
        }
        .lp-feat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(26,22,18,0.09);
          border-color: ${C.inkFaint};
        }

        .lp-api-row {
          display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;
          padding: 0.75rem 1.25rem;
          border-bottom: 1px solid ${C.rule};
          transition: background 0.15s;
        }
        .lp-api-row:hover { background: ${C.bgAlt}; }
        .lp-api-row:last-child { border-bottom: none; }

        .lp-auth-tab {
          background: transparent; border: 1.5px solid ${C.rule};
          padding: 0.55rem 1.5rem; border-radius: 6px;
          font-family: 'Epilogue', sans-serif; font-size: 0.76rem;
          font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
          cursor: pointer; transition: all 0.2s; color: ${C.inkLight};
        }
        .lp-auth-tab:hover { color: ${C.ink}; border-color: ${C.inkFaint}; }
        .lp-auth-tab--active { background: ${C.ink}; color: #fff; border-color: ${C.ink}; }

        @media (max-width: 900px) {
          .lp-feat-grid { grid-template-columns: 1fr 1fr !important; }
          .lp-stack-grid { grid-template-columns: 1fr 1fr !important; }
          .lp-pages-grid { grid-template-columns: 1fr 1fr !important; }
          .lp-db-grid    { grid-template-columns: 1fr !important; }
          .lp-nav-links  { display: none !important; }
        }
        @media (max-width: 560px) {
          .lp-feat-grid,.lp-stack-grid,.lp-pages-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ══════════════════════════════════════
          ALL PAGE CONTENT — single wrapper div
      ══════════════════════════════════════ */}
      <div className="logi">

      {/* ── TICKER ── */}
      <div style={{ background: C.ink, color: C.bg, overflow: "hidden", whiteSpace: "nowrap", padding: "0.38rem 0", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.12em" }}>
        <div style={{ display: "inline-block", animation: "lp-ticker 28s linear infinite" }}>
          {Array(4).fill("  ◆ INCOME TRACKING  ◆ EXPENSE ANALYTICS  ◆ GOAL ENGINE  ◆ HEALTH SCORE  ◆ DEMAT SYNC  ◆ ML PREDICTIONS  ◆ ANOMALY DETECTION  ◆ SPRING BOOT  ◆ PYTHON FLASK ML  ◆ SMART BUDGET AI  ").join("")}
        </div>
      </div>

      {/* ── NAV ── */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: navScrolled ? "rgba(250,249,247,0.96)" : C.bg, backdropFilter: navScrolled ? "blur(14px)" : "none", borderBottom: navScrolled ? `1px solid ${C.rule}` : `1px solid ${C.rule}`, transition: "background 0.3s, box-shadow 0.3s", boxShadow: navScrolled ? "0 2px 16px rgba(26,22,18,0.07)" : "none", padding: "0 2.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62 }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <div style={{ width: 32, height: 32, background: C.ember, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontFamily: "'Fraunces', serif", fontWeight: 800, fontSize: "1rem", lineHeight: 1 }}>F</span>
          </div>
          <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "1.1rem", color: C.ink, letterSpacing: "-0.02em" }}>
            Fin<span style={{ color: C.ember }}>Plan</span>
          </span>
        </div>

        <div className="lp-nav-links" style={{ display: "flex", gap: "2.25rem" }}>
          {[["Features","#features"],["ML","#ml-engine"],["Stack","#tech-stack"],["API","#api-reference"],["Auth UI","#auth-preview"],["How it works","#how-it-works"]].map(([l,h]) => (
            <a key={l} href={h} className="lp-nav-link">{l}</a>
          ))}
        </div>

        <div style={{ display: "flex", gap: "0.65rem" }}>
          <button className="lp-btn-outline" onClick={() => navigate("/login")} style={{ padding: "0.5rem 1.25rem", fontSize: "0.74rem" }}>Sign In</button>
          <button className="lp-btn-primary" onClick={() => navigate("/register")} style={{ padding: "0.5rem 1.25rem", fontSize: "0.74rem" }}>Get Started</button>
        </div>
      </nav>

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section style={{ padding: "7rem 2.5rem 5rem", maxWidth: 960, margin: "0 auto", textAlign: "center", position: "relative" }}>
        {/* Decorative horizontal rule above */}
        <div style={{ position: "absolute", top: "4rem", left: 0, right: 0, height: 1, background: `linear-gradient(to right, transparent, ${C.rule}, transparent)` }} />

        <div className="lp-anim-fadein" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: C.emberBg, border: `1px solid rgba(192,57,43,0.2)`, borderRadius: "100px", padding: "0.3rem 1rem", marginBottom: "2.25rem" }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.ember, animation: "lp-pulse 2s infinite" }} />
          <span style={{ color: C.ember, fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>Intelligent Financial Planning System</span>
        </div>

        <h1 className="lp-anim-fadeup-1" style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(3rem, 7vw, 5.8rem)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-2.5px", color: C.ink, marginBottom: "1.75rem" }}>
          Your money,<br />
          <em style={{ color: C.ember, fontStyle: "italic", fontWeight: 600 }}>finally</em> under control.
        </h1>

        <p className="lp-anim-fadeup-2" style={{ fontSize: "clamp(1rem, 2.2vw, 1.15rem)", color: C.inkMid, lineHeight: 1.75, maxWidth: 560, margin: "0 auto 2.75rem", fontWeight: 300 }}>
          FinPlan combines income tracking, ML-powered expense prediction, smart budgeting, goal engineering and live Demat portfolio sync — on React, Spring Boot and Python Flask.
        </p>

        <div className="lp-anim-fadeup-3" style={{ display: "flex", gap: "0.9rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "2.5rem" }}>
          <button className="lp-btn-primary" onClick={() => navigate("/register")}>Start for free →</button>
          <button className="lp-btn-outline" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}>See how it works</button>
        </div>

        {/* Tech chips */}
        <div className="lp-anim-fadein" style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "4rem" }}>
          {[{ l:"React.js",c:"#0ea5e9" },{ l:"Spring Boot",c:"#22c55e" },{ l:"Python Flask ML",c:"#f59e0b" },{ l:"MySQL",c:"#06b6d4" },{ l:"JWT Auth",c:"#8e44ad" }].map(t => (
            <span key={t.l} style={{ background: `${t.c}10`, border: `1px solid ${t.c}30`, color: t.c, borderRadius: "100px", padding: "0.22rem 0.75rem", fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.04em" }}>{t.l}</span>
          ))}
        </div>

        {/* Dashboard mockup */}
        <div className="lp-anim-fadeup-3">
          <DashMockup />
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{ background: C.ink, padding: "0" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
          {[{ v:"₹2.4L+",l:"Avg savings tracked/user" },{ v:"14",l:"REST API endpoints" },{ v:"3",l:"ML models integrated" },{ v:"100%",l:"Self-hosted, your data" }].map((s,i) => (
            <div key={i} style={{ padding: "2rem 1.5rem", borderRight: i < 3 ? "1px solid rgba(255,255,255,0.07)" : "none" }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: "2.4rem", fontWeight: 700, color: C.ember, letterSpacing: "-1px", lineHeight: 1 }}>{s.v}</div>
              <div style={{ marginTop: "0.4rem", color: "rgba(255,255,255,0.45)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURES
      ══════════════════════════════════════ */}
      <section id="features" style={{ padding: "7rem 2.5rem", maxWidth: 1100, margin: "0 auto" }}>
        <Reveal>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "3.5rem", paddingBottom: "2rem", borderBottom: `1px solid ${C.rule}` }}>
            <div>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>Everything you need</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.8rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>Eight tools.<br /><em style={{ fontStyle: "italic", fontWeight: 600 }}>One dashboard.</em></h2>
            </div>
            <p style={{ color: C.inkLight, fontSize: "0.88rem", maxWidth: 320, lineHeight: 1.7, fontWeight: 300 }}>From income logging to live Demat sync, every tool you need to take control is here.</p>
          </div>
        </Reveal>

        <div className="lp-feat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem" }}>
          {FEATURES.map((f, i) => (
            <Reveal key={i} delay={i * 55}>
              <div className="lp-feat-card">
                <div style={{ width: 36, height: 36, background: `${f.accent}12`, border: `1px solid ${f.accent}25`, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", color: f.accent, marginBottom: "1.1rem" }}>{f.icon}</div>
                <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: "1rem", color: C.ink, marginBottom: "0.5rem" }}>{f.title}</div>
                <div style={{ color: C.inkLight, fontSize: "0.82rem", lineHeight: 1.65 }}>{f.desc}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          SYSTEM ARCHITECTURE
      ══════════════════════════════════════ */}
      <section id="tech-stack" style={{ background: C.bgAlt, borderTop: `1px solid ${C.rule}`, borderBottom: `1px solid ${C.rule}`, padding: "7rem 2.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: "4rem" }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>System Architecture</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>Four-layer full-stack design.</h2>
              <p style={{ color: C.inkLight, marginTop: "0.9rem", fontSize: "0.88rem", maxWidth: 480, margin: "0.9rem auto 0", lineHeight: 1.7, fontWeight: 300 }}>React → Spring Boot → Flask ML → MySQL. Every layer communicates over REST/JSON.</p>
            </div>
          </Reveal>

          {/* Flow diagram */}
          <Reveal delay={100}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "0", marginBottom: "3rem" }}>
              {[
                { label: "React.js",    sub: "Frontend",       color: "#0ea5e9", bg: "#f0f9ff", border: "#bae6fd" },
                null,
                { label: "Spring Boot", sub: "Backend API",    color: "#22c55e", bg: "#f0fdf4", border: "#bbf7d0" },
                null,
                { label: "Flask ML",    sub: "Python Service", color: "#f59e0b", bg: "#fffbeb", border: "#fde68a" },
                null,
                { label: "MySQL",       sub: "Database",       color: "#06b6d4", bg: "#f0f9ff", border: "#a5f3fc" },
              ].map((item, i) => item === null ? (
                <div key={i} style={{ display: "flex", alignItems: "center", padding: "0 4px" }}>
                  <div style={{ width: 28, height: 1, background: C.rule }} />
                  <span style={{ color: C.inkFaint, fontSize: "0.65rem" }}>→</span>
                  <div style={{ width: 28, height: 1, background: C.rule }} />
                </div>
              ) : (
                <div key={i} style={{ background: item.bg, border: `1px solid ${item.border}`, borderRadius: "8px", padding: "0.9rem 1.25rem", textAlign: "center", minWidth: 118 }}>
                  <div style={{ color: item.color, fontWeight: 700, fontSize: "0.88rem", fontFamily: "'Epilogue', sans-serif" }}>{item.label}</div>
                  <div style={{ color: C.inkLight, fontSize: "0.6rem", marginTop: "0.2rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>{item.sub}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="lp-stack-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1px", background: C.rule }}>
            {STACK.map((s, i) => (
              <Reveal key={i} delay={i * 80}>
                <div style={{ background: C.bgCard, padding: "2rem 1.5rem" }}>
                  <div style={{ fontFamily: "'Fraunces', serif", fontSize: "2rem", fontWeight: 700, color: C.inkFaint, letterSpacing: "-2px", lineHeight: 1, marginBottom: "0.75rem" }}>{s.num}</div>
                  <div style={{ fontSize: "0.6rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: C.inkLight, marginBottom: "0.4rem" }}>{s.layer}</div>
                  <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: "1.15rem", color: s.color, marginBottom: "0.6rem" }}>{s.name}</div>
                  <div style={{ color: C.inkLight, fontSize: "0.78rem", lineHeight: 1.65 }}>{s.detail}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          ML ENGINE
      ══════════════════════════════════════ */}
      <section id="ml-engine" style={{ padding: "7rem 2.5rem", maxWidth: 1100, margin: "0 auto" }}>
        <Reveal>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "3.5rem", paddingBottom: "2rem", borderBottom: `1px solid ${C.rule}` }}>
            <div>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8e44ad", marginBottom: "0.75rem" }}>Machine Learning</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>Python Flask ML.<br /><em style={{ fontStyle: "italic", fontWeight: 600, color: "#8e44ad" }}>Intelligence built in.</em></h2>
            </div>
            <p style={{ color: C.inkLight, fontSize: "0.88rem", maxWidth: 300, lineHeight: 1.7, fontWeight: 300 }}>A dedicated Flask microservice runs three scikit-learn models independently.</p>
          </div>
        </Reveal>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1rem" }}>
          {ML_CARDS.map((m, i) => (
            <Reveal key={i} delay={i * 80}>
              <div style={{ background: C.bgCard, border: `1px solid ${C.rule}`, borderRadius: "8px", padding: "2.25rem", position: "relative", overflow: "hidden", transition: "box-shadow 0.25s" }}>
                <div style={{ position: "absolute", top: 0, right: 0, width: 100, height: 100, background: `radial-gradient(circle at top right, ${m.color}08, transparent 70%)` }} />
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
                  <div style={{ width: 40, height: 40, background: `${m.color}10`, border: `1px solid ${m.color}22`, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", color: m.color }}>{m.icon}</div>
                  <div>
                    <span style={{ background: `${m.color}10`, border: `1px solid ${m.color}22`, borderRadius: "4px", padding: "2px 8px", fontSize: "0.58rem", fontWeight: 700, color: m.color, textTransform: "uppercase", letterSpacing: "0.07em" }}>{m.tag}</span>
                  </div>
                </div>
                <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: "1.05rem", color: C.ink, marginBottom: "0.5rem" }}>{m.title}</div>
                <div style={{ color: C.inkLight, fontSize: "0.84rem", lineHeight: 1.65 }}>{m.desc}</div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Flask endpoints */}
        <Reveal delay={200}>
          <div style={{ marginTop: "2rem", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "8px", padding: "1.75rem 2rem" }}>
            <div style={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#b45309", marginBottom: "1.25rem" }}>Flask ML Endpoints</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
              {[{ m:"POST",p:"/predict-expense",d:"Linear Regression forecast" },{ m:"POST",p:"/detect-anomaly",d:"Isolation Forest spike check" },{ m:"POST",p:"/financial-score",d:"Classification model output" }].map((e,i) => (
                <div key={i} style={{ background: "#fff", border: "1px solid #fde68a", borderRadius: "6px", padding: "0.9rem 1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
                    <Badge label={e.m} meta={METHOD_META.POST} />
                    <code style={{ color: "#b45309", fontSize: "0.72rem", fontWeight: 600 }}>{e.p}</code>
                  </div>
                  <div style={{ color: C.inkLight, fontSize: "0.76rem" }}>{e.d}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════
          DATABASE SCHEMA
      ══════════════════════════════════════ */}
      <section style={{ background: C.bgAlt, borderTop: `1px solid ${C.rule}`, borderBottom: `1px solid ${C.rule}`, padding: "7rem 2.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Reveal>
            <div style={{ marginBottom: "3.5rem" }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>Database Schema</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>Four core entities.</h2>
            </div>
          </Reveal>
          <div className="lp-db-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1rem" }}>
            {ENTITIES.map((ent, i) => (
              <Reveal key={i} delay={i * 90}>
                <div style={{ background: C.bgCard, border: `1px solid ${C.rule}`, borderRadius: "8px", overflow: "hidden" }}>
                  <div style={{ background: `${ent.color}08`, borderBottom: `1px solid ${C.rule}`, padding: "0.8rem 1.25rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <div style={{ width: 9, height: 9, borderRadius: "50%", background: ent.color }} />
                    <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: ent.color, fontSize: "0.95rem" }}>{ent.name}</span>
                    <span style={{ color: C.inkFaint, fontSize: "0.62rem", marginLeft: "auto", textTransform: "uppercase", letterSpacing: "0.06em" }}>MySQL</span>
                  </div>
                  <div style={{ padding: "0.6rem 1.25rem" }}>
                    {ent.fields.map((f, j) => (
                      <div key={j} style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.32rem 0", borderBottom: j < ent.fields.length - 1 ? `1px solid ${C.rule}` : "none" }}>
                        <code style={{ color: C.inkMid, fontSize: "0.8rem" }}>{f}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          API REFERENCE
      ══════════════════════════════════════ */}
      <section id="api-reference" style={{ padding: "7rem 2.5rem", maxWidth: 1000, margin: "0 auto" }}>
        <Reveal>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "3rem", paddingBottom: "2rem", borderBottom: `1px solid ${C.rule}` }}>
            <div>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>REST API Reference</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>14 endpoints.<br /><em style={{ fontStyle: "italic", fontWeight: 600 }}>Complete coverage.</em></h2>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div style={{ background: C.bgCard, border: `1px solid ${C.rule}`, borderRadius: "8px", overflow: "hidden" }}>
            {APIS.map((api, i) => (
              <div key={i} className="lp-api-row">
                <Badge label={api.method} meta={METHOD_META[api.method] || METHOD_META.GET} />
                <code style={{ color: C.inkMid, fontSize: "0.82rem", flex: 1, minWidth: 200 }}>{api.path}</code>
                <span style={{ color: C.inkLight, fontSize: "0.78rem", flex: 1 }}>{api.desc}</span>
                <Badge label={api.tag} meta={TAG_META[api.tag]} />
              </div>
            ))}
          </div>
          <div style={{ marginTop: "1rem", padding: "0.85rem 1.25rem", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "6px", display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <span style={{ color: "#b45309", fontSize: "0.85rem" }}>⚡</span>
            <span style={{ color: C.inkMid, fontSize: "0.79rem" }}>All protected endpoints require <code style={{ background: "#fde68a50", color: "#b45309", padding: "1px 6px", borderRadius: "3px" }}>Authorization: Bearer &lt;JWT&gt;</code> header</span>
          </div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════
          FRONTEND PAGES
      ══════════════════════════════════════ */}
      <section style={{ background: C.bgAlt, borderTop: `1px solid ${C.rule}`, borderBottom: `1px solid ${C.rule}`, padding: "7rem 2.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Reveal>
            <div style={{ marginBottom: "3.5rem" }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>Frontend Pages</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>Six purpose-built views.</h2>
            </div>
          </Reveal>
          <div className="lp-pages-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
            {PAGES.map((p, i) => (
              <Reveal key={i} delay={i * 65}>
                <div style={{ background: C.bgCard, border: `1px solid ${C.rule}`, borderLeft: `3px solid ${p.color}`, borderRadius: "0 8px 8px 0", padding: "1.5rem 1.4rem" }}>
                  <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: C.ink, fontSize: "1rem", marginBottom: "0.45rem" }}>{p.name}</div>
                  <div style={{ color: C.inkLight, fontSize: "0.81rem", lineHeight: 1.65 }}>{p.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginTop: "1.25rem" }}>
              {[{ l:"Expense Distribution",t:"Pie Chart",c:C.ember },{ l:"Monthly Trend",t:"Line Chart",c:C.teal },{ l:"Budget Utilisation",t:"Bar Chart",c:"#8e44ad" }].map((c,i) => (
                <div key={i} style={{ background: `${c.c}07`, border: `1px solid ${c.c}20`, borderRadius: "6px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.65rem" }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: c.c, flexShrink: 0 }} />
                  <div>
                    <div style={{ color: C.inkMid, fontSize: "0.79rem", fontWeight: 600 }}>{c.l}</div>
                    <div style={{ color: C.inkFaint, fontSize: "0.66rem", marginTop: "1px" }}>{c.t} · Recharts</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          AUTH UI PREVIEW
      ══════════════════════════════════════ */}
      <section id="auth-preview" style={{ padding: "7rem 2.5rem", maxWidth: 1000, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#c9a84c", marginBottom: "0.75rem" }}>Authentication UI</div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>
              Obsidian &amp; Brass.<br /><em style={{ fontStyle: "italic", fontWeight: 600, color: "#c9a84c" }}>A distinct auth experience.</em>
            </h2>
            <p style={{ color: C.inkLight, marginTop: "1rem", fontSize: "0.88rem", maxWidth: 480, margin: "1rem auto 0", lineHeight: 1.7 }}>
              Login and Register pages use a completely separate dark theme —<br />
              all classes prefixed <code style={{ background: "#fffbeb", border: "1px solid #fde68a", color: "#b45309", padding: "1px 7px", borderRadius: "4px", fontSize: "0.78rem" }}>fp-auth__</code> to prevent style bleed.
            </p>
          </div>
        </Reveal>

        {/* Tab switcher */}
        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginBottom: "2.5rem" }}>
          {["login","register"].map(t => (
            <button key={t} className={`lp-auth-tab${authTab === t ? " lp-auth-tab--active" : ""}`} onClick={() => setAuthTab(t)}>{t === "login" ? "Login Page" : "Register Page"}</button>
          ))}
        </div>

        <Reveal delay={100}>
          <AuthPreview mode={authTab} />
        </Reveal>

        <Reveal delay={200}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginTop: "1.5rem" }}>
            {[{ l:"Font stack", v:"DM Serif Display + DM Sans", c:"#c9a84c" },{ l:"Palette", v:"Forest #0d1f1a · Brass #c9a84c · Obsidian #0b0e0f", c:C.teal },{ l:"CSS prefix", v:"All classes namespaced fp-auth__ — zero bleed guarantee", c:"#8e44ad" }].map((t,i) => (
              <div key={i} style={{ background: `${t.c}06`, border: `1px solid ${t.c}18`, borderRadius: "6px", padding: "1rem 1.25rem" }}>
                <div style={{ color: t.c, fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.3rem" }}>{t.l}</div>
                <div style={{ color: C.inkLight, fontSize: "0.78rem", lineHeight: 1.5 }}>{t.v}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════
          PROJECT STRUCTURE
      ══════════════════════════════════════ */}
      <section style={{ background: C.bgAlt, borderTop: `1px solid ${C.rule}`, borderBottom: `1px solid ${C.rule}`, padding: "7rem 2.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Reveal>
            <div style={{ marginBottom: "3.5rem" }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>Project Structure</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>Monorepo. Three services.</h2>
            </div>
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
            {[
              { name:"backend/",     color:"#22c55e", sub:"Spring Boot · Java",  lines:["controller/","service/","repository/","model/","dto/","config/","FinanceApplication.java"] },
              { name:"ml-service/",  color:"#f59e0b", sub:"Flask · Python",      lines:["models/","dataset/","train_model.py","app.py","requirements.txt"] },
              { name:"frontend/src/",color:"#0ea5e9", sub:"React.js",            lines:["components/","pages/","services/","charts/","styles/","auth.css ← (fp-auth__)"] },
            ].map((proj,i) => (
              <Reveal key={i} delay={i * 80}>
                <div style={{ background: C.bgCard, border: `1px solid ${C.rule}`, borderRadius: "8px", overflow: "hidden" }}>
                  <div style={{ background: `${proj.color}08`, borderBottom: `1px solid ${C.rule}`, padding: "0.85rem 1.25rem" }}>
                    <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: proj.color, fontSize: "0.9rem" }}>{proj.name}</div>
                    <div style={{ color: C.inkFaint, fontSize: "0.62rem", marginTop: "0.15rem" }}>{proj.sub}</div>
                  </div>
                  <div style={{ padding: "0.65rem 1.25rem" }}>
                    {proj.lines.map((l,j) => (
                      <div key={j} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.3rem 0", color: C.inkLight, fontSize: "0.77rem", borderBottom: j < proj.lines.length - 1 ? `1px solid ${C.rule}` : "none" }}>
                        <span style={{ color: C.inkFaint, fontSize: "0.7rem" }}>├─</span>
                        <code style={{ color: l.includes("auth.css") ? "#c9a84c" : C.inkMid }}>{l}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════ */}
      <section id="how-it-works" style={{ padding: "7rem 2.5rem" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <Reveal>
            <div style={{ marginBottom: "3.5rem" }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ember, marginBottom: "0.75rem" }}>How it works</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.9rem, 4vw, 2.7rem)", fontWeight: 700, color: C.ink, letterSpacing: "-1px", lineHeight: 1.15 }}>From zero to clarity<br /><em style={{ fontStyle: "italic", fontWeight: 600 }}>in five steps.</em></h2>
            </div>
          </Reveal>
          {STEPS.map((s, i) => (
            <Reveal key={i} delay={i * 90} x={-20} y={0}>
              <div style={{ display: "flex", gap: "1.5rem", position: "relative", paddingBottom: i < STEPS.length - 1 ? "2.25rem" : 0 }}>
                {i < STEPS.length - 1 && <div style={{ position: "absolute", left: 19, top: 42, width: 1, height: "calc(100% - 10px)", background: `linear-gradient(to bottom, ${C.ember}40, transparent)` }} />}
                <div style={{ flexShrink: 0, width: 40, height: 40, background: C.emberBg, border: `1.5px solid ${C.ember}40`, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontFamily: "'Fraunces', serif", fontSize: "0.72rem", fontWeight: 700, color: C.ember }}>{s.n}</span>
                </div>
                <div style={{ paddingTop: "0.4rem" }}>
                  <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: C.ink, marginBottom: "0.3rem", fontSize: "1rem" }}>{s.title}</div>
                  <div style={{ color: C.inkLight, fontSize: "0.84rem", lineHeight: 1.65 }}>{s.desc}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA
      ══════════════════════════════════════ */}
      <section style={{ background: C.ink, padding: "7rem 2.5rem", textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Decorative large F */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontFamily: "'Fraunces', serif", fontSize: "clamp(200px,30vw,360px)", fontWeight: 800, color: "rgba(255,255,255,0.02)", lineHeight: 1, pointerEvents: "none", userSelect: "none" }}>F</div>
        <div style={{ position: "relative", zIndex: 1, maxWidth: 560, margin: "0 auto" }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: "0.68rem", fontWeight: 700, color: C.ember, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "1.5rem" }}>Get started today</div>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.2rem, 5.5vw, 3.5rem)", fontWeight: 800, color: "#fff", letterSpacing: "-1.5px", lineHeight: 1.08, marginBottom: "1.5rem" }}>
            Stop wondering where your money goes.
          </h2>
          <p style={{ color: "rgba(255,255,255,0.45)", lineHeight: 1.75, marginBottom: "2.75rem", fontSize: "1rem", fontWeight: 300 }}>
            Join FinPlan. Income, spending, goals, ML predictions and investments — one complete view.
          </p>
          <div style={{ display: "flex", gap: "0.9rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button className="lp-btn-primary" onClick={() => navigate("/register")} style={{ fontSize: "0.9rem", padding: "1rem 2.5rem" }}>Create free account</button>
            <button className="lp-btn-outline" onClick={() => navigate("/login")} style={{ fontSize: "0.9rem", padding: "1rem 2.5rem", borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" }}>Sign in</button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: C.bgAlt, borderTop: `1px solid ${C.rule}`, padding: "2.75rem 2.5rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <div style={{ width: 26, height: 26, background: C.ember, borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontFamily: "'Fraunces', serif", fontWeight: 800, fontSize: "0.8rem" }}>F</span>
            </div>
            <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: C.inkMid, fontSize: "0.95rem" }}>FinPlan</span>
          </div>
          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
            {["Dashboard","Income","Expenses","Goals","AI Insights","Demat"].map(l => (
              <a key={l} href="/login" style={{ color: C.inkFaint, fontSize: "0.77rem", textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = C.inkMid}
                onMouseLeave={e => e.target.style.color = C.inkFaint}>{l}</a>
            ))}
          </div>
          <div style={{ color: C.inkFaint, fontSize: "0.73rem" }}>© 2026 FinPlan · React + Spring Boot + Flask ML + MySQL</div>
        </div>
      </footer>

      </div>{/* end #lp-content — single wrapper div */}

    </div>
  );
}