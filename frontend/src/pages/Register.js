// src/pages/Register.js — TusharCareKitchen · Full match to Login.js effects
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

import loginBg from "../assets/login-bg.jpg";
import logo    from "../assets/logo.jpg";

const DIET_TYPES = [
  "normal", "diabetic", "liquid",
  "low-sodium", "vegetarian", "high-protein",
];

/* ─────────────────────────────────────────
   GLOBAL STYLES  (same id → injected once,
   shared with Login if both mount, harmless)
───────────────────────────────────────── */
const injectStyles = () => {
  if (document.getElementById("login-styles")) return;

  const link = document.createElement("link");
  link.rel  = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap";
  document.head.appendChild(link);

  const style    = document.createElement("style");
  style.id       = "login-styles";
  style.textContent = `
    *, *::before, *::after { box-sizing: border-box; }

    /* ── Keyframes ── */
    @keyframes fadeSlideUp   { from{opacity:0;transform:translateY(32px);}  to{opacity:1;transform:translateY(0);} }
    @keyframes fadeIn        { from{opacity:0;}                             to{opacity:1;} }
    @keyframes float         { 0%,100%{transform:translateY(0);}            50%{transform:translateY(-14px);} }
    @keyframes logoPulse     { 0%,100%{box-shadow:0 0 0 0 rgba(52,211,153,0),0 10px 30px rgba(0,0,0,.35);} 50%{box-shadow:0 0 0 10px rgba(52,211,153,.12),0 10px 30px rgba(0,0,0,.35);} }
    @keyframes shimmer       { 0%{transform:translateX(-180%) skewX(-20deg);}  100%{transform:translateX(180%) skewX(-20deg);} }
    @keyframes heartDraw     { from{stroke-dasharray:0,500;}                to{stroke-dasharray:500,0;} }
    @keyframes orbitSpin     { from{transform:rotate(0deg);}                to{transform:rotate(360deg);} }
    @keyframes accentPulse   { 0%,100%{opacity:1;}                          50%{opacity:.5;} }
    @keyframes scanLine      { 0%{top:-5%;}                                 100%{top:105%;} }
    @keyframes ripple        { 0%{transform:scale(0);opacity:.6;}           100%{transform:scale(2.5);opacity:0;} }
    @keyframes gradientShift { 0%{background-position:0% 50%;}              50%{background-position:100% 50%;}  100%{background-position:0% 50%;} }
    @keyframes borderGlow    { 0%,100%{border-color:rgba(52,211,153,.15);}  50%{border-color:rgba(52,211,153,.5);} }
    @keyframes countUp       { from{opacity:0;transform:translateY(8px);}   to{opacity:1;transform:translateY(0);} }
    @keyframes blink         { 0%,100%{opacity:1;}                          50%{opacity:0;} }
    @keyframes tiltIn        { from{transform:perspective(800px) rotateY(-8deg) rotateX(4deg);opacity:0;} to{transform:perspective(800px) rotateY(0) rotateX(0);opacity:1;} }
    @keyframes checkDraw     { from{stroke-dasharray:0,50;}                 to{stroke-dasharray:50,0;} }
    @keyframes bounce        { 0%,100%{transform:scale(1);}                 50%{transform:scale(1.12);} }
    @keyframes shake         { 0%,100%{transform:translateX(0);}            20%,60%{transform:translateX(-6px);}  40%,80%{transform:translateX(6px);} }

    /* ── Stagger helpers ── */
    .s1{animation:fadeSlideUp .7s cubic-bezier(.16,1,.3,1) both;}
    .s2{animation:fadeSlideUp .7s .1s cubic-bezier(.16,1,.3,1) both;}
    .s3{animation:fadeSlideUp .7s .18s cubic-bezier(.16,1,.3,1) both;}
    .s4{animation:fadeSlideUp .7s .26s cubic-bezier(.16,1,.3,1) both;}
    .s5{animation:fadeSlideUp .7s .34s cubic-bezier(.16,1,.3,1) both;}
    .s6{animation:fadeSlideUp .7s .42s cubic-bezier(.16,1,.3,1) both;}
    .s7{animation:fadeSlideUp .7s .50s cubic-bezier(.16,1,.3,1) both;}
    .card-anim     { animation:tiltIn .9s cubic-bezier(.16,1,.3,1) both; }
    .heartbeat-line{ animation:heartDraw 2.8s ease forwards; }
    .shake         { animation:shake .4s ease; }

    /* ── Floating label inputs ── */
    .field-wrap { position:relative; margin-bottom:14px; }
    .field-wrap label {
      position:absolute; left:16px; top:50%; transform:translateY(-50%);
      font-size:.88rem; color:rgba(255,255,255,.45); pointer-events:none;
      transition:all .25s cubic-bezier(.4,0,.2,1);
      font-family:'DM Sans',sans-serif; font-weight:400;
    }
    .field-wrap input:focus ~ label,
    .field-wrap input:not(:placeholder-shown) ~ label {
      top:10px; transform:translateY(0); font-size:.63rem;
      color:#34d399; letter-spacing:.5px; font-weight:500;
    }
    .field-wrap input,
    .field-wrap select {
      width:100%; padding:22px 16px 10px;
      background:rgba(255,255,255,.06);
      border:1px solid rgba(255,255,255,.12);
      border-radius:14px; color:#fff; font-size:.95rem;
      font-family:'DM Sans',sans-serif;
      transition:all .3s cubic-bezier(.4,0,.2,1);
      outline:none; appearance:none;
    }
    .field-wrap input::placeholder { color:transparent; }
    .field-wrap input:focus,
    .field-wrap select:focus {
      border-color:rgba(52,211,153,.6);
      background:rgba(52,211,153,.07);
      box-shadow:0 0 0 3px rgba(52,211,153,.12),0 8px 20px rgba(0,0,0,.2);
    }
    .field-wrap input:focus ~ .field-glow,
    .field-wrap select:focus ~ .field-glow { opacity:1; }
    .field-glow {
      position:absolute; inset:-1px; border-radius:15px; pointer-events:none;
      background:linear-gradient(135deg,rgba(52,211,153,.1),transparent);
      opacity:0; transition:opacity .3s ease;
    }
    .field-underline {
      position:absolute; bottom:0; left:50%; transform:translateX(-50%);
      width:0; height:2px; border-radius:2px;
      background:linear-gradient(90deg,#059669,#34d399,#6ee7b7);
      transition:width .35s cubic-bezier(.4,0,.2,1);
    }
    .field-wrap input:focus ~ .field-underline,
    .field-wrap select:focus ~ .field-underline { width:80%; }

    /* ── Submit button ── */
    .submit-btn { position:relative; overflow:hidden; transition:all .4s cubic-bezier(.4,0,.2,1) !important; }
    .submit-btn::before {
      content:""; position:absolute; inset:0;
      background:linear-gradient(135deg,#059669,#34d399,#6ee7b7,#059669);
      background-size:300% 300%; animation:gradientShift 4s ease infinite;
      opacity:0; transition:opacity .3s ease;
    }
    .submit-btn:hover:not(:disabled)::before { opacity:1; }
    .submit-btn::after {
      content:""; position:absolute; top:0; left:0; width:100%; height:100%;
      background:linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent);
      animation:shimmer 2.5s infinite;
    }
    .submit-btn:hover:not(:disabled) {
      transform:translateY(-4px) scale(1.01);
      box-shadow:0 25px 50px -10px rgba(16,185,129,.55) !important;
    }
    .submit-btn:active:not(:disabled) { transform:translateY(-1px) scale(.99); }
    .submit-btn .btn-ripple {
      position:absolute; border-radius:50%;
      background:rgba(255,255,255,.35);
      width:100px; height:100px;
      margin-top:-50px; margin-left:-50px;
      animation:ripple .6s linear; pointer-events:none;
    }

    /* ── Quick role buttons ── */
    .quick-btn {
      position:relative; overflow:hidden;
      transition:all .3s cubic-bezier(.4,0,.2,1) !important;
    }
    .quick-btn::after {
      content:""; position:absolute; inset:0;
      background:rgba(255,255,255,0); transition:background .3s ease;
    }
    .quick-btn:hover { transform:translateY(-3px) scale(1.06); }
    .quick-btn:hover::after { background:rgba(255,255,255,.1); }
    .quick-btn:active { transform:translateY(0) scale(.97); }
    .quick-btn.selected {
      box-shadow:0 0 0 2px #fff, 0 6px 20px rgba(52,211,153,.25);
      filter:brightness(1.18);
    }

    /* ── Scan line ── */
    .scan-line {
      position:absolute; left:0; right:0; height:60px; pointer-events:none; z-index:1;
      background:linear-gradient(to bottom,transparent,rgba(52,211,153,.03),transparent);
      animation:scanLine 6s linear infinite;
    }

    /* ── Particle canvas ── */
    #particle-canvas { position:absolute; inset:0; pointer-events:none; z-index:1; }

    /* ── Orbit ring ── */
    .orbit-ring {
      position:absolute; inset:-10px; border-radius:50%;
      border:1.5px dashed rgba(52,211,153,.3);
      animation:orbitSpin 8s linear infinite;
    }
    .orbit-dot {
      position:absolute; top:-4px; left:50%; transform:translateX(-50%);
      width:8px; height:8px; border-radius:50%; background:#34d399;
      box-shadow:0 0 8px #34d399;
    }

    /* ── Accent bar ── */
    .accent-bar {
      position:absolute; top:0; left:0; right:0; height:3px;
      background:linear-gradient(90deg,#059669,#34d399,#6ee7b7,#34d399,#059669);
      background-size:300% 100%; animation:gradientShift 3s ease infinite;
    }

    /* ── Success overlay ── */
    .success-overlay {
      position:absolute; inset:0;
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      background:rgba(5,150,105,.15); backdrop-filter:blur(4px);
      border-radius:28px; z-index:20; animation:fadeIn .4s ease both;
    }
    .success-circle {
      width:80px; height:80px; border-radius:50%;
      background:linear-gradient(135deg,#059669,#34d399);
      display:flex; align-items:center; justify-content:center;
      animation:bounce .6s ease both;
      box-shadow:0 15px 35px rgba(52,211,153,.4);
    }
    .success-check { animation:checkDraw .5s .3s ease both; }

    /* ── Card border glow ── */
    .card-border { animation:borderGlow 4s ease infinite; }

    /* ── Active field indicator dot ── */
    .active-dot {
      position:absolute; right:14px; top:50%; transform:translateY(-50%);
      width:6px; height:6px; border-radius:50%;
      background:#34d399; box-shadow:0 0 8px #34d399;
      animation:accentPulse 1s ease infinite;
    }

    /* ── Typewriter cursor ── */
    .tw-cursor {
      display:inline-block; width:2px; height:1em;
      background:#34d399; margin-left:2px;
      animation:blink .8s step-end infinite;
      vertical-align:text-bottom;
    }

    /* ── Two-column row ── */
    .field-row { display:flex; gap:12px; }
    .field-row > .field-wrap { flex:1; }

    /* ── Right panel scrollbar ── */
    .right-panel::-webkit-scrollbar { width:3px; }
    .right-panel::-webkit-scrollbar-thumb { background:rgba(52,211,153,.25); border-radius:10px; }

    /* ── Responsive ── */
    @media (max-width:660px) {
      .left-hide { display:none !important; }
      .split-card-r { height:auto !important; }
      .right-panel  { padding:36px 24px 28px !important; }
      .field-row    { flex-direction:column; gap:0; }
    }
  `;
  document.head.appendChild(style);
};

