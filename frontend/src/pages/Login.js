// src/pages/Login.js - TusharCareKitchen Ultimate Interactive Redesign
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

import loginBg from "../assets/login-bg.jpg";
import logo from "../assets/logo.jpg";

/* ─────────────────────────────────────────
   GLOBAL STYLES  (injected once)
───────────────────────────────────────── */
const injectStyles = () => {
  if (document.getElementById("login-styles")) return;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap";
  document.head.appendChild(link);

  const style = document.createElement("style");
  style.id = "login-styles";
  style.textContent = `
    *, *::before, *::after { box-sizing: border-box; }

    /* ── Keyframes ── */
    @keyframes fadeSlideUp   { from { opacity:0; transform:translateY(32px);} to { opacity:1; transform:translateY(0);} }
    @keyframes fadeIn        { from { opacity:0; } to { opacity:1; } }
    @keyframes float         { 0%,100%{transform:translateY(0px);} 50%{transform:translateY(-14px);} }
    @keyframes logoPulse     { 0%,100%{box-shadow:0 0 0 0 rgba(52,211,153,0.0),0 10px 30px rgba(0,0,0,0.35);} 50%{box-shadow:0 0 0 10px rgba(52,211,153,0.12),0 10px 30px rgba(0,0,0,0.35);} }
    @keyframes shimmer       { 0%{transform:translateX(-180%) skewX(-20deg);} 100%{transform:translateX(180%) skewX(-20deg);} }
    @keyframes heartDraw     { from{stroke-dasharray:0,500;} to{stroke-dasharray:500,0;} }
    @keyframes orbitSpin     { from{transform:rotate(0deg);} to{transform:rotate(360deg);} }
    @keyframes particleDrift { 0%{transform:translateY(0) translateX(0) scale(1);opacity:0.6;} 50%{opacity:1;} 100%{transform:translateY(-80px) translateX(20px) scale(0.5);opacity:0;} }
    @keyframes accentPulse   { 0%,100%{opacity:1;} 50%{opacity:0.5;} }
    @keyframes scanLine      { 0%{top:-5%;} 100%{top:105%;} }
    @keyframes ripple        { 0%{transform:scale(0);opacity:0.6;} 100%{transform:scale(2.5);opacity:0;} }
    @keyframes gradientShift { 0%{background-position:0% 50%;} 50%{background-position:100% 50%;} 100%{background-position:0% 50%;} }
    @keyframes borderGlow    { 0%,100%{border-color:rgba(52,211,153,0.15);} 50%{border-color:rgba(52,211,153,0.5);} }
    @keyframes countUp       { from{opacity:0;transform:translateY(8px);} to{opacity:1;transform:translateY(0);} }
    @keyframes typewriter    { from{width:0;} to{width:100%;} }
    @keyframes blink         { 0%,100%{opacity:1;} 50%{opacity:0;} }
    @keyframes tiltIn        { from{transform:perspective(800px) rotateY(-8deg) rotateX(4deg);opacity:0;} to{transform:perspective(800px) rotateY(0deg) rotateX(0deg);opacity:1;} }
    @keyframes particleFloat {
      0%   { transform: translateY(100vh) scale(0); opacity: 0; }
      10%  { opacity: 1; }
      90%  { opacity: 0.6; }
      100% { transform: translateY(-10vh) scale(1); opacity: 0; }
    }
    @keyframes checkDraw     { from{stroke-dasharray:0,50;} to{stroke-dasharray:50,0;} }
    @keyframes bounce        { 0%,100%{transform:scale(1);} 50%{transform:scale(1.12);} }

    /* ── Stagger helpers ── */
    .s1{animation:fadeSlideUp 0.7s cubic-bezier(0.16,1,0.3,1) both;}
    .s2{animation:fadeSlideUp 0.7s 0.12s cubic-bezier(0.16,1,0.3,1) both;}
    .s3{animation:fadeSlideUp 0.7s 0.22s cubic-bezier(0.16,1,0.3,1) both;}
    .s4{animation:fadeSlideUp 0.7s 0.32s cubic-bezier(0.16,1,0.3,1) both;}
    .s5{animation:fadeSlideUp 0.7s 0.42s cubic-bezier(0.16,1,0.3,1) both;}
    .s6{animation:fadeSlideUp 0.7s 0.52s cubic-bezier(0.16,1,0.3,1) both;}
    .card-anim{animation:tiltIn 0.9s cubic-bezier(0.16,1,0.3,1) both;}
    .heartbeat-line{animation:heartDraw 2.8s ease forwards;}

    /* ── Input floating label ── */
    .field-wrap { position:relative; margin-bottom:18px; }
    .field-wrap label {
      position:absolute; left:16px; top:50%; transform:translateY(-50%);
      font-size:0.88rem; color:rgba(255,255,255,0.45); pointer-events:none;
      transition:all 0.25s cubic-bezier(0.4,0,0.2,1);
      font-family:'DM Sans',sans-serif; font-weight:400;
    }
    .field-wrap input:focus ~ label,
    .field-wrap input:not(:placeholder-shown) ~ label {
      top:10px; transform:translateY(0); font-size:0.65rem;
      color:#34d399; letter-spacing:0.5px; font-weight:500;
    }
    .field-wrap input {
      width:100%; padding:22px 16px 10px;
      background:rgba(255,255,255,0.06);
      border:1px solid rgba(255,255,255,0.12);
      border-radius:14px; color:#fff; font-size:0.95rem;
      font-family:'DM Sans',sans-serif;
      transition:all 0.3s cubic-bezier(0.4,0,0.2,1);
      outline:none;
    }
    .field-wrap input::placeholder { color:transparent; }
    .field-wrap input:focus {
      border-color:rgba(52,211,153,0.6);
      background:rgba(52,211,153,0.07);
      box-shadow:0 0 0 3px rgba(52,211,153,0.12), 0 8px 20px rgba(0,0,0,0.2);
    }
    .field-wrap input:focus ~ .field-glow { opacity:1; }
    .field-glow {
      position:absolute; inset:-1px; border-radius:15px; pointer-events:none;
      background:linear-gradient(135deg,rgba(52,211,153,0.1),transparent);
      opacity:0; transition:opacity 0.3s ease;
    }
    .field-underline {
      position:absolute; bottom:0; left:50%; transform:translateX(-50%);
      width:0; height:2px; border-radius:2px;
      background:linear-gradient(90deg,#059669,#34d399,#6ee7b7);
      transition:width 0.35s cubic-bezier(0.4,0,0.2,1);
    }
    .field-wrap input:focus ~ .field-underline { width:80%; }

    /* ── Submit button ── */
    .submit-btn {
      position:relative; overflow:hidden;
      transition:all 0.4s cubic-bezier(0.4,0,0.2,1) !important;
    }
    .submit-btn::before {
      content:"";
      position:absolute; inset:0;
      background:linear-gradient(135deg,#059669,#34d399,#6ee7b7,#059669);
      background-size:300% 300%;
      animation:gradientShift 4s ease infinite;
      opacity:0; transition:opacity 0.3s ease;
    }
    .submit-btn:hover:not(:disabled)::before { opacity:1; }
    .submit-btn::after {
      content:"";
      position:absolute; top:0; left:0; width:100%; height:100%;
      background:linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent);
      animation:shimmer 2.5s infinite;
    }
    .submit-btn:hover:not(:disabled) {
      transform:translateY(-4px) scale(1.01);
      box-shadow:0 25px 50px -10px rgba(16,185,129,0.55) !important;
    }
    .submit-btn:active:not(:disabled) { transform:translateY(-1px) scale(0.99); }
    .submit-btn .btn-ripple {
      position:absolute; border-radius:50%;
      background:rgba(255,255,255,0.35);
      width:100px; height:100px;
      margin-top:-50px; margin-left:-50px;
      animation:ripple 0.6s linear;
      pointer-events:none;
    }

    /* ── Quick access buttons ── */
    .quick-btn {
      position:relative; overflow:hidden;
      transition:all 0.3s cubic-bezier(0.4,0,0.2,1) !important;
    }
    .quick-btn::after {
      content:""; position:absolute; inset:0;
      background:rgba(255,255,255,0);
      transition:background 0.3s ease;
    }
    .quick-btn:hover { transform:translateY(-3px) scale(1.06); }
    .quick-btn:hover::after { background:rgba(255,255,255,0.1); }
    .quick-btn:active { transform:translateY(0) scale(0.97); }

    /* ── Scan line overlay ── */
    .scan-line {
      position:absolute; left:0; right:0; height:60px; pointer-events:none; z-index:1;
      background:linear-gradient(to bottom,transparent,rgba(52,211,153,0.03),transparent);
      animation:scanLine 6s linear infinite;
    }

    /* ── Floating particles canvas ── */
    #particle-canvas { position:absolute; inset:0; pointer-events:none; z-index:1; }

    /* ── Ambient glow orbs ── */
    .orb {
      position:absolute; border-radius:50%; filter:blur(60px);
      pointer-events:none; z-index:0; animation:orbitSpin 20s linear infinite;
    }

    /* ── Stat counter ── */
    .stat-num-anim { animation:countUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }

    /* ── Logo orbit ring ── */
    .orbit-ring {
      position:absolute; inset:-10px; border-radius:50%;
      border:1.5px dashed rgba(52,211,153,0.3);
      animation:orbitSpin 8s linear infinite;
    }
    .orbit-dot {
      position:absolute; top:-4px; left:50%; transform:translateX(-50%);
      width:8px; height:8px; border-radius:50%; background:#34d399;
      box-shadow:0 0 8px #34d399;
    }

    /* ── Success overlay ── */
    .success-overlay {
      position:absolute; inset:0; display:flex;
      flex-direction:column; align-items:center; justify-content:center;
      background:rgba(5,150,105,0.15); backdrop-filter:blur(4px);
      border-radius:28px; z-index:20; animation:fadeIn 0.4s ease both;
    }
    .success-circle {
      width:80px; height:80px; border-radius:50%;
      background:linear-gradient(135deg,#059669,#34d399);
      display:flex; align-items:center; justify-content:center;
      animation:bounce 0.6s ease both;
      box-shadow:0 15px 35px rgba(52,211,153,0.4);
    }
    .success-check { animation:checkDraw 0.5s 0.3s ease both; }

    /* ── Tilt card ── */
    .tilt-card { transform-style:preserve-3d; will-change:transform; }

    /* ── Accent bar gradient animation ── */
    .accent-bar {
      position:absolute; top:0; left:0; right:0; height:3px;
      background:linear-gradient(90deg,#059669,#34d399,#6ee7b7,#34d399,#059669);
      background-size:300% 100%;
      animation:gradientShift 3s ease infinite;
    }

    /* ── Border glow on card ── */
    .card-border { animation:borderGlow 4s ease infinite; }

    /* ── Error shake ── */
    @keyframes shake { 0%,100%{transform:translateX(0);} 20%,60%{transform:translateX(-6px);} 40%,80%{transform:translateX(6px);} }
    .shake { animation:shake 0.4s ease; }

    /* ── Typewriter cursor ── */
    .tw-cursor { display:inline-block; width:2px; height:1em; background:#34d399; margin-left:2px; animation:blink 0.8s step-end infinite; vertical-align:text-bottom; }
  `;
  document.head.appendChild(style);
};

