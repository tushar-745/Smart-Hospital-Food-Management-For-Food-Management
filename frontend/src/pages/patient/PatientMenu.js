import { useState, useEffect } from "react";

const FOOD_EMOJI = {
  "Besan Chilla": "🥞",
  "Bread Omelette": "🍳",
  "Oatmeal with Milk": "🥣",
  "Sprouts Moong Salad": "🥗",
  "Peanut Butter Sandwich": "🥪",
  "Paneer Sandwich": "🥪",
  "Paneer Bhurji": "🍛",
  "Fish Curry": "🐟",
  "Egg Curry": "🥚",
  "Grilled Chicken": "🍗",
  "Tuna Chickpea Sandwich": "🥪",
  "Khichdi": "🍲",
  "Veg Biryani": "🍚",
  "Steamed Rice & Dal": "🍚",
  "Roti & Sabzi": "🫓",
};

const menuData = {
  Breakfast: [
    { id: 1, name: "Besan Chilla", desc: "Protein-rich green moong lentil pancakes with mint chutney", kcal: 210, tag: "High-Protein", img: "/besan-chilla.png" },
    { id: 2, name: "Bread Omelette", desc: "Fluffy egg omelette with capsicum, onion and minimal oil", kcal: 180, tag: "High-Protein", img: "/bread-omelette.png" },
    { id: 3, name: "Oatmeal with Milk", desc: "Savory rolled oats with vegetables and mustard tempering", kcal: 230, tag: "High-Protein", img: "/oatmeal-with-milk.png" },
    { id: 4, name: "Sprouts Moong Salad", desc: "Mixed sprouted legumes with lemon dressing and fresh herbs", kcal: 160, tag: "High-Protein", img: "/sprouts-moong-salad.png" },
    { id: 5, name: "Peanut Butter Sandwich", desc: "Whole grain bread with natural peanut butter and banana slices", kcal: 295, tag: "High-Protein", img: "/peanut-butter-sandwich.png" },
    { id: 6, name: "Paneer Sandwich", desc: "Whole wheat bread stuffed with spiced cottage cheese & veggies", kcal: 310, tag: "High-Protein", img: "/paneer-sandwich.png" },
  ],
  Lunch: [
    { id: 7, name: "Paneer Bhurji", desc: "Protein-rich scrambled cottage cheese with spices", kcal: 280, tag: "High-Protein", img: "/paneer-bhurji.png" },
    { id: 8, name: "Fish Curry", desc: "Light fish curry with minimal oil and low sodium", kcal: 320, tag: "High-Protein", img: "/fish-curry.png" },
    { id: 9, name: "Egg Curry", desc: "Boiled eggs in a light tomato-based curry", kcal: 260, tag: "High-Protein", img: "/egg-curry.png" },
    { id: 10, name: "Grilled Chicken", desc: "Herb-marinated chicken breast with steamed broccoli", kcal: 350, tag: "High-Protein", img: "/grilled-chicken.png" },
    { id: 11, name: "Tuna Chickpea Sandwich", desc: "Whole grain bread with tuna, chickpea salad and fresh greens", kcal: 290, tag: "High-Protein", img: "/high-protein-tuna-&-chickpea-salad-sandwich.png" },
    { id: 12, name: "Khichdi", desc: "Yellow lentils and rice tempered with cumin, garlic and tomatoes", kcal: 240, tag: "High-Protein", img: "/khichdi.png" },
  ],
  Dinner: [
    { id: 13, name: "Veg Biryani", desc: "Aromatic rice with mixed vegetables and light spices", kcal: 380, tag: "High-Protein", img: "/veg-biryani.png" },
    { id: 14, name: "Steamed Rice & Dal", desc: "Plain steamed rice with light dal for easy digestion", kcal: 280, tag: "High-Protein", img: "/rice.png" },
    { id: 15, name: "Roti & Sabzi", desc: "Soft whole wheat rotis with light seasonal vegetable curry", kcal: 270, tag: "High-Protein", img: "/roti.png" },
    { id: 16, name: "Fish Curry", desc: "Delicately cooked white fish in a light spiced gravy", kcal: 220, tag: "High-Protein", img: "/fish-curry.png" },
    { id: 17, name: "Paneer Bhurji", desc: "Cottage cheese cubes in creamy spiced gravy", kcal: 300, tag: "High-Protein", img: "/paneer-bhurji.png" },
    { id: 18, name: "Egg Curry", desc: "Boiled eggs in a rich tomato and onion-based curry", kcal: 260, tag: "High-Protein", img: "/egg-curry.png" },
  ],
};