/* ─────────────────────────────────────────
   PARTICLE CANVAS  (identical to Login)
───────────────────────────────────────── */
const ParticleCanvas = ({ containerRef }) => {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const raf       = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");

    const resize = () => {
      if (!containerRef.current) return;
      canvas.width  = containerRef.current.offsetWidth;
      canvas.height = containerRef.current.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + 10,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -(Math.random() * 1.2 + 0.4),
      life: 1,
      decay: Math.random() * 0.006 + 0.003,
      hue: Math.random() > 0.5 ? "52,211,153" : "16,185,129",
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (particles.current.length < 35 && Math.random() < 0.3)
        particles.current.push(spawn());
      particles.current = particles.current.filter((p) => p.life > 0);
      particles.current.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue},${p.life})`;
        ctx.fill();
      });
      raf.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize", resize);
    };
  }, [containerRef]);

  return <canvas ref={canvasRef} id="particle-canvas" />;
};

/* ─────────────────────────────────────────
   TYPEWRITER  (identical to Login)
───────────────────────────────────────── */
const useTypewriter = (phrases, speed = 75, pause = 1800) => {
  const [display,  setDisplay]  = useState("");
  const [idx,      setIdx]      = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[idx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, display.length + 1));
        if (display.length + 1 === current.length)
          setTimeout(() => setDeleting(true), pause);
      } else {
        setDisplay(current.slice(0, display.length - 1));
        if (display.length - 1 === 0) {
          setDeleting(false);
          setIdx((i) => (i + 1) % phrases.length);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [display, deleting, idx, phrases, speed, pause]);

  return display;
};

/* ─────────────────────────────────────────
   3-D TILT  (identical to Login)
───────────────────────────────────────── */
const useTilt = (ref, intensity = 6) => {
  const handleMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (e.clientX - left) / width  - 0.5;
    const y = (e.clientY - top)  / height - 0.5;
    el.style.transform =
      `perspective(1000px) rotateY(${x * intensity}deg) rotateX(${-y * intensity}deg)`;
  }, [ref, intensity]);

  const handleMouseLeave = useCallback(() => {
    if (ref.current)
      ref.current.style.transform =
        "perspective(1000px) rotateY(0deg) rotateX(0deg)";
  }, [ref]);

  return { onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
};

/* ─────────────────────────────────────────
   SPOTLIGHT  (identical to Login)
───────────────────────────────────────── */
const Spotlight = () => {
  const ref = useRef(null);
  useEffect(() => {
    const move = (e) => {
      if (ref.current) {
        ref.current.style.left = `${e.clientX}px`;
        ref.current.style.top  = `${e.clientY}px`;
      }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <div
      ref={ref}
      style={{
        position:"fixed", pointerEvents:"none", zIndex:0,
        width:500, height:500,
        transform:"translate(-50%,-50%)",
        background:"radial-gradient(circle,rgba(52,211,153,.06) 0%,transparent 70%)",
        borderRadius:"50%",
        transition:"left .1s ease, top .1s ease",
      }}
    />
  );
};

/* ─────────────────────────────────────────
   MAIN REGISTER COMPONENT
───────────────────────────────────────── */
const Register = () => {
  injectStyles();

  const { login } = useAuth();
  const navigate  = useNavigate();

  const [formData, setFormData] = useState({
    name:"", email:"", password:"", confirmPassword:"",
    age:"", disease:"", dietType:"normal", wardNumber:"",
    role:"patient",
  });
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [success,     setSuccess]     = useState(false);
  const [errorShake,  setErrorShake]  = useState(false);
  const [activeField, setActiveField] = useState(null);

  const cardRef      = useRef(null);
  const containerRef = useRef(null);
  const tiltProps    = useTilt(cardRef, 6);

  const taglines = useTypewriter([
    "Register for nutritious hospital meals.",
    "Your diet, managed with care.",
    "Precision nutrition, every day.",
  ]);

  /* ── helpers ── */
  const triggerShake = () => {
    setErrorShake(true);
    setTimeout(() => setErrorShake(false), 400);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleRoleSelect = (role) => {
    setFormData((prev) => ({ ...prev, role }));
    setError("");
  };

  const handleBtnClick = (e) => {
    const btn    = e.currentTarget;
    const ripple = document.createElement("span");
    const rect   = btn.getBoundingClientRect();
    ripple.className  = "btn-ripple";
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top  = `${e.clientY - rect.top}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { name, email, password, confirmPassword } = formData;
    if (!name || !email || !password) {
      setError("Name, email, and password are required."); triggerShake(); return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters."); triggerShake(); return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match."); triggerShake(); return;
    }

    setLoading(true);
    try {
      const res = await authAPI.register({
        name, email, password, role: formData.role,
        age:        formData.age        ? parseInt(formData.age) : undefined,
        disease:    formData.disease    || undefined,
        dietType:   formData.dietType,
        wardNumber: formData.wardNumber || undefined,
      });
      setSuccess(true);
      setTimeout(() => {
        login(res.data.token, res.data.user);
        const dash = { admin:"/admin", kitchen:"/kitchen", patient:"/patient" };
        navigate(dash[res.data.user.role] || "/patient");
      }, 1300);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  /* ── Role config — same colours as Login quick-access ── */
  const roleConfig = [
    { key:"admin",   label:"Admin",   color:"rgba(124,58,237,.35)",  glow:"rgba(124,58,237,.5)"  },
    { key:"kitchen", label:"Kitchen", color:"rgba(194,65,12,.35)",   glow:"rgba(194,65,12,.5)"   },
    { key:"patient", label:"Patient", color:"rgba(3,105,161,.35)",   glow:"rgba(3,105,161,.5)"   },
  ];

  /* ── field helpers ── */
  const field = (name, label, type = "text", extra = {}) => (
    <div className="field-wrap">
      <input
        type={type} name={name} value={formData[name]}
        onChange={handleChange} placeholder=" "
        onFocus={() => setActiveField(name)}
        onBlur={() => setActiveField(null)}
        {...extra}
      />
      <label>{label}</label>
      <div className="field-glow" />
      <div className="field-underline" />
      {activeField === name && <div className="active-dot" />}
    </div>
  );

  return (
    <div style={S.page}>
      <Spotlight />

      {/* Background */}
      <div style={{ ...S.bgLayer, backgroundImage:`url(${loginBg})` }} />
      <div style={S.vignette} />

      {/* Ambient orbs */}
      <div style={{ ...S.orb, width:320, height:320, top:"-80px",    left:"-80px",  background:"rgba(16,185,129,.08)" }} />
      <div style={{ ...S.orb, width:240, height:240, bottom:"-60px", right:"-60px", background:"rgba(5,150,105,.07)"  }} />

      {/* ══════════════════════════════════════
          SPLIT CARD
      ══════════════════════════════════════ */}
      <div
        ref={cardRef}
        className={`card-anim tilt-card card-border split-card-r${errorShake ? " shake" : ""}`}
        style={S.splitCard}
        {...tiltProps}
      >
        {/* Particles */}
        <div ref={containerRef} style={S.particleWrap}>
          <ParticleCanvas containerRef={containerRef} />
        </div>

        {/* ════════════
            LEFT PANEL  — identical to Login
        ════════════ */}
        <div className="left-hide" style={S.leftPanel}>
          <div style={S.leftBg} />
          <div className="scan-line" />
          <div style={S.cornerTL} />
          <div style={S.cornerBR} />

          <div style={{ position:"relative", zIndex:2 }}>
            {/* Floating logo + orbit ring */}
            <div style={{ display:"flex", justifyContent:"center", marginBottom:18 }}>
              <div style={{ position:"relative", display:"inline-block", animation:"float 5s ease-in-out infinite" }}>
                <div style={S.miniLogo}>
                  <img src={logo} alt="Logo" style={S.miniLogoImg} />
                </div>
                <div className="orbit-ring"><div className="orbit-dot" /></div>
                <div style={S.logoGlowRing} />
              </div>
            </div>

            <div style={S.miniBrand}>
              <span style={S.miniLabel}>TusharCareKitchen</span>
            </div>

            {/* Heartbeat SVG */}
            <svg width="100%" height="44" viewBox="0 0 230 54"
              style={{ overflow:"visible", margin:"12px 0" }}>
              <polyline
                className="heartbeat-line"
                points="0,27 30,27 42,8 54,46 66,4 78,42 88,27 230,27"
                fill="none" stroke="rgba(52,211,153,.9)"
                strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              />
              <circle cx="88" cy="27" r="4" fill="#34d399"
                style={{ filter:"drop-shadow(0 0 6px #34d399)" }} />
            </svg>

            <h2 style={S.leftTitle}>Hospital Food<br />Management</h2>

            <p style={S.leftTagline}>
              {taglines}<span className="tw-cursor" />
            </p>

            {/* Stats */}
            <div style={S.statRow}>
              {[
                { num:"3",    lbl:"Roles",  icon:"◈" },
                { num:"24/7", lbl:"Uptime", icon:"⬡" },
                { num:"AES",  lbl:"Secure", icon:"◉" },
              ].map(({ num, lbl, icon }) => (
                <div key={lbl} style={S.statBox} className="stat-num-anim">
                  <div style={S.statIcon}>{icon}</div>
                  <div style={S.statNum}>{num}</div>
                  <div style={S.statLbl}>{lbl}</div>
                </div>
              ))}
            </div>

            {/* Dot grid decoration */}
            <div style={S.dotGrid}>
              {Array.from({ length:15 }).map((_, i) => (
                <div key={i} style={{ ...S.dot, opacity: Math.random() * 0.5 + 0.1 }} />
              ))}
            </div>
          </div>
        </div>

        {/* ════════════
            RIGHT PANEL — Registration form
        ════════════ */}
        <div className="right-panel" style={S.rightPanel}>
          <div className="accent-bar" />

          {/* ── Success overlay ── */}
          {success && (
            <div className="success-overlay">
              <div className="success-circle">
                <svg width="36" height="36" viewBox="0 0 36 36">
                  <polyline
                    className="success-check"
                    points="6,18 14,26 30,10"
                    fill="none" stroke="#fff"
                    strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
                    strokeDasharray="50"
                  />
                </svg>
              </div>
              <p style={{ color:"#fff", marginTop:16, fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>
                Account Created!
              </p>
              <p style={{ color:"rgba(255,255,255,.5)", fontSize:".78rem", marginTop:6 }}>
                Redirecting to your dashboard…
              </p>
            </div>
          )}

          {/* ── Header (logo + title, mirrors Login) ── */}
          <div className="s1" style={S.header}>
            <div style={S.logoMark}>
              <img src={logo} alt="Logo" style={S.logoImage} />
              <div style={S.logoShine} />
            </div>
            <div>
              <h1 style={S.title}>Create Account</h1>
              <p style={S.subtitle}>Register to start your health journey</p>
            </div>
          </div>

          {/* ── Role selector (same style as Login quick-access) ── */}
          <div className="s2" style={S.quickWrap}>
            <span style={S.quickLabel}>⚡ Select your role</span>
            <div style={S.quickGrid}>
              {roleConfig.map(({ key, label, color, glow }) => (
                <button
                  key={key}
                  type="button"
                  className={`quick-btn${formData.role === key ? " selected" : ""}`}
                  style={{ ...S.quickBtn, background: color }}
                  onClick={() => handleRoleSelect(key)}
                  onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 8px 25px ${glow}`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Error ── */}
          {error && (
            <div style={S.errorBox}>
              <span style={{ marginRight:6 }}>⚠</span>{error}
            </div>
          )}

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} noValidate autoComplete="off">

            {/* Row 1: Name + Age */}
            <div className="s3 field-row">
              {field("name", "Full Name *")}
              <div className="field-wrap" style={{ maxWidth:96 }}>
                <input
                  type="number" name="age" value={formData.age}
                  onChange={handleChange} placeholder=" "
                  min="0" max="150"
                  onFocus={() => setActiveField("age")}
                  onBlur={() => setActiveField(null)}
                />
                <label>Age</label>
                <div className="field-glow" />
                <div className="field-underline" />
                {activeField === "age" && <div className="active-dot" />}
              </div>
            </div>

            {/* Email */}
            <div className="s3">
              {field("email", "Email Address *", "email", { autoComplete:"email" })}
            </div>

            {/* Row 2: Disease + Ward */}
            <div className="s4 field-row">
              {field("disease",    "Disease / Condition")}
              {field("wardNumber", "Ward / Room No.")}
            </div>

            {/* Diet Type */}
            <div className="s4 field-wrap">
              <select
                name="dietType" value={formData.dietType}
                onChange={handleChange}
                onFocus={() => setActiveField("diet")}
                onBlur={() => setActiveField(null)}
              >
                {DIET_TYPES.map((d) => (
                  <option key={d} value={d} style={{ background:"#0a1220" }}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </select>
              {/* Always-raised label for select */}
              <label style={{
                top:"10px", transform:"none",
                fontSize:".63rem", color:"#34d399",
                fontWeight:500, letterSpacing:".5px",
              }}>
                Diet Type
              </label>
              <div className="field-glow" />
              <div className="field-underline" />
            </div>

            {/* Row 3: Password + Confirm */}
            <div className="s5 field-row">
              {field("password",        "Password *",        "password")}
              {field("confirmPassword", "Confirm Password *", "password")}
            </div>

            {/* Submit */}
            <div className="s6">
              <button
                type="submit"
                className="submit-btn"
                style={S.submitBtn}
                disabled={loading || success}
                onClick={handleBtnClick}
              >
                <span style={{ position:"relative", zIndex:1 }}>
                  {loading ? (
                    <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                      <svg width="18" height="18" viewBox="0 0 18 18"
                        style={{ animation:"orbitSpin .8s linear infinite" }}>
                        <circle cx="9" cy="9" r="7" fill="none"
                          stroke="rgba(255,255,255,.3)" strokeWidth="2"/>
                        <path d="M9 2 A7 7 0 0 1 16 9" fill="none"
                          stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      Creating Account…
                    </span>
                  ) : "Create Account →"}
                </span>
              </button>
            </div>
          </form>

          <p className="s7" style={S.footer}>
            Already have an account?{" "}
            <Link to="/login" style={S.footerLink}>Sign in</Link>
          </p>

          <div style={S.bottomLine} />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   STYLES  (mirrors Login.js S object 1:1)
───────────────────────────────────────── */
const S = {
  page: {
    minHeight:"100vh", width:"100%", position:"relative",
    display:"flex", alignItems:"center", justifyContent:"center",
    padding:"24px", fontFamily:"'DM Sans',sans-serif", overflow:"hidden",
  },
  bgLayer: {
    position:"fixed", inset:0,
    backgroundSize:"cover", backgroundPosition:"center",
    backgroundAttachment:"fixed", zIndex:-2,
  },
  vignette: {
    position:"fixed", inset:0, zIndex:-1,
    background:"radial-gradient(ellipse at center,rgba(0,0,0,.2) 0%,rgba(0,0,0,.65) 100%)",
  },
  orb: {
    position:"fixed", borderRadius:"50%",
    filter:"blur(80px)", pointerEvents:"none", zIndex:-1,
  },

  splitCard: {
    position:"relative", zIndex:10,
    display:"flex", width:"100%", maxWidth:940,
    borderRadius:28, overflow:"hidden",
    boxShadow:"0 50px 120px -20px rgba(0,0,0,.7),0 0 0 1px rgba(52,211,153,.15)",
    backdropFilter:"blur(4px)",
    transition:"transform .15s ease, box-shadow .3s ease",
  },
  particleWrap: {
    position:"absolute", inset:0, pointerEvents:"none", zIndex:1, overflow:"hidden",
  },

  /* Left */
  leftPanel: {
    width:"34%", minWidth:230,
    position:"relative", display:"flex", flexDirection:"column",
    justifyContent:"center", padding:"38px 24px", overflow:"hidden",
  },
  leftBg: {
    position:"absolute", inset:0,
    background:"linear-gradient(160deg,rgba(5,46,22,.55) 0%,rgba(13,31,53,.6) 100%)",
    backdropFilter:"blur(14px)",
  },
  cornerTL: {
    position:"absolute", top:16, left:16, width:28, height:28,
    borderTop:"2px solid rgba(52,211,153,.5)",
    borderLeft:"2px solid rgba(52,211,153,.5)", borderRadius:"4px 0 0 0",
  },
  cornerBR: {
    position:"absolute", bottom:16, right:16, width:28, height:28,
    borderBottom:"2px solid rgba(52,211,153,.5)",
    borderRight:"2px solid rgba(52,211,153,.5)", borderRadius:"0 0 4px 0",
  },
  miniLogo: {
    width:130, height:130,
    background:"rgba(255,255,255,.96)", borderRadius:24,
    display:"flex", alignItems:"center", justifyContent:"center",
    overflow:"hidden",
    border:"2px solid rgba(52,211,153,.4)",
    boxShadow:"0 20px 50px rgba(0,0,0,.5),0 0 0 8px rgba(52,211,153,.08)",
  },
  miniLogoImg: { width:"100%", height:"100%", objectFit:"contain", padding:10 },
  logoGlowRing: {
    position:"absolute", inset:-20, borderRadius:"50%", pointerEvents:"none",
    background:"radial-gradient(circle,rgba(52,211,153,.12) 0%,transparent 70%)",
  },
  miniBrand: { textAlign:"center", marginBottom:4 },
  miniLabel: {
    fontSize:".76rem", fontWeight:700, color:"rgba(255,255,255,.9)",
    textTransform:"uppercase", letterSpacing:"2px",
  },
  leftTitle: {
    fontFamily:"'Cormorant Garamond',serif", fontSize:"1.65rem",
    fontWeight:700, color:"#fff", margin:"10px 0 6px", textAlign:"center",
    textShadow:"0 2px 20px rgba(0,0,0,.5)",
  },
  leftTagline: {
    fontSize:".75rem", color:"rgba(255,255,255,.75)",
    margin:"0 0 20px", textAlign:"center", minHeight:"1.4em",
  },
  statRow: { display:"flex", gap:8 },
  statBox: {
    flex:1, background:"rgba(52,211,153,.1)",
    border:"1px solid rgba(52,211,153,.2)",
    borderRadius:12, padding:"10px 8px", textAlign:"center",
    backdropFilter:"blur(8px)", transition:"all .3s ease",
  },
  statIcon: { fontSize:".8rem", color:"rgba(52,211,153,.7)", marginBottom:2 },
  statNum:  { fontSize:"1.05rem", fontWeight:700, color:"#34d399" },
  statLbl:  {
    fontSize:".58rem", color:"rgba(255,255,255,.6)",
    marginTop:3, textTransform:"uppercase", letterSpacing:".5px",
  },
  dotGrid: { display:"flex", flexWrap:"wrap", gap:8, marginTop:20, justifyContent:"center" },
  dot:     { width:4, height:4, borderRadius:"50%", background:"rgba(52,211,153,.6)" },

  /* Right */
  rightPanel: {
    flex:1, position:"relative",
    background:"rgba(8,16,34,.82)", backdropFilter:"blur(24px)",
    padding:"38px 38px 28px", overflowY:"auto",
  },
  header: { display:"flex", alignItems:"center", gap:14, marginBottom:18 },
  logoMark: {
    width:70, height:70,
    background:"#fff", borderRadius:16,
    display:"flex", alignItems:"center", justifyContent:"center",
    animation:"logoPulse 4s ease-in-out infinite",
    overflow:"hidden", position:"relative",
    border:"1px solid rgba(52,211,153,.3)", flexShrink:0,
  },
  logoImage: { width:"88%", height:"88%", objectFit:"contain" },
  logoShine: {
    position:"absolute", top:0, left:"-40%", width:"30%", height:"100%",
    background:"linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent)",
    animation:"shimmer 3s 1s ease infinite", transform:"skewX(-20deg)",
  },
  title: {
    fontFamily:"'Cormorant Garamond',serif",
    fontSize:"1.9rem", fontWeight:700, color:"#fff", margin:0, letterSpacing:"-.5px",
  },
  subtitle: {
    fontSize:".68rem", color:"rgba(255,255,255,.45)",
    textTransform:"uppercase", letterSpacing:"1px", marginTop:4,
  },
  quickWrap: {
    background:"rgba(255,255,255,.04)",
    border:"1px solid rgba(255,255,255,.08)",
    borderRadius:14, padding:"12px 14px", marginBottom:16,
  },
  quickLabel: {
    display:"block", fontSize:".6rem", color:"rgba(255,255,255,.4)",
    textAlign:"center", marginBottom:10,
    textTransform:"uppercase", letterSpacing:"1px",
  },
  quickGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 },
  quickBtn: {
    border:"1px solid rgba(255,255,255,.15)", color:"#fff",
    padding:"9px 8px", borderRadius:10,
    fontSize:".75rem", fontWeight:600, cursor:"pointer", letterSpacing:".3px",
  },
  errorBox: {
    background:"rgba(239,68,68,.15)", border:"1px solid rgba(248,113,113,.4)",
    borderRadius:10, padding:"10px 14px", marginBottom:14,
    color:"#fca5a5", fontSize:".82rem", display:"flex", alignItems:"center",
  },
  submitBtn: {
    width:"100%", padding:"14px",
    background:"linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)",
    border:"none", borderRadius:14, color:"#fff",
    fontWeight:700, fontSize:".95rem", cursor:"pointer",
    boxShadow:"0 10px 30px rgba(16,185,129,.35)",
    fontFamily:"'DM Sans',sans-serif", letterSpacing:".3px",
  },
  footer: {
    marginTop:18, textAlign:"center",
    fontSize:".83rem", color:"rgba(255,255,255,.4)",
  },
  footerLink: {
    color:"#34d399", fontWeight:600, textDecoration:"none",
    borderBottom:"1px solid rgba(52,211,153,.3)", paddingBottom:1,
    transition:"all .2s ease",
  },
  bottomLine: {
    marginTop:18, height:1,
    background:"linear-gradient(90deg,transparent,rgba(52,211,153,.2),transparent)",
  },
};

export default Register;