"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import RippleButton from "./components/RippleButton";
import { motion, AnimatePresence, useScroll, useTransform, useInView } from "framer-motion";

/* ─── Theme tokens ─── */
const T = {
  bg: "#ffffff",
  surface: "#f1f5f8",
  card: "#f2f2f2",
  border: "#e5e5e5",
  borderHover: "#cfcdc9",
  white: "#ffffff",
  textPrimary: "#1b1b1b",
  textSecondary: "#524f4b",
  textMuted: "#7d7d7d",
  accent: "#628ad1",
  accentDim: "rgba(98,138,209,0.10)",
  accentGlow: "rgba(98,138,209,0.15)",
  /* Dark — only for footer */
  darkBg: "#0e1420",
  darkBorder: "rgba(255,255,255,0.07)",
  darkText: "rgba(255,255,255,0.92)",
  darkTextSecondary: "rgba(255,255,255,0.55)",
  darkTextMuted: "rgba(255,255,255,0.25)",
};

/* ─── Animation variants ─── */
const fadeUp: any = {
  hidden: { opacity: 0, y: 40 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as any, delay: i * 0.12 } }),
};
const fadeIn: any = {
  hidden: { opacity: 0 },
  show: (i = 0) => ({ opacity: 1, transition: { duration: 0.7, ease: "easeOut" as any, delay: i * 0.1 } }),
};

function useReveal(margin = "-80px") {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: margin as any });
  return { ref, inView };
}

/* ─── Page Reveal ─── */
function PageReveal() {
  const [gone, setGone] = useState(false);
  const cols = 16, rows = 10;
  const cells: { idx: number; delay: number }[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const idx = r * cols + c; cells.push({ idx, delay: (r + c) * 45 + (idx * 17) % 30 }); }
  useEffect(() => { const t = setTimeout(() => setGone(true), 1800); return () => clearTimeout(t); }, []);
  if (gone) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none", display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
      {cells.map(({ idx, delay }) => (<div key={idx} className="checker-cell" style={{ animationDelay: `${delay}ms` }} />))}
    </div>
  );
}

/* ─── Helpers ─── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="label-upper inline-flex items-center gap-2 mb-5" style={{ color: T.accent }}>
      <span className="inline-block w-5 h-px" style={{ background: T.accent }} />
      {children}
    </span>
  );
}

function Divider() { return <div className="grid-line-h" />; }

function ArrowIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 14 14" fill="none"><path d="M3 7h8M8.5 4l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
}

/* ─── Nav ─── */
const navLinks = [
  { label: "Solutions", href: "#solutions" },
  { label: "Industries", href: "#industries" },
  { label: "Technology", href: "#technology" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as any).__lenis;
  if (lenis && typeof lenis.scrollTo === "function") lenis.scrollTo(el);
  else el.scrollIntoView({ behavior: "smooth" });
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY || 0;
    const handle = (currentY: number) => {
      setScrolled(currentY > 32);
      if (Math.abs(currentY - lastY.current) < 8) { lastY.current = currentY; return; }
      setVisible(currentY <= lastY.current || currentY < 80);
      lastY.current = currentY;
    };
    const onScroll = () => handle(window.scrollY || 0);
    const lenis = (window as any).__lenis;
    if (lenis?.on) {
      const h = (e: any) => handle(e?.scroll ?? window.scrollY ?? 0);
      lenis.on("scroll", h);
      return () => lenis.off("scroll", h);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[200] transition-transform duration-300"
      style={{
        transform: visible ? "translateY(0)" : "translateY(-110%)",
        background: scrolled ? "rgba(255,255,255,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? `1px solid ${T.border}` : "1px solid transparent",
      }}
    >
      <div className="container-lg flex items-center justify-between h-[80px]">
        <a href="#" className="flex items-center gap-2.5 no-underline">
          <svg width="30" height="30" viewBox="0 0 28 28" fill="none">
            <polygon points="14,2 26,8.5 26,19.5 14,26 2,19.5 2,8.5" fill={T.accentDim} stroke={T.accent} strokeWidth="1.2" />
            <circle cx="14" cy="14" r="4" fill={T.accent} opacity="0.6" />
            <circle cx="14" cy="14" r="1.5" fill={T.white} />
          </svg>
          <span className="text-[17px] font-semibold tracking-[0.01em]" style={{ fontFamily: "'Geist', sans-serif", color: T.textPrimary }}>
            DTech Products
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="text-[15px] font-normal no-underline transition-colors duration-200"
              style={{ color: T.textMuted }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = T.textPrimary)}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = T.textMuted)}
            >
              <span className="nav-roll">
                <span className="nav-roll-inner">
                  <span className="nav-roll-item" aria-hidden="true">{l.label}</span>
                  <span className="nav-roll-item">{l.label}</span>
                </span>
              </span>
            </a>
          ))}
          <RippleButton
            className="text-[14px] font-medium px-6 py-2.5 rounded-full"
            style={{ background: T.accent, color: T.white }}
            onClick={() => scrollToSection("contact")}
          >
            Get a Quote
          </RippleButton>
        </nav>

        <button
          className="md:hidden flex flex-col gap-[5px] bg-transparent border-none cursor-pointer p-1"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-[22px] h-[1.5px] rounded-sm" style={{ background: T.textPrimary }} />
          ))}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden md:hidden"
            style={{ background: T.white, borderTop: `1px solid ${T.border}` }}
          >
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="block px-6 py-4 text-[15px] no-underline"
                style={{ color: T.textSecondary, borderBottom: `1px solid ${T.border}` }}
              >
                {l.label}
              </a>
            ))}
            <div className="p-6">
              <RippleButton
                className="inline-block px-6 py-3 rounded-full text-[14px] font-medium"
                style={{ background: T.accent, color: T.white }}
                onClick={() => { scrollToSection("contact"); setMobileOpen(false); }}
              >
                Get a Quote
              </RippleButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ═══════════════════════════════════════════
   SECTION 1 — HERO (light theme)
   ═══════════════════════════════════════════ */