const mealIcons = { Breakfast: "☀️", Lunch: "🌤️", Dinner: "🌙" };

function FoodImage({ src, alt, fallbackEmoji }) {
  const [errored, setErrored] = useState(false);
  return errored ? (
    <div style={{
      width: "100%", height: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,212,170,0.06)",
      fontSize: "52px",
    }}>
      {fallbackEmoji || "🍽️"}
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease", filter: "brightness(0.85)" }}
    />
  );
}

export default function PatientMenu() {
  const [activeMeal, setActiveMeal] = useState("Lunch");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedIds, setAddedIds] = useState({});
  const [visibleCards, setVisibleCards] = useState([]);
  const [search, setSearch] = useState("");
  const [notification, setNotification] = useState(null);
  const [logoError, setLogoError] = useState(false);

  const items = menuData[activeMeal].filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.desc.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    setVisibleCards([]);
    const timers = items.map((item, i) =>
      setTimeout(() => setVisibleCards((prev) => [...prev, item.id]), i * 80)
    );
    return () => timers.forEach(clearTimeout);
  }, [activeMeal, search]);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setNotification(`${item.name} added to cart!`);
    setTimeout(() => setAddedIds((prev) => ({ ...prev, [item.id]: false })), 1500);
    setTimeout(() => setNotification(null), 2500);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((c) => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c)
        .filter((c) => c.qty > 0)
    );
  };

  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  const totalKcal = cart.reduce((s, c) => s + c.kcal * c.qty, 0);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body, #root { background: #06111a; }

        .menu-root {
          min-height: 100vh;
          font-family: 'Outfit', sans-serif;
          color: #e0f0ec;
          position: relative;
          overflow-x: hidden;
        }

        .menu-bg {
          position: fixed;
          inset: 0;
          background-image: url('/bg.png');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          z-index: 0;
          filter: brightness(0.22) saturate(0.8);
        }

        .menu-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(0,212,170,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,170,0.025) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 1;
        }

        /* ── NAVBAR ── */
        .navbar {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(6,17,26,0.90);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(0,212,170,0.14);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          height: 64px;
          gap: 12px;
        }

        .nav-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .nav-logo {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 0 18px rgba(0,212,170,0.35);
          flex-shrink: 0;
          background: #0d1e2a;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(0,212,170,0.25);
        }

        .nav-logo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .nav-logo-fallback {
          font-size: 20px;
          line-height: 1;
        }

        .nav-brand-text { line-height: 1.15; }

        .nav-brand-name {
          font-size: 15px;
          font-weight: 700;
          color: #00d4aa;
          font-family: 'Space Grotesk', sans-serif;
          letter-spacing: 0.2px;
        }

        .nav-brand-sub {
          font-size: 9px;
          color: #3a6a60;
          letter-spacing: 2.5px;
          text-transform: uppercase;
        }

        .nav-heartbeat {
          flex: 1;
          max-width: 160px;
          margin: 0 1rem;
          opacity: 0.55;
        }

        .nav-heartbeat svg { width: 100%; height: 28px; }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #7a9e98;
          cursor: pointer;
          border: none;
          background: transparent;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .nav-link:hover { color: #00d4aa; background: rgba(0,212,170,0.07); }
        .nav-link.active {
          color: #00d4aa;
          background: rgba(0,212,170,0.12);
          border: 1px solid rgba(0,212,170,0.22);
        }

        .nav-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .patient-badge {
          background: rgba(0,212,170,0.12);
          border: 1px solid rgba(0,212,170,0.38);
          color: #00d4aa;
          font-size: 10px;
          font-weight: 800;
          padding: 4px 12px;
          border-radius: 20px;
          letter-spacing: 1.2px;
        }

        .nav-cart-btn {
          position: relative;
          background: rgba(0,212,170,0.1);
          border: 1px solid rgba(0,212,170,0.28);
          border-radius: 10px;
          padding: 7px 16px;
          color: #00d4aa;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          font-family: 'Outfit', sans-serif;
        }
        .nav-cart-btn:hover {
          background: rgba(0,212,170,0.2);
          box-shadow: 0 0 20px rgba(0,212,170,0.18);
        }

        .cart-badge {
          position: absolute;
          top: -7px;
          right: -7px;
          background: #00d4aa;
          color: #06111a;
          border-radius: 50%;
          width: 18px;
          height: 18px;
          font-size: 10px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: pop 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }

        @keyframes pop {
          0% { transform: scale(0); }
          100% { transform: scale(1); }
        }

        .nav-user {
          display: flex;
          align-items: center;
          gap: 9px;
          cursor: pointer;
        }

        .nav-avatar {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #00d4aa 0%, #0099aa 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 800;
          color: #06111a;
          flex-shrink: 0;
        }

        .nav-user-name {
          font-size: 13px;
          font-weight: 600;
          color: #c0e0d8;
          font-family: 'Space Grotesk', sans-serif;
          white-space: nowrap;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 9px;
          color: #7a9e98;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .logout-btn:hover {
          color: #ff8080;
          border-color: rgba(255,100,100,0.25);
          background: rgba(255,80,80,0.07);
        }

        /* ── MAIN ── */
        .menu-main {
          position: relative;
          z-index: 2;
          max-width: 1280px;
          margin: 0 auto;
          padding: 2rem 2rem 5rem;
        }

        /* ── HEADER ── */
        .menu-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .menu-header-left h1 {
          font-size: 2.2rem;
          font-weight: 700;
          color: #e0f0ec;
          font-family: 'Space Grotesk', sans-serif;
          line-height: 1.1;
        }

        .menu-header-left h1 span { color: #00d4aa; }

        .menu-header-left p {
          color: #4a7a6e;
          font-size: 13.5px;
          margin-top: 6px;
        }

        .diet-pill {
          background: rgba(0,212,170,0.08);
          border: 1px solid rgba(0,212,170,0.28);
          border-radius: 24px;
          padding: 9px 22px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 700;
          color: #00d4aa;
          white-space: nowrap;
          font-family: 'Space Grotesk', sans-serif;
        }

        .diet-pill-dot {
          width: 8px;
          height: 8px;
          background: #00d4aa;
          border-radius: 50%;
          animation: pulse-dot 1.8s ease-in-out infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.35; transform: scale(0.6); }
        }

        /* ── META PILLS ── */
        .menu-meta {
          display: flex;
          gap: 8px;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .meta-pill {
          display: flex;
          align-items: center;
          gap: 5px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(0,212,170,0.13);
          border-radius: 20px;
          padding: 5px 14px;
          font-size: 12px;
          color: #7ac4b8;
          font-weight: 500;
        }

        /* ── SEARCH ── */
        .search-bar {
          position: relative;
          margin-bottom: 1.5rem;
        }

        .search-bar input {
          width: 100%;
          background: rgba(6,17,26,0.6);
          border: 1px solid rgba(0,212,170,0.14);
          border-radius: 12px;
          padding: 13px 52px 13px 46px;
          color: #e0f0ec;
          font-size: 14px;
          font-family: 'Outfit', sans-serif;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          backdrop-filter: blur(8px);
        }
        .search-bar input::placeholder { color: #3a6a60; }
        .search-bar input:focus {
          border-color: rgba(0,212,170,0.4);
          background: rgba(0,212,170,0.04);
        }

        .search-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #3a6a60;
          font-size: 15px;
          pointer-events: none;
        }

        .search-clear {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(0,212,170,0.1);
          border: none;
          border-radius: 6px;
          color: #00d4aa;
          cursor: pointer;
          font-size: 11px;
          padding: 3px 9px;
          font-family: 'Outfit', sans-serif;
          transition: background 0.2s;
        }
        .search-clear:hover { background: rgba(0,212,170,0.2); }

        /* ── MEAL TABS ── */
        .meal-tabs {
          display: flex;
          gap: 6px;
          margin-bottom: 1.75rem;
          background: rgba(6,17,26,0.55);
          border: 1px solid rgba(0,212,170,0.1);
          border-radius: 14px;
          padding: 6px;
          width: fit-content;
          backdrop-filter: blur(10px);
        }

        .meal-tab {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 24px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: #4a7a6e;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.34,1.2,0.64,1);
          font-family: 'Outfit', sans-serif;
        }
        .meal-tab:hover { color: #7ac4b8; }
        .meal-tab.active {
          background: linear-gradient(135deg, rgba(0,212,170,0.22), rgba(0,168,138,0.14));
          color: #00d4aa;
          border: 1px solid rgba(0,212,170,0.32);
          box-shadow: 0 0 20px rgba(0,212,170,0.1);
          font-weight: 600;
        }

        /* ── RESULT INFO ── */
        .result-info {
          font-size: 12px;
          color: #4a7a6e;
          margin-bottom: 1.25rem;
        }
        .result-info span { color: #00d4aa; font-weight: 600; }

        /* ── FOOD GRID ── */
        .food-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
          gap: 1.25rem;
        }

        /* ── FOOD CARD ── */
        .food-card {
          background: rgba(13,30,42,0.78);
          border: 1px solid rgba(0,212,170,0.1);
          border-radius: 16px;
          overflow: hidden;
          opacity: 0;
          transform: translateY(24px) scale(0.97);
          cursor: default;
          backdrop-filter: blur(12px);
          transition: opacity 0.4s ease, transform 0.45s cubic-bezier(0.34,1.2,0.64,1), border-color 0.2s, box-shadow 0.2s;
        }

        .food-card.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .food-card:hover {
          border-color: rgba(0,212,170,0.4);
          box-shadow: 0 8px 40px rgba(0,212,170,0.12), 0 0 0 1px rgba(0,212,170,0.14);
          transform: translateY(-5px) scale(1.01);
        }

        /* ── CARD IMAGE ── */
        .food-card-img-wrap {
          position: relative;
          height: 195px;
          overflow: hidden;
          background: rgba(0,212,170,0.04);
        }

        .food-card-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: brightness(0.85);
          transition: transform 0.5s ease, filter 0.3s ease;
        }

        .food-card:hover .food-card-img-wrap img {
          transform: scale(1.07);
          filter: brightness(0.95);
        }

        .food-card-kcal {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(6,17,26,0.88);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(0,212,170,0.24);
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 12px;
          font-weight: 600;
          color: #00d4aa;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .food-card-meal-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(6,17,26,0.82);
          backdrop-filter: blur(8px);
          border-radius: 7px;
          border: 1px solid rgba(0,212,170,0.14);
          padding: 3px 11px;
          font-size: 11px;
          color: #7ac4b8;
          font-weight: 500;
        }

        /* ── CARD BODY ── */
        .food-card-body {
          padding: 1rem 1.15rem 1.1rem;
        }

        .food-card-name {
          font-size: 16px;
          font-weight: 600;
          color: #e0f0ec;
          margin-bottom: 5px;
          font-family: 'Space Grotesk', sans-serif;
        }

        .food-card-desc {
          font-size: 12.5px;
          color: #4a7a6e;
          line-height: 1.55;
          margin-bottom: 14px;
        }

        .food-card-tags {
          display: flex;
          gap: 6px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }

        .food-tag {
          font-size: 10px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 20px;
          border: 1px solid rgba(0,212,170,0.22);
          color: #00d4aa;
          background: rgba(0,212,170,0.08);
          letter-spacing: 0.3px;
        }

        .food-tag.meal {
          color: #7ac4b8;
          background: rgba(122,196,184,0.07);
          border-color: rgba(122,196,184,0.2);
        }

        .food-card-footer {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .add-btn {
          flex: 1;
          padding: 9px 14px;
          border-radius: 10px;
          border: none;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.34,1.2,0.64,1);
          font-family: 'Outfit', sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .add-btn.idle {
          background: rgba(0,212,170,0.11);
          border: 1px solid rgba(0,212,170,0.26);
          color: #00d4aa;
        }
        .add-btn.idle:hover {
          background: rgba(0,212,170,0.22);
          box-shadow: 0 0 18px rgba(0,212,170,0.18);
          transform: scale(1.03);
        }

        .add-btn.added {
          background: rgba(0,212,170,0.26);
          border: 1px solid rgba(0,212,170,0.52);
          color: #00d4aa;
          animation: added-pop 0.35s cubic-bezier(0.34,1.56,0.64,1);
        }

        @keyframes added-pop {
          0% { transform: scale(0.95); }
          60% { transform: scale(1.06); }
          100% { transform: scale(1); }
        }

        .track-btn {
          padding: 9px 12px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.04);
          color: #7a9e98;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Outfit', sans-serif;
        }
        .track-btn:hover {
          border-color: rgba(0,212,170,0.24);
          color: #00d4aa;
          background: rgba(0,212,170,0.06);
        }

        /* ── EMPTY STATE ── */
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #4a7a6e;
        }
        .empty-state-icon { font-size: 48px; margin-bottom: 1rem; }
        .empty-state p { font-size: 15px; }

        /* ── CART OVERLAY ── */
        .cart-overlay {
          position: fixed;
          inset: 0;
          background: rgba(6,17,26,0.65);
          backdrop-filter: blur(5px);
          z-index: 200;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }
        .cart-overlay.open { opacity: 1; pointer-events: all; }

        /* ── CART SIDEBAR ── */
        .cart-sidebar {
          position: fixed;
          top: 0;
          right: 0;
          height: 100vh;
          width: 380px;
          background: #0a1c28;
          border-left: 1px solid rgba(0,212,170,0.16);
          z-index: 300;
          display: flex;
          flex-direction: column;
          transform: translateX(100%);
          transition: transform 0.35s cubic-bezier(0.34,1.1,0.64,1);
        }
        .cart-sidebar.open { transform: translateX(0); }

        .cart-sidebar-header {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid rgba(0,212,170,0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .cart-sidebar-title {
          font-size: 17px;
          font-weight: 700;
          color: #e0f0ec;
          font-family: 'Space Grotesk', sans-serif;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .cart-close-btn {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          color: #7a9e98;
          width: 32px;
          height: 32px;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .cart-close-btn:hover { color: #00d4aa; border-color: rgba(0,212,170,0.3); }

        .cart-items { flex: 1; overflow-y: auto; padding: 1rem 1.5rem; }
        .cart-items::-webkit-scrollbar { width: 4px; }
        .cart-items::-webkit-scrollbar-track { background: transparent; }
        .cart-items::-webkit-scrollbar-thumb { background: rgba(0,212,170,0.2); border-radius: 2px; }

        .cart-empty {
          text-align: center;
          padding: 3rem 1rem;
          color: #4a7a6e;
          font-size: 14px;
        }
        .cart-empty-icon { font-size: 40px; margin-bottom: 1rem; }

        .cart-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(16px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .cart-item-thumb {
          width: 52px;
          height: 52px;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
          background: rgba(0,212,170,0.06);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cart-item-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: brightness(0.82);
        }

        .cart-item-thumb-emoji { font-size: 24px; }

        .cart-item-info { flex: 1; min-width: 0; }

        .cart-item-name {
          font-size: 13px;
          font-weight: 600;
          color: #e0f0ec;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .cart-item-kcal {
          font-size: 11px;
          color: #4a7a6e;
          margin-top: 2px;
        }

        .cart-item-qty {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .qty-btn {
          width: 26px;
          height: 26px;
          background: rgba(0,212,170,0.1);
          border: 1px solid rgba(0,212,170,0.22);
          border-radius: 6px;
          color: #00d4aa;
          font-size: 15px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
          line-height: 1;
        }
        .qty-btn:hover { background: rgba(0,212,170,0.24); transform: scale(1.1); }

        .qty-num {
          font-size: 14px;
          font-weight: 600;
          color: #e0f0ec;
          min-width: 16px;
          text-align: center;
        }

        /* ── CART FOOTER ── */
        .cart-footer {
          padding: 1.25rem 1.5rem;
          border-top: 1px solid rgba(0,212,170,0.1);
        }

        .cart-stats {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 13px;
        }

        .cart-stats-label { color: #4a7a6e; }
        .cart-stats-value { color: #00d4aa; font-weight: 600; }

        .place-order-btn {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #00d4aa, #00a88a);
          border: none;
          border-radius: 12px;
          color: #06111a;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s;
          font-family: 'Outfit', sans-serif;
          box-shadow: 0 4px 22px rgba(0,212,170,0.32);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .place-order-btn:hover {
          box-shadow: 0 6px 32px rgba(0,212,170,0.48);
          transform: translateY(-2px);
        }
        .place-order-btn:active { transform: translateY(0); }

        .clear-cart-btn {
          width: 100%;
          margin-top: 8px;
          padding: 10px;
          background: transparent;
          border: 1px solid rgba(255,80,80,0.18);
          border-radius: 10px;
          color: rgba(255,120,120,0.65);
          font-size: 13px;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .clear-cart-btn:hover {
          background: rgba(255,80,80,0.07);
          border-color: rgba(255,80,80,0.32);
          color: #ff8080;
        }

        /* ── NOTIFICATION ── */
        .notif {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%) translateY(80px);
          background: rgba(0,212,170,0.96);
          color: #06111a;
          font-size: 13px;
          font-weight: 700;
          padding: 10px 24px;
          border-radius: 24px;
          z-index: 400;
          transition: transform 0.35s cubic-bezier(0.34,1.3,0.64,1), opacity 0.35s;
          opacity: 0;
          white-space: nowrap;
          box-shadow: 0 4px 24px rgba(0,212,170,0.4);
          font-family: 'Outfit', sans-serif;
        }
        .notif.show { transform: translateX(-50%) translateY(0); opacity: 1; }

        /* ── RESPONSIVE ── */
        @media (max-width: 768px) {
          .navbar { padding: 0 1rem; }
          .nav-links { display: none; }
          .nav-heartbeat { display: none; }
          .nav-user-name { display: none; }
          .logout-btn { display: none; }
          .menu-main { padding: 1.25rem 1rem 4rem; }
          .cart-sidebar { width: 100%; }
          .food-grid { grid-template-columns: 1fr; }
          .menu-header-left h1 { font-size: 1.7rem; }
        }
      `}</style>

      <div className="menu-root">
        <div className="menu-bg" />

        {/* ── NAVBAR ── */}
        <nav className="navbar">

          {/* Brand / Logo */}
          <div className="nav-brand">
            <div className="nav-logo">
              {logoError ? (
                <span className="nav-logo-fallback">🏥</span>
              ) : (
                <img
                  src="/logo.jpg"
                  alt="TusharCare"
                  onError={() => setLogoError(true)}
                />
              )}
            </div>
            <div className="nav-brand-text">
              <div className="nav-brand-name">TusharCare</div>
              <div className="nav-brand-sub">Kitchen</div>
            </div>
          </div>

          {/* Heartbeat line decoration */}
          <div className="nav-heartbeat">
            <svg viewBox="0 0 180 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polyline
                points="0,14 30,14 40,4 50,24 60,14 75,14 85,2 95,26 105,14 120,14 130,8 140,20 150,14 180,14"
                fill="none"
                stroke="#00d4aa"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Nav links */}
          <div className="nav-links">
            <button className="nav-link">📊 Dashboard</button>
            <button className="nav-link active">🍽 Menu</button>
            <button className="nav-link" onClick={() => setCartOpen(true)}>🛒 Cart</button>
            <button className="nav-link">📦 My Orders</button>
          </div>

          {/* Right section */}
          <div className="nav-right">
            <span className="patient-badge">PATIENT</span>
            <button className="nav-cart-btn" onClick={() => setCartOpen(true)}>
              🛒 Cart
              {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
            </button>
            <div className="nav-user">
              <div className="nav-avatar">YK</div>
              <span className="nav-user-name">YUVRAJ KUMAR</span>
            </div>
            <button className="logout-btn">← Logout</button>
          </div>
        </nav>

        {/* ── MAIN ── */}
        <main className="menu-main">

          {/* Page Header */}
          <div className="menu-header">
            <div className="menu-header-left">
              <h1>Your <span>Menu</span></h1>
              <p>Personalized meals curated for your recovery</p>
            </div>
            <div className="diet-pill">
              <div className="diet-pill-dot" />
              High-Protein Diet
            </div>
          </div>

          {/* Meta info pills */}
          <div className="menu-meta">
            <span className="meta-pill">🏥 Ward 202</span>
            <span className="meta-pill">🩺 Back pain</span>
            <span className="meta-pill">📅 Sat, 18 Apr</span>
          </div>

          {/* Search */}
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search meals by name or ingredient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch("")}>✕ Clear</button>
            )}
          </div>

          {/* Meal Tabs */}
          <div className="meal-tabs">
            {["Breakfast", "Lunch", "Dinner"].map((meal) => (
              <button
                key={meal}
                className={`meal-tab ${activeMeal === meal ? "active" : ""}`}
                onClick={() => { setActiveMeal(meal); setSearch(""); }}
              >
                <span>{mealIcons[meal]}</span>
                {meal}
              </button>
            ))}
          </div>

          {/* Result count */}
          <div className="result-info">
            Showing <span>{items.length}</span> items for{" "}
            <span>{activeMeal}</span>
            {search && <> matching "<span>{search}</span>"</>}
          </div>

          {/* Food Grid */}
          {items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🥗</div>
              <p>No meals found for "{search}". Try a different search.</p>
            </div>
          ) : (
            <div className="food-grid">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`food-card ${visibleCards.includes(item.id) ? "visible" : ""}`}
                >
                  <div className="food-card-img-wrap">
                    <FoodImage
                      src={item.img}
                      alt={item.name}
                      fallbackEmoji={FOOD_EMOJI[item.name] || "🍽️"}
                    />
                    <div className="food-card-kcal">🔥 {item.kcal} Kcal</div>
                    <div className="food-card-meal-badge">{activeMeal}</div>
                  </div>
                  <div className="food-card-body">
                    <div className="food-card-name">{item.name}</div>
                    <div className="food-card-desc">{item.desc}</div>
                    <div className="food-card-tags">
                      <span className="food-tag">{item.tag}</span>
                      <span className="food-tag meal">{activeMeal}</span>
                    </div>
                    <div className="food-card-footer">
                      <button
                        className={`add-btn ${addedIds[item.id] ? "added" : "idle"}`}
                        onClick={() => addToCart(item)}
                      >
                        {addedIds[item.id] ? "✓ Added!" : "+ Add to Cart"}
                      </button>
                      <button className="track-btn" title="Track Order">📍</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* ── CART OVERLAY ── */}
        <div
          className={`cart-overlay ${cartOpen ? "open" : ""}`}
          onClick={() => setCartOpen(false)}
        />

        {/* ── CART SIDEBAR ── */}
        <div className={`cart-sidebar ${cartOpen ? "open" : ""}`}>
          <div className="cart-sidebar-header">
            <div className="cart-sidebar-title">
              🛒 My Cart
              {totalItems > 0 && (
                <span style={{
                  background: "rgba(0,212,170,0.14)",
                  border: "1px solid rgba(0,212,170,0.3)",
                  borderRadius: "20px",
                  padding: "2px 10px",
                  fontSize: "12px",
                  color: "#00d4aa",
                }}>
                  {totalItems} items
                </span>
              )}
            </div>
            <button className="cart-close-btn" onClick={() => setCartOpen(false)}>✕</button>
          </div>

          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="cart-empty">
                <div className="cart-empty-icon">🍽️</div>
                <p>Your cart is empty.<br />Add meals from the menu!</p>
              </div>
            ) : (
              cart.map((item) => (
                <CartItem key={item.id} item={item} onUpdate={updateQty} />
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-footer">
              <div className="cart-stats">
                <span className="cart-stats-label">Total Items</span>
                <span className="cart-stats-value">{totalItems}</span>
              </div>
              <div className="cart-stats">
                <span className="cart-stats-label">Total Calories</span>
                <span className="cart-stats-value">🔥 {totalKcal} Kcal</span>
              </div>
              <div className="cart-stats" style={{
                borderTop: "1px solid rgba(0,212,170,0.08)",
                paddingTop: "12px",
                marginTop: "4px",
              }}>
                <span className="cart-stats-label">Delivery</span>
                <span style={{ color: "#00d4aa", fontSize: "12px", fontWeight: 600 }}>
                  Ward 202 · Room 4B
                </span>
              </div>
              <button className="place-order-btn">🍽 Place Order</button>
              <button className="clear-cart-btn" onClick={() => setCart([])}>
                🗑 Clear Cart
              </button>
            </div>
          )}
        </div>

        {/* ── NOTIFICATION ── */}
        <div className={`notif ${notification ? "show" : ""}`}>
          ✓ {notification}
        </div>
      </div>
    </>
  );
}

function CartItem({ item, onUpdate }) {
  const [imgError, setImgError] = useState(false);
  return (
    <div className="cart-item">
      <div className="cart-item-thumb">
        {imgError ? (
          <span className="cart-item-thumb-emoji">
            {FOOD_EMOJI[item.name] || "🍽️"}
          </span>
        ) : (
          <img
            src={item.img}
            alt={item.name}
            onError={() => setImgError(true)}
          />
        )}
      </div>
      <div className="cart-item-info">
        <div className="cart-item-name">{item.name}</div>
        <div className="cart-item-kcal">🔥 {item.kcal * item.qty} Kcal total</div>
      </div>
      <div className="cart-item-qty">
        <button className="qty-btn" onClick={() => onUpdate(item.id, -1)}>−</button>
        <span className="qty-num">{item.qty}</span>
        <button className="qty-btn" onClick={() => onUpdate(item.id, +1)}>+</button>
      </div>
    </div>
  );
}