/* ─────────────────────────────────────────
   PARTICLE SYSTEM  (canvas-based)
───────────────────────────────────────── */
const ParticleCanvas = ({ containerRef }) => {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const raf = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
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

    const MAX = 35;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (particles.current.length < MAX && Math.random() < 0.3)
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
    return () => { cancelAnimationFrame(raf.current); window.removeEventListener("resize", resize); };
  }, [containerRef]);

  return <canvas ref={canvasRef} id="particle-canvas" />;
};

/* ─────────────────────────────────────────
   TYPEWRITER  (cycles through subtitles)
───────────────────────────────────────── */
const useTypewriter = (phrases, speed = 75, pause = 1800) => {
  const [display, setDisplay] = useState("");
  const [idx, setIdx] = useState(0);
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
   3-D TILT  (mouse-over card)
───────────────────────────────────────── */
const useTilt = (ref, intensity = 8) => {
  const handleMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (e.clientX - left) / width  - 0.5;
    const y = (e.clientY - top)  / height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * intensity}deg) rotateX(${-y * intensity}deg)`;
  }, [ref, intensity]);

  const handleMouseLeave = useCallback(() => {
    if (ref.current)
      ref.current.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
  }, [ref]);

  return { onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
};

/* ─────────────────────────────────────────
   SPOTLIGHT  (follows cursor over page)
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
        position: "fixed", pointerEvents: "none", zIndex: 0,
        width: 500, height: 500,
        transform: "translate(-50%,-50%)",
        background: "radial-gradient(circle, rgba(52,211,153,0.06) 0%, transparent 70%)",
        borderRadius: "50%", transition: "left 0.1s ease, top 0.1s ease",
      }}
    />
  );
};

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
const Login = () => {
  injectStyles();
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorShake, setErrorShake] = useState(false);
  const [activeField, setActiveField] = useState(null);

  const cardRef     = useRef(null);
  const containerRef = useRef(null);
  const tiltProps   = useTilt(cardRef, 6);

  const taglines = useTypewriter([
    "Nutritious meals, delivered with care.",
    "Precision diet management.",
    "Hospital nutrition, reimagined.",
  ]);

  if (isAuthenticated) {
    const dash = { admin: "/admin", kitchen: "/kitchen", patient: "/patient" };
    navigate(dash[user.role] || "/patient");
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const triggerShake = () => {
    setErrorShake(true);
    setTimeout(() => setErrorShake(false), 400);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields.");
      triggerShake();
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.login(formData);
      setSuccess(true);
      setTimeout(() => {
        login(res.data.token, res.data.user);
        const dash = { admin: "/admin", kitchen: "/kitchen", patient: "/patient" };
        navigate(dash[res.data.user.role] || "/patient");
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  // Ripple on button click
  const handleBtnClick = (e) => {
    const btn = e.currentTarget;
    const ripple = document.createElement("span");
    const rect   = btn.getBoundingClientRect();
    ripple.className = "btn-ripple";
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top  = `${e.clientY - rect.top}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  };

  const quickRoles = [
    { label: "Admin",   email: "admin@hospital.com",   pass: "admin123",   color: "rgba(124,58,237,0.35)", glow: "rgba(124,58,237,0.5)"  },
    { label: "Kitchen", email: "kitchen@hospital.com", pass: "kitchen123", color: "rgba(194,65,12,0.35)",  glow: "rgba(194,65,12,0.5)"   },
    { label: "Patient", email: "patient@hospital.com", pass: "patient123", color: "rgba(3,105,161,0.35)",  glow: "rgba(3,105,161,0.5)"   },
  ];

  return (
    <div style={S.page}>
      {/* ── Mouse spotlight ── */}
      <Spotlight />

      {/* ── Background (your original image, unchanged) ── */}
      <div style={{ ...S.bgLayer, backgroundImage: `url(${loginBg})` }} />

      {/* ── Dark vignette overlay ── */}
      <div style={S.vignette} />

      {/* ── Ambient orbs ── */}
      <div style={{ ...S.orb, width:320, height:320, top:"-80px", left:"-80px",   background:"rgba(16,185,129,0.08)" }} />
      <div style={{ ...S.orb, width:240, height:240, bottom:"-60px", right:"-60px", background:"rgba(5,150,105,0.07)"  }} />

      {/* ── Split card ── */}
      <div
        ref={cardRef}
        className={`card-anim tilt-card card-border ${errorShake ? "shake" : ""}`}
        style={S.splitCard}
        {...tiltProps}
      >
        {/* Particle system inside card */}
        <div ref={containerRef} style={S.particleWrap}>
          <ParticleCanvas containerRef={containerRef} />
        </div>

        {/* ══ LEFT PANEL ══ */}
        <div style={S.leftPanel}>
          <div style={S.leftBg} />
          <div className="scan-line" />

          {/* Corner decoration */}
          <div style={S.cornerTL} />
          <div style={S.cornerBR} />

          <div style={{ position:"relative", zIndex:2 }}>
            {/* Floating logo with orbit ring */}
            <div style={{ display:"flex", justifyContent:"center", marginBottom:18 }}>
              <div style={{ position:"relative", display:"inline-block", animation:"float 5s ease-in-out infinite" }}>
                <div style={S.miniLogo}>
                  <img src={logo} alt="Logo" style={S.miniLogoImg} />
                </div>
                <div className="orbit-ring"><div className="orbit-dot" /></div>
                {/* Inner glow ring */}
                <div style={S.logoGlowRing} />
              </div>
            </div>

            <div style={S.miniBrand}>
              <span style={S.miniLabel}>TusharCareKitchen</span>
            </div>

            {/* Heartbeat SVG */}
            <svg width="100%" height="44" viewBox="0 0 230 54" style={{ overflow:"visible", margin:"12px 0" }}>
              <polyline
                className="heartbeat-line"
                points="0,27 30,27 42,8 54,46 66,4 78,42 88,27 230,27"
                fill="none" stroke="rgba(52,211,153,0.9)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              />
              <circle cx="88" cy="27" r="4" fill="#34d399" style={{ filter:"drop-shadow(0 0 6px #34d399)" }} />
            </svg>

            <h2 style={S.leftTitle}>Hospital Food<br />Management</h2>

            {/* Typewriter tagline */}
            <p style={S.leftTagline}>
              {taglines}<span className="tw-cursor" />
            </p>

            {/* Stats */}
            <div style={S.statRow}>
              {[
                { num: "3",   lbl: "Roles",  icon: "◈" },
                { num: "24/7",lbl: "Uptime", icon: "⬡" },
                { num: "AES", lbl: "Secure", icon: "◉" },
              ].map(({ num, lbl, icon }, i) => (
                <div key={lbl} style={S.statBox} className="stat-num-anim" data-delay={i * 0.15}>
                  <div style={S.statIcon}>{icon}</div>
                  <div style={S.statNum}>{num}</div>
                  <div style={S.statLbl}>{lbl}</div>
                </div>
              ))}
            </div>

            {/* Decorative grid dots */}
            <div style={S.dotGrid}>
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} style={{ ...S.dot, opacity: Math.random() * 0.5 + 0.1 }} />
              ))}
            </div>
          </div>
        </div>

        {/* ══ RIGHT PANEL ══ */}
        <div style={S.rightPanel}>
          <div className="accent-bar" />

          {/* Success overlay */}
          {success && (
            <div className="success-overlay">
              <div className="success-circle">
                <svg width="36" height="36" viewBox="0 0 36 36">
                  <polyline className="success-check" points="6,18 14,26 30,10" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="50" />
                </svg>
              </div>
              <p style={{ color:"#fff", marginTop:16, fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Access Granted!</p>
            </div>
          )}

          {/* Header */}
          <div className="s1" style={S.header}>
            <div style={S.logoMark}>
              <img src={logo} alt="Logo" style={S.logoImage} />
              <div style={S.logoShine} />
            </div>
            <div>
              <h1 style={S.title}>Welcome Back</h1>
              <p style={S.subtitle}>Sign in to continue your session</p>
            </div>
          </div>

          {/* Quick access */}
          <div className="s2" style={S.quickWrap}>
            <span style={S.quickLabel}>⚡ Quick access</span>
            <div style={S.quickGrid}>
              {quickRoles.map(({ label, email, pass, color, glow }) => (
                <button
                  key={label}
                  type="button"
                  className="quick-btn"
                  onClick={() => setFormData({ email, password: pass })}
                  style={{ ...S.quickBtn, background: color }}
                  onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 8px 25px ${glow}`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="s3" style={S.errorBox}>
              <span style={{ marginRight:6 }}>⚠</span>{error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="s3 field-wrap">
              <input
                type="email" name="email" id="email"
                value={formData.email} onChange={handleChange}
                placeholder=" "
                onFocus={() => setActiveField("email")}
                onBlur={() => setActiveField(null)}
                autoComplete="email"
              />
              <label htmlFor="email">Email address</label>
              <div className="field-glow" />
              <div className="field-underline" />
              {/* Activity indicator dot */}
              {activeField === "email" && <div style={S.activeDot} />}
            </div>

            {/* Password */}
            <div className="s4 field-wrap">
              <input
                type="password" name="password" id="password"
                value={formData.password} onChange={handleChange}
                placeholder=" "
                onFocus={() => setActiveField("password")}
                onBlur={() => setActiveField(null)}
                autoComplete="current-password"
              />
              <label htmlFor="password">Password</label>
              <div className="field-glow" />
              <div className="field-underline" />
              {activeField === "password" && <div style={S.activeDot} />}
            </div>

            {/* Submit */}
            <div className="s5">
              <button
                type="submit"
                className="submit-btn"
                style={S.submitBtn}
                disabled={loading}
                onClick={handleBtnClick}
              >
                <span style={{ position:"relative", zIndex:1 }}>
                  {loading ? (
                    <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                      <svg width="18" height="18" viewBox="0 0 18 18" style={{ animation:"orbitSpin 0.8s linear infinite" }}>
                        <circle cx="9" cy="9" r="7" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
                        <path d="M9 2 A7 7 0 0 1 16 9" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      Verifying…
                    </span>
                  ) : "Sign In →"}
                </span>
              </button>
            </div>
          </form>

          <p className="s6" style={S.footer}>
            New here?{" "}
            <Link to="/register" style={S.footerLink}>
              Create an account
            </Link>
          </p>

          {/* Bottom decorative line */}
          <div style={S.bottomLine} />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   STYLES  (static / JS-object)
───────────────────────────────────────── */
const S = {
  page: {
    minHeight: "100vh", width: "100%", position: "relative",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "24px", fontFamily: "'DM Sans', sans-serif", overflow: "hidden",
  },
  bgLayer: {
    position: "fixed", inset: 0,
    backgroundSize: "cover", backgroundPosition: "center",
    backgroundAttachment: "fixed",
    zIndex: -2,
  },
  vignette: {
    position: "fixed", inset: 0, zIndex: -1,
    background: "radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%)",
  },
  orb: {
    position: "fixed", borderRadius: "50%",
    filter: "blur(80px)", pointerEvents: "none", zIndex: -1,
  },
  splitCard: {
    position: "relative", zIndex: 10,
    display: "flex", width: "100%", maxWidth: 880,
    borderRadius: 28, overflow: "hidden",
    boxShadow: "0 50px 120px -20px rgba(0,0,0,0.7), 0 0 0 1px rgba(52,211,153,0.15)",
    backdropFilter: "blur(4px)",
    transition: "transform 0.15s ease, box-shadow 0.3s ease",
  },
  particleWrap: {
    position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1, overflow: "hidden",
  },

  /* ── Left ── */
  leftPanel: {
    width: "38%", position: "relative", display: "flex", flexDirection: "column",
    justifyContent: "center", padding: "38px 26px", overflow: "hidden",
  },
  leftBg: {
    position: "absolute", inset: 0,
    background: "linear-gradient(160deg, rgba(5,46,22,0.55) 0%, rgba(13,31,53,0.6) 100%)",
    backdropFilter: "blur(14px)",
  },
  cornerTL: {
    position: "absolute", top: 16, left: 16, width: 28, height: 28,
    borderTop: "2px solid rgba(52,211,153,0.5)", borderLeft: "2px solid rgba(52,211,153,0.5)",
    borderRadius: "4px 0 0 0",
  },
  cornerBR: {
    position: "absolute", bottom: 16, right: 16, width: 28, height: 28,
    borderBottom: "2px solid rgba(52,211,153,0.5)", borderRight: "2px solid rgba(52,211,153,0.5)",
    borderRadius: "0 0 4px 0",
  },
  miniLogo: {
    width: 140, height: 140,
    background: "rgba(255,255,255,0.96)", borderRadius: "26px",
    display: "flex", alignItems: "center", justifyContent: "center",
    overflow: "hidden",
    border: "2px solid rgba(52,211,153,0.4)",
    boxShadow: "0 20px 50px rgba(0,0,0,0.5), 0 0 0 8px rgba(52,211,153,0.08)",
  },
  miniLogoImg: { width: "100%", height: "100%", objectFit: "contain", padding: "10px" },
  logoGlowRing: {
    position: "absolute", inset: -20, borderRadius: "50%", pointerEvents: "none",
    background: "radial-gradient(circle, rgba(52,211,153,0.12) 0%, transparent 70%)",
  },
  miniBrand: { textAlign: "center", marginBottom: 4 },
  miniLabel: {
    fontSize: "0.78rem", fontWeight: 700, color: "rgba(255,255,255,0.9)",
    textTransform: "uppercase", letterSpacing: "2px",
  },
  leftTitle: {
    fontFamily: "'Cormorant Garamond', serif", fontSize: "1.65rem",
    fontWeight: 700, color: "#fff", margin: "10px 0 6px", textAlign: "center",
    textShadow: "0 2px 20px rgba(0,0,0,0.5)",
  },
  leftTagline: {
    fontSize: "0.75rem", color: "rgba(255,255,255,0.75)",
    margin: "0 0 20px", textAlign: "center", minHeight: "1.4em",
  },
  statRow: { display: "flex", gap: 8 },
  statBox: {
    flex: 1, background: "rgba(52,211,153,0.1)",
    border: "1px solid rgba(52,211,153,0.2)",
    borderRadius: 12, padding: "10px 8px", textAlign: "center",
    backdropFilter: "blur(8px)",
    transition: "all 0.3s ease",
  },
  statIcon: { fontSize: "0.8rem", color: "rgba(52,211,153,0.7)", marginBottom: 2 },
  statNum: { fontSize: "1.05rem", fontWeight: 700, color: "#34d399" },
  statLbl: { fontSize: "0.58rem", color: "rgba(255,255,255,0.6)", marginTop: 3, textTransform: "uppercase", letterSpacing: "0.5px" },
  dotGrid: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 20, justifyContent: "center" },
  dot: { width: 4, height: 4, borderRadius: "50%", background: "rgba(52,211,153,0.6)" },

  /* ── Right ── */
  rightPanel: {
    flex: 1, position: "relative",
    background: "rgba(8,16,34,0.82)", backdropFilter: "blur(24px)",
    padding: "44px 40px 32px",
  },
  header: { display: "flex", alignItems: "center", gap: 14, marginBottom: 22 },
  logoMark: {
    width: 76, height: 76,
    background: "#fff", borderRadius: "18px",
    display: "flex", alignItems: "center", justifyContent: "center",
    animation: "logoPulse 4s ease-in-out infinite",
    overflow: "hidden", position: "relative",
    border: "1px solid rgba(52,211,153,0.3)",
    flexShrink: 0,
  },
  logoImage: { width: "88%", height: "88%", objectFit: "contain" },
  logoShine: {
    position: "absolute", top: 0, left: "-40%", width: "30%", height: "100%",
    background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.6),transparent)",
    animation: "shimmer 3s 1s ease infinite",
    transform: "skewX(-20deg)",
  },
  title: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2rem", fontWeight: 700, color: "#fff", margin: 0,
    letterSpacing: "-0.5px",
  },
  subtitle: { fontSize: "0.7rem", color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "1px", marginTop: 3 },

  quickWrap: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14, padding: "12px 14px", marginBottom: 20,
  },
  quickLabel: {
    display: "block", fontSize: "0.6rem", color: "rgba(255,255,255,0.4)",
    textAlign: "center", marginBottom: 10, textTransform: "uppercase", letterSpacing: "1px",
  },
  quickGrid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 },
  quickBtn: {
    border: "1px solid rgba(255,255,255,0.15)", color: "#fff",
    padding: "9px 8px", borderRadius: 10,
    fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
    letterSpacing: "0.3px",
  },
  errorBox: {
    background: "rgba(239,68,68,0.15)", border: "1px solid rgba(248,113,113,0.4)",
    borderRadius: 10, padding: "10px 14px", marginBottom: 18,
    color: "#fca5a5", fontSize: "0.82rem",
    display: "flex", alignItems: "center",
  },
  activeDot: {
    position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
    width: 6, height: 6, borderRadius: "50%", background: "#34d399",
    boxShadow: "0 0 8px #34d399", animation: "accentPulse 1s ease infinite",
  },
  submitBtn: {
    width: "100%", padding: "15px",
    background: "linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)",
    border: "none", borderRadius: 14, color: "white",
    fontWeight: 700, fontSize: "0.95rem", cursor: "pointer",
    boxShadow: "0 10px 30px rgba(16,185,129,0.35)",
    fontFamily: "'DM Sans',sans-serif",
    letterSpacing: "0.3px",
  },
  footer: {
    marginTop: 22, textAlign: "center",
    fontSize: "0.83rem", color: "rgba(255,255,255,0.4)",
  },
  footerLink: {
    color: "#2b302e", fontWeight: 600, textDecoration: "none",
    borderBottom: "1px solid rgba(15, 233, 153, 0.3)",
    paddingBottom: "1px",
    transition: "all 0.2s ease",
  },
  bottomLine: {
    marginTop: 20, height: 1,
    background: "linear-gradient(90deg,transparent,rgba(52,211,153,0.2),transparent)",
  },
};

export default Login;