function Hero() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 600], [1, 0]);
  const y = useTransform(scrollY, [0, 600], [0, 80]);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden" style={{ background: T.surface }}>
      {/* Dot grid */}
      <div className="absolute inset-0 dot-pattern opacity-[0.35]" />
      {/* Glow orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full opacity-25 blur-[140px]" style={{ background: "radial-gradient(circle, rgba(98,138,209,0.20) 0%, transparent 70%)" }} />
      <div className="absolute bottom-[-10%] left-[-15%] w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]" style={{ background: "radial-gradient(circle, rgba(98,138,209,0.15) 0%, transparent 70%)" }} />

      <motion.div style={{ opacity, y }} className="container-lg relative z-10 pt-36 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left — text */}
          <div>
            <motion.div initial="hidden" animate="show" variants={fadeIn} custom={0}>
              <SectionLabel>Fluoropolymer Solutions</SectionLabel>
            </motion.div>
            <motion.h1
              initial="hidden" animate="show" variants={fadeUp} custom={1}
              className="heading-display text-[clamp(36px,5vw,64px)] mb-6"
              style={{ color: T.textPrimary }}
            >
              One Platform,
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#628ad1] to-[#a3c3f0]">
                Many Solutions
              </span>
            </motion.h1>
            <motion.p
              initial="hidden" animate="show" variants={fadeUp} custom={2}
              className="text-[17px] font-light leading-[1.75] max-w-[480px] mb-10"
              style={{ color: T.textSecondary }}
            >
              Our advanced fluoropolymer technology goes beyond basic lining, enabling corrosion-free
              fluid transfer across a wide range of demanding industries.
            </motion.p>
            <motion.div initial="hidden" animate="show" variants={fadeUp} custom={3} className="flex flex-wrap gap-3">
              <RippleButton
                className="btn-cta inline-flex items-center gap-2 px-8 py-4 rounded-full text-[14px] font-medium"
                style={{ background: T.accent, color: T.white }}
                onClick={() => scrollToSection("contact")}
              >
                <span>Get a Quote</span><span><ArrowIcon /></span>
              </RippleButton>
              <a
                href="#industries"
                className="btn-outline inline-flex items-center gap-2 px-7 py-4 rounded-full text-[14px] font-normal no-underline"
              >
                Explore Industries
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial="hidden" animate="show" variants={fadeUp} custom={4}
              className="flex gap-0 mt-16 pt-8"
              style={{ borderTop: `1px solid ${T.border}` }}
            >
              {[
                { val: "20+", label: "Years of expertise" },
                { val: "500+", label: "Global clients" },
                { val: "10+", label: "Industries served" },
              ].map(({ val, label }, i) => (
                <div
                  key={val}
                  className="flex-1 max-w-[180px]"
                  style={{
                    paddingRight: i < 2 ? 24 : 0,
                    borderRight: i < 2 ? `1px solid ${T.border}` : "none",
                    marginRight: i < 2 ? 24 : 0,
                  }}
                >
                  <div className="text-[32px] font-light leading-none" style={{ fontFamily: "'Geist', sans-serif", color: T.textPrimary }}>{val}</div>
                  <div className="text-[12px] mt-1.5 font-light" style={{ color: T.textMuted }}>{label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:flex items-center justify-center"
          >
            <div className="relative">
              <svg width="420" height="380" viewBox="0 0 420 380" fill="none" className="opacity-90">
                <rect x="100" y="100" width="220" height="180" rx="12" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
                <rect x="130" y="70" width="16" height="50" rx="3" fill={T.white} stroke="rgba(98,138,209,0.25)" strokeWidth="1" />
                <rect x="180" y="50" width="16" height="70" rx="3" fill={T.white} stroke="rgba(98,138,209,0.25)" strokeWidth="1" />
                <rect x="230" y="60" width="16" height="60" rx="3" fill={T.white} stroke="rgba(98,138,209,0.25)" strokeWidth="1" />
                <rect x="280" y="75" width="16" height="45" rx="3" fill={T.white} stroke="rgba(98,138,209,0.25)" strokeWidth="1" />
                {[138, 188, 238, 288].map((x) => (
                  <circle key={x} cx={x} cy={x === 188 ? 48 : x === 238 ? 58 : x === 288 ? 73 : 68} r="6" fill={T.accentDim} stroke="rgba(98,138,209,0.3)" strokeWidth="1" />
                ))}
                <ellipse cx="210" cy="190" rx="60" ry="70" fill={T.accentDim} stroke="rgba(98,138,209,0.25)" strokeWidth="1.5" />
                <ellipse cx="210" cy="190" rx="35" ry="42" fill="rgba(98,138,209,0.06)" stroke="rgba(98,138,209,0.15)" strokeWidth="1" />
                <circle cx="210" cy="190" r="12" fill="rgba(98,138,209,0.18)" stroke={T.accent} strokeWidth="1" />
                <rect x="60" y="180" width="50" height="8" rx="3" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
                <rect x="310" y="180" width="50" height="8" rx="3" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
                <rect x="60" y="210" width="50" height="8" rx="3" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
                <rect x="310" y="210" width="50" height="8" rx="3" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
                <text x="210" y="330" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="10" fill={T.textMuted} letterSpacing="0.1em">FLUOROPOLYMER LINED SYSTEM</text>
                <path d="M45 184 L60 184" stroke="rgba(98,138,209,0.35)" strokeWidth="1" markerEnd="url(#arrowhead)" />
                <path d="M360 184 L375 184" stroke="rgba(98,138,209,0.35)" strokeWidth="1" />
                <defs><marker id="arrowhead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="rgba(98,138,209,0.35)" /></marker></defs>
              </svg>
              <div className="absolute inset-0 -z-10 blur-[80px] opacity-20" style={{ background: "radial-gradient(circle, rgba(98,138,209,0.2) 0%, transparent 70%)" }} />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-[0.12em] uppercase" style={{ color: T.textMuted }}>Scroll</span>
        <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <svg width="14" height="20" viewBox="0 0 14 20" fill="none">
            <path d="M7 2v14M3 12l4 5 4-5" stroke={T.border} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   SECTION 2 — INDUSTRY SOLUTIONS (tabbed, light)
   ═══════════════════════════════════════════ */
const industryData = [
  {
    id: "oil-gas", label: "Oil & Gas",
    heading: "Corrosion-Resistant Solutions for Oil & Gas Processing",
    desc: "Fluoropolymer-lined components protect pipelines, valves, and fittings from aggressive acids, solvents, and hydrocarbons across upstream and downstream operations.",
    items: [
      { title: "Sulphuric Acid Lines", body: "PTFE-lined ball valves and pipe spools rated for 98% H\u2082SO\u2084 in acid alkylation and sulfonation units." },
      { title: "HCl Vapour Handling", body: "PFA-lined butterfly valves with full-face PTFE flanges ensure leak-free containment in refinery offgas." },
      { title: "Produced Water Systems", body: "PVDF-lined pipework resists chemical attack and erosion from entrained solids, extending service life by 3\u20135\u00d7." },
      { title: "Offshore Platform Piping", body: "Lightweight FEP-lined assemblies meet offshore weight constraints while exceeding salt-spray requirements." },
    ],
  },
  {
    id: "chemical", label: "Chemical",
    heading: "Precision Lining for Chemical Process Plants",
    desc: "End-to-end fluoropolymer systems keep chemical plants running continuously \u2014 from reactor feed valves to effluent treatment piping.",
    items: [
      { title: "Chlor-Alkali Plants", body: "PTFE and PFA-lined valves for chlorine gas and caustic soda, ATEX Zone 1 compliant." },
      { title: "Acid Dilution Systems", body: "Full-bore PTFE-lined diaphragm valves for HF, HNO\u2083, and H\u2082SO\u2084 dilution with zero contamination." },
      { title: "Solvent Handling", body: "FEP-lined pipe assemblies and PVDF check valves rated for ketone and ester solvents at elevated temperatures." },
      { title: "Crystallisation Loops", body: "PP-lined pipe and fittings resist abrasion and chemical attack simultaneously at temperatures to 80\u00a0\u00b0C." },
    ],
  },
  {
    id: "pharma", label: "Pharma",
    heading: "Ultra-Pure Transfer Systems for Pharma & Biotech",
    desc: "PTFE and PFA-lined components meet FDA 21 CFR and USP Class VI requirements \u2014 delivering chemical inertness for API and sterile manufacturing.",
    items: [
      { title: "WFI Distribution", body: "Electropolished PTFE-lined tube assemblies for Water-for-Injection loops under cyclic steam sanitisation." },
      { title: "API Synthesis Reactors", body: "PFA-lined gate and globe valves resist reaction by-products across the full pH range without leaching." },
      { title: "CIP / SIP Systems", body: "PTFE-lined butterfly valves withstand repeated clean-in-place and steam-in-place cycles for 10+ years." },
      { title: "Solvent Recovery Lines", body: "FEP-lined pipe spools for IPA, acetone, and MEK recovery \u2014 full extractables profile and traceability." },
    ],
  },
  {
    id: "water", label: "Water Treatment",
    heading: "Durable Fluoropolymer Valves for Water & Wastewater",
    desc: "PTFE, PP, and HDPE-lined systems deliver long service life in chlorination, dechlorination, and effluent treatment.",
    items: [
      { title: "Chlorine Dosing", body: "PTFE-lined ball valves for liquid chlorine and sodium hypochlorite with full traceability certificates." },
      { title: "Fluoridation Systems", body: "PP-lined pipe spools resist hydrofluosilicic acid in municipal fluoridation, rated for 24/7 operation." },
      { title: "Effluent Neutralisation", body: "HDPE-lined gate valves for acid and alkali neutralisation at pH 0\u201314." },
      { title: "Reverse Osmosis Trains", body: "FEP-lined membrane inlet and concentrate valves for seawater RO at 70\u00a0bar." },
    ],
  },
  {
    id: "power", label: "Power Gen",
    heading: "High-Performance Lined Systems for Power Plants",
    desc: "From flue gas desulphurisation to cooling water treatment \u2014 fluoropolymer equipment for coal, gas, and renewable power facilities.",
    items: [
      { title: "FGD Absorber Slurry", body: "PP-lined slurry valves for limestone-gypsum FGD loops \u2014 abrasion-corrosion duty at pH 4\u20136." },
      { title: "Cooling Tower Blowdown", body: "PTFE-lined butterfly valves for biocide dosing in condenser cooling at 150\u00a0psig / 120\u00a0\u00b0C." },
      { title: "Boiler Chemical Dosing", body: "PFA-lined diaphragm valves for hydrazine and phosphate dosing \u2014 zero contamination guaranteed." },
      { title: "Ash Handling", body: "HDPE-lined pipe spools for fly ash sluice lines \u2014 design life exceeding 15 years." },
    ],
  },
  {
    id: "fertilizer", label: "Fertiliser",
    heading: "Corrosion-Proof Systems for Fertiliser & Agrochemical",
    desc: "From phosphoric acid loops to ammonia handling, our lined systems withstand the harshest agrochemical environments.",
    items: [
      { title: "Phosphoric Acid Service", body: "PTFE-lined valves and pipes handle concentrated phosphoric acid at elevated temperatures." },
      { title: "Ammonia Handling", body: "PFA-lined systems for anhydrous ammonia distribution with zero permeation." },
      { title: "Urea Processes", body: "PVDF-lined pipe spools resist urea carbamate corrosion in high-pressure synthesis loops." },
      { title: "Sulphuric Acid Plants", body: "Full fluoropolymer lining for contact-process acid plants at concentrations up to 98%." },
    ],
  },
  {
    id: "semi", label: "Semiconductor",
    heading: "Ultra-Clean Delivery for Semiconductor Fabs",
    desc: "High-purity PFA and PTFE wetted surfaces meet the demanding particulate and ionic contamination limits of semiconductor manufacturing.",
    items: [
      { title: "Wet Bench Systems", body: "PFA-lined distribution for HF, HCl, and H\u2082O\u2082 chemistries in wafer cleaning." },
      { title: "Chemical Supply Lines", body: "PTFE-lined tubing with full electro-polished bore for sub-ppb purity delivery." },
      { title: "Waste Treatment", body: "PVDF-lined drain valves and piping for mixed acid and solvent waste streams." },
      { title: "Slurry Distribution", body: "HDPE-lined pipe systems for CMP slurry delivery with abrasion-resistant lining." },
    ],
  },
  {
    id: "desalination", label: "Desalination",
    heading: "Seawater-Grade Systems for Desalination Plants",
    desc: "Our fluoropolymer-lined valves and piping resist chloride-induced corrosion in both thermal and membrane desalination processes.",
    items: [
      { title: "RO Membrane Feed", body: "PTFE-lined high-pressure valves for seawater reverse osmosis feed at 60\u201380 bar." },
      { title: "Brine Disposal", body: "PVDF-lined pipework for concentrated brine reject with service temperatures to 120\u00b0C." },
      { title: "Chemical Dosing Skids", body: "PFA-lined systems for anti-scalant, biocide, and acid dosing \u2014 zero leach guarantee." },
      { title: "Pre-treatment Systems", body: "PP-lined media filter valves and chlorination piping rated for 24/7 seawater duty." },
    ],
  },
];

function AccordionItem({ title, body, isOpen, onToggle }: { title: string; body: string; isOpen: boolean; onToggle: () => void }) {
  return (
    <div style={{ borderBottom: `1px solid ${T.border}` }}>
      <button onClick={onToggle} className="w-full flex justify-between items-center py-5 bg-transparent border-none cursor-pointer text-left gap-3">
        <span className="text-[14px] transition-colors duration-200" style={{ fontWeight: isOpen ? 500 : 400, color: isOpen ? T.textPrimary : T.textSecondary }}>{title}</span>
        <motion.div animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke={isOpen ? T.accent : T.textMuted} strokeWidth="1.3" strokeLinecap="round" /></svg>
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] as any }} className="overflow-hidden">
            <p className="text-[13px] font-light leading-[1.7] pb-5 m-0" style={{ color: T.textSecondary }}>{body}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function IndustrySolutions() {
  const [activeTab, setActiveTab] = useState(0);
  const [openItem, setOpenItem] = useState<number | null>(0);
  const { ref, inView } = useReveal();
  const tab = industryData[activeTab];

  return (
    <section id="industries" className="section-py" style={{ background: T.bg }} ref={ref}>
      <div className="container-lg">
        <motion.div initial="hidden" animate={inView ? "show" : "hidden"} variants={fadeUp}>
          <span className="text-[11px] font-medium tracking-[0.14em] uppercase mb-3 block" style={{ color: T.textMuted }}>
            How Our Technology Addresses Industry Needs
          </span>
          <h2 className="heading-display text-[clamp(28px,3.5vw,48px)] mb-12" style={{ color: T.textPrimary }}>
            DTech Products
            <br />
            <span style={{ color: T.textSecondary, fontWeight: 200 }}>Across Industries</span>
          </h2>
        </motion.div>

        <motion.div
          initial="hidden" animate={inView ? "show" : "hidden"} variants={fadeUp} custom={0.1}
          className="flex gap-0 mb-14 overflow-x-auto pb-px hide-scrollbar"
          style={{ borderBottom: `1px solid ${T.border}` }}
        >
          {industryData.map((ind, i) => (
            <button
              key={ind.id}
              onClick={() => { setActiveTab(i); setOpenItem(0); }}
              className="bg-transparent border-none cursor-pointer px-5 py-3.5 text-[13px] whitespace-nowrap transition-all duration-200 -mb-px"
              style={{
                fontWeight: i === activeTab ? 500 : 400,
                color: i === activeTab ? T.textPrimary : T.textMuted,
                borderBottom: `2px solid ${i === activeTab ? T.accent : "transparent"}`,
              }}
            >
              {ind.label}
            </button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as any }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12 items-start"
          >
            <div>
              <h3
                className="text-[22px] font-medium leading-[1.3] mb-4"
                style={{ fontFamily: "'Geist', sans-serif", letterSpacing: "-0.01em", color: T.textPrimary }}
              >
                {tab.heading}
              </h3>
              <p className="text-[14px] font-light leading-[1.75] mb-7" style={{ color: T.textSecondary }}>
                {tab.desc}
              </p>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium no-underline transition-opacity hover:opacity-80"
                style={{ color: T.accent }}
              >
                Speak to an engineer
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </a>
            </div>

            <div
              className="rounded-xl relative overflow-hidden flex flex-col items-center justify-center gap-3"
              style={{ background: T.surface, border: `1px solid ${T.border}`, height: 360 }}
            >
              <div className="absolute inset-0 dot-pattern opacity-30" />
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="relative z-10 opacity-20">
                <rect x="14" y="10" width="52" height="44" rx="6" stroke={T.textMuted} strokeWidth="1" />
                <circle cx="40" cy="32" r="12" stroke={T.textMuted} strokeWidth="1" />
                <circle cx="40" cy="32" r="4" fill={T.textMuted} opacity="0.3" />
                <rect x="30" y="54" width="20" height="16" rx="2" stroke={T.textMuted} strokeWidth="1" />
              </svg>
              <span className="relative z-10 text-[11px] tracking-wide" style={{ color: T.textMuted }}>
                {tab.label} &mdash; 3D Illustration
              </span>
            </div>

            <div>
              {tab.items.map((item, i) => (
                <AccordionItem
                  key={item.title}
                  title={item.title}
                  body={item.body}
                  isOpen={openItem === i}
                  onToggle={() => setOpenItem(openItem === i ? null : i)}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   SECTION 3 — TESTIMONIAL (light)
   ═══════════════════════════════════════════ */
function Testimonial() {
  const { ref, inView } = useReveal();
  return (
    <section className="section-py relative overflow-hidden" style={{ background: T.surface }} ref={ref}>
      <div className="absolute inset-0 dot-pattern opacity-20" />
      <div className="container-lg relative z-10">
        <motion.div
          initial="hidden" animate={inView ? "show" : "hidden"} variants={fadeUp}
          className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 lg:gap-20 items-center"
        >
          <div>
            <div className="mb-6">
              <svg width="36" height="28" viewBox="0 0 36 28" fill="none" className="opacity-15">
                <path d="M0 16C0 10 3 4 9 0l3 3C7 7 5 11 5 14h5v14H0V16zM18 16c0-6 3-12 9-16l3 3c-5 4-7 8-7 11h5v14H18V16z" fill={T.textPrimary} />
              </svg>
            </div>
            <blockquote
              className="text-[clamp(18px,2.5vw,28px)] font-light leading-[1.5] mb-8"
              style={{ fontFamily: "'Geist', sans-serif", color: T.textSecondary }}
            >
              &ldquo;Engineering corrosion-resistant systems that perform reliably is a challenge
              we embrace. Because it requires trust, we&rsquo;re 100 percent focused on quality,
              transparency, and operational excellence every step of the way.&rdquo;
            </blockquote>
            <div>
              <div className="text-[15px] font-medium" style={{ color: T.textPrimary }}>
                Technical Director
              </div>
              <div className="text-[13px] mt-1 font-light" style={{ color: T.textMuted }}>
                DTech Products Pvt. Ltd.
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div
              className="w-[240px] h-[300px] rounded-2xl overflow-hidden relative"
              style={{ background: T.card, border: `1px solid ${T.border}` }}
            >
              <div className="absolute inset-0 dot-pattern opacity-40" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none" className="opacity-15">
                  <circle cx="30" cy="22" r="12" stroke={T.textMuted} strokeWidth="1" />
                  <path d="M10 55c0-11 9-20 20-20s20 9 20 20" stroke={T.textMuted} strokeWidth="1" />
                </svg>
              </div>
              <div className="absolute bottom-3 left-3 right-3 text-center">
                <span className="text-[10px] tracking-wide" style={{ color: T.textMuted }}>Leadership Photo</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   SECTION 4 — PRODUCT SHOWCASE (light)
   ═══════════════════════════════════════════ */
function ProductShowcase() {
  const { ref, inView } = useReveal();
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <section id="technology" ref={sectionRef} className="relative overflow-hidden" style={{ background: T.bg }}>
      <Divider />
      <div className="container-lg grid grid-cols-1 lg:grid-cols-2 items-center" ref={ref}>
        <motion.div style={{ y: imgY }} className="py-20 lg:py-28 flex items-center justify-center relative">
          <div className="absolute inset-0 dot-pattern opacity-[0.25]" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as any }}
            className="relative z-10"
          >
            <svg width="300" height="320" viewBox="0 0 300 320" fill="none">
              <rect x="80" y="30" width="140" height="220" rx="70" fill={T.accentDim} stroke="rgba(98,138,209,0.25)" strokeWidth="1.5" />
              <rect x="110" y="60" width="80" height="160" rx="40" fill="rgba(98,138,209,0.06)" stroke="rgba(98,138,209,0.15)" strokeWidth="1" />
              <rect x="105" y="55" width="90" height="170" rx="45" fill="none" stroke={T.accent} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
              <line x1="200" y1="100" x2="260" y2="80" stroke="rgba(98,138,209,0.35)" strokeWidth="0.8" />
              <text x="262" y="83" fontFamily="Inter, sans-serif" fontSize="9" fill={T.textMuted}>PTFE Lining</text>
              <rect x="60" y="25" width="180" height="16" rx="3" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
              <rect x="60" y="239" width="180" height="16" rx="3" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
              {[75, 105, 195, 225].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={33} r="4" fill={T.accentDim} stroke="rgba(98,138,209,0.25)" strokeWidth="0.8" />
                  <circle cx={x} cy={247} r="4" fill={T.accentDim} stroke="rgba(98,138,209,0.25)" strokeWidth="0.8" />
                </g>
              ))}
              <rect x="130" y="255" width="40" height="40" rx="2" fill={T.white} stroke="rgba(98,138,209,0.2)" strokeWidth="1" />
              <text x="150" y="310" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="9" fill={T.textMuted} letterSpacing="0.08em">LINED VALVE ASSEMBLY</text>
            </svg>
          </motion.div>
        </motion.div>

        <div className="py-20 lg:py-28 lg:pl-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="rounded-2xl p-10 md:p-12"
            style={{ background: T.white, border: `1px solid ${T.border}` }}
          >
            <SectionLabel>End-to-End Manufacturing</SectionLabel>
            <h3 className="heading-display text-[clamp(22px,2.5vw,32px)] mb-5" style={{ color: T.textPrimary }}>
              Manufactured and
              <br />
              <span style={{ color: T.textSecondary, fontWeight: 200 }}>Tested In-House</span>
            </h3>
            <p className="text-[14px] font-light leading-[1.75] mb-8" style={{ color: T.textSecondary }}>
              We offer a comprehensive solution from polymer compounding to final hydrostatic
              certification. This vertically integrated model eliminates supply-chain risk and
              guarantees consistency across every order.
            </p>
            <div className="flex flex-col gap-3 mb-8">
              {[
                "Full chemical resistance pH 0\u201314",
                "Operating temperatures to 260\u00a0\u00b0C",
                "Pressures to 150\u00a0bar on request",
                "ATEX, CE, and IBR certified range",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: T.accent }} />
                  <span className="text-[13px] font-light" style={{ color: T.textSecondary }}>{item}</span>
                </div>
              ))}
            </div>
            <a
              href="#contact"
              className="btn-cta inline-flex items-center gap-2 px-6 py-3 rounded-full text-[13px] font-medium no-underline"
              style={{ background: T.accent, color: T.white }}
            >
              <span>Contact Us to Find Out More</span>
              <span><ArrowIcon size={12} /></span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   SECTION 5 — TRUST / CERTIFICATION STRIP
   ═══════════════════════════════════════════ */
function TrustStrip() {
  const { ref, inView } = useReveal();
  return (
    <section className="py-14" style={{ background: T.bg }} ref={ref}>
      <Divider />
      <div className="container-lg pt-14">
        <motion.div initial="hidden" animate={inView ? "show" : "hidden"} variants={fadeIn} className="flex items-center gap-6 flex-wrap">
          <span className="text-[11px] font-medium tracking-[0.1em] uppercase whitespace-nowrap" style={{ color: T.textMuted }}>
            Certified & Approved
          </span>
          <div className="flex-1 h-px min-w-[24px]" style={{ background: T.border }} />
          <div className="flex gap-2.5 flex-wrap">
            {["ISO 9001:2015", "ATEX Certified", "CE Marked", "IBR Approved", "PED Compliant", "REACH / RoHS"].map((c, i) => (
              <motion.div
                key={c}
                custom={i * 0.07}
                initial="hidden"
                animate={inView ? "show" : "hidden"}
                variants={fadeIn}
                className="px-3.5 py-1.5 rounded-full text-[12px] font-normal whitespace-nowrap"
                style={{ border: `1px solid ${T.border}`, color: T.textSecondary, background: T.surface }}
              >
                {c}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   SECTION 6 — CONTACT CTA (light, with image grid)
   ═══════════════════════════════════════════ */
function ContactCTA() {
  const { ref, inView } = useReveal();
  return (
    <section id="contact" className="section-py" style={{ background: T.surface }} ref={ref}>
      <div className="container-lg" style={{ borderTop: `1px solid ${T.border}`, paddingTop: 32 }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div initial="hidden" animate={inView ? "show" : "hidden"} variants={fadeUp}>
            <SectionLabel>Get in Touch</SectionLabel>
            <h2 className="heading-display text-[clamp(28px,3.5vw,48px)] mb-5" style={{ color: T.textPrimary }}>
              Connect with us.
              <br />
              <span style={{ color: T.textSecondary, fontWeight: 200 }}>
                Our team is here to help.
              </span>
            </h2>
            <p className="text-[15px] font-light leading-[1.7] mb-10 max-w-[420px]" style={{ color: T.textSecondary }}>
              Our team is here to provide information on our fluoropolymer technology and
              performance capabilities &mdash; from standard catalogue items to fully custom assemblies.
            </p>
            <div className="flex flex-col gap-3.5 mb-10">
              {[
                "Enquiry response within 24 hours",
                "Free technical specification review",
                "Sample units available on request",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: T.accent }} />
                  <span className="text-[13px] font-light" style={{ color: T.textSecondary }}>{item}</span>
                </div>
              ))}
            </div>
            <RippleButton
              className="btn-cta inline-flex items-center gap-2 px-8 py-4 rounded-full text-[14px] font-medium"
              style={{ background: T.accent, color: T.white }}
            >
              <span>Contact Our Team</span>
              <span><ArrowIcon /></span>
            </RippleButton>
          </motion.div>

          <motion.div
            initial="hidden"
            animate={inView ? "show" : "hidden"}
            variants={fadeUp}
            custom={0.15}
            className="grid grid-cols-2 gap-4"
          >
            {[
              { label: "Manufacturing Plant", sub: "Bharuch, Gujarat", aspect: "3/4" },
              { label: "Global Installations", sub: "Worldwide Delivery", aspect: "4/5" },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl overflow-hidden flex flex-col"
                style={{ background: T.white, border: `1px solid ${T.border}` }}
              >
                <div
                  className="relative overflow-hidden flex items-center justify-center"
                  style={{ aspectRatio: card.aspect, background: T.card }}
                >
                  <div className="absolute inset-0 dot-pattern opacity-30" />
                  <svg width="50" height="50" viewBox="0 0 50 50" fill="none" className="relative z-10 opacity-15">
                    <rect x="5" y="15" width="40" height="25" rx="3" stroke={T.textMuted} strokeWidth="1" />
                    <path d="M5 30L25 18L45 30" stroke={T.textMuted} strokeWidth="1" />
                  </svg>
                </div>
                <div className="p-4">
                  <div className="text-[13px] font-medium" style={{ color: T.textPrimary }}>{card.label}</div>
                  <div className="text-[11px] mt-1 font-light" style={{ color: T.textMuted }}>{card.sub}</div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   FOOTER (stays dark — standard pattern)
   ═══════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="pt-16 pb-8" style={{ background: T.darkBg, borderTop: `1px solid ${T.darkBorder}` }}>
      <div className="container-lg">
        <div className="mb-16">
          <h3 className="heading-display text-[clamp(24px,3vw,40px)]" style={{ color: T.darkText }}>
            Proven Fluoropolymer
            <br />
            <span style={{ color: T.darkTextSecondary, fontWeight: 200 }}>Engineering</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-14">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
                <polygon points="14,2 26,8.5 26,19.5 14,26 2,19.5 2,8.5" fill={T.accentDim} stroke={T.accent} strokeWidth="1.2" />
                <circle cx="14" cy="14" r="3" fill={T.accent} opacity="0.5" />
              </svg>
              <span className="text-[14px] font-semibold" style={{ fontFamily: "'Geist', sans-serif", color: "rgba(255,255,255,0.7)" }}>
                DTech Products
              </span>
            </div>
            <p className="text-[13px] font-light leading-[1.7] max-w-[240px]" style={{ color: T.darkTextMuted }}>
              End-to-end fluoropolymer manufacturer for corrosion-resistant fluid transfer systems.
              Bharuch, Gujarat, India.
            </p>
          </div>

          {[
            { title: "Company", links: ["About Us", "Manufacturing", "Certifications", "Careers"] },
            { title: "Resources", links: ["Technical Data", "Chemical Resistance", "Downloads", "Blog"] },
            { title: "Contact", links: ["Get a Quote", "Enquiry Form", "Export Office", "Support"] },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-[11px] font-medium tracking-[0.1em] uppercase mb-5" style={{ color: T.darkTextMuted }}>
                {col.title}
              </p>
              {col.links.map((l) => (
                <a
                  key={l}
                  href="#"
                  className="block text-[13px] font-light mb-2.5 no-underline transition-colors duration-200"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                  onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.65)")}
                  onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.3)")}
                >
                  {l}
                </a>
              ))}
            </div>
          ))}
        </div>

        <div className="grid-line-h-dark" />
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-6">
          <span className="text-[12px] font-light" style={{ color: "rgba(255,255,255,0.12)" }}>
            &copy; 2025 DTech Products Pvt. Ltd. All rights reserved.
          </span>
          <div className="flex gap-6">
            {["Privacy Policy", "Terms & Conditions", "Cookie Policy"].map((l) => (
              <a key={l} href="#" className="text-[12px] font-light no-underline transition-colors duration-200" style={{ color: "rgba(255,255,255,0.12)" }}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════
   PAGE COMPOSITION
   ═══════════════════════════════════════════ */
export default function Page() {
  return (
    <>
      <PageReveal />
      <Navbar />
      <main>
        <Hero />
        <IndustrySolutions />
        <Testimonial />
        <ProductShowcase />
        <TrustStrip />
        <ContactCTA />
      </main>
      <Footer />
    </>
  );
}
