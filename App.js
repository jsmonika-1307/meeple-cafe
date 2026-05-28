// ==========================================
// Meeple Café — Web Interactivity Controller
// Data served from Express API (server.js)
// ==========================================

const API_BASE = window.location.hostname === "localhost" ? "http://localhost:3001" : "";

// Main Initialization
document.addEventListener("DOMContentLoaded", () => {
  // Initialize EmailJS — your Public Key from emailjs.com
  emailjs.init("2o2F7t_qXiTmEkSuC");

  initTheme();
  initMobileMenu();
  initScrollSpy();
  initMenu();        // async: fetch from DB then render
  initGames();       // async: fetch from DB then render
  setupMenuFilters();
  setupGameFilters();
  setupBookingForm();
  setupBookSeatModal();
});

// ==========================================
// Theme Logic (Dark/Light Mode)
// ==========================================
function initTheme() {
  const toggleBtn   = document.getElementById("themeToggle");
  const storedTheme = localStorage.getItem("theme");
  const systemDark  = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const current     = storedTheme || (systemDark ? "dark" : "light");

  document.documentElement.setAttribute("data-theme", current);

  toggleBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    showToast(`Switched to ${next === "dark" ? "Midnight Roast" : "Latte Cream"} Theme! ☕`);
  });
}

// ==========================================
// Mobile Menu Controller
// ==========================================
function initMobileMenu() {
  const menuToggle = document.getElementById("mobileToggle");
  const mainNav    = document.getElementById("mainNav");
  const navLinks   = document.querySelectorAll(".nav-links a");

  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("active");
    const spans = menuToggle.querySelectorAll("span");
    const open  = mainNav.classList.contains("active");
    spans[0].style.transform  = open ? "rotate(45deg) translate(6px, 6px)"  : "none";
    spans[1].style.opacity    = open ? "0" : "1";
    spans[2].style.transform  = open ? "rotate(-45deg) translate(6px, -6px)" : "none";
  });

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      if (mainNav.classList.contains("active")) {
        mainNav.classList.remove("active");
        const spans = menuToggle.querySelectorAll("span");
        spans[0].style.transform = spans[2].style.transform = "none";
        spans[1].style.opacity   = "1";
      }
    });
  });
}

// ==========================================
// Sticky Header ScrollSpy
// ==========================================
function initScrollSpy() {
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-links a");

  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(section => {
      if (pageYOffset >= section.offsetTop - 120) current = section.getAttribute("id");
    });
    navLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  });
}

// ==========================================
// Cafe Menu — Fetch from API & Render
// ==========================================

// In-memory cache so filter switches don't re-fetch
let _menuCache = null;
let _activeMenuFilter = "all";

async function initMenu() {
  try {
    const res  = await fetch(`${API_BASE}/api/menu`);
    _menuCache = await res.json();
    renderMenu(_activeMenuFilter);
  } catch (err) {
    console.error("Menu fetch failed:", err);
    document.getElementById("menuGrid").innerHTML =
      `<div style="grid-column:1/-1;text-align:center;padding:40px 0;color:var(--text-muted);">
        ⚠️ Unable to load menu. Is the server running?
       </div>`;
  }
}

function setupMenuFilters() {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      _activeMenuFilter = btn.getAttribute("data-filter");
      renderMenu(_activeMenuFilter);
    });
  });
}

function renderMenu(filter) {
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = "";

  if (!_menuCache) return; // still loading

  const data = _menuCache.filter(item => {
    if (filter === "all")     return true;
    if (filter === "veg")     return item.tag === "veg";
    if (filter === "non-veg") return item.tag === "non-veg";
    return item.category === filter;
  });

  if (data.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px 0;color:var(--text-muted);">No items found.</div>`;
    return;
  }

  data.forEach(item => {
    const isVeg    = item.tag === "veg";
    const tagLabel = isVeg ? "Veg" : "Non-Veg";
    const tagClass = isVeg ? "tag-veg" : "tag-nonveg";
    const dotColor = isVeg ? "#22a55a" : "#c0392b";

    const card = document.createElement("div");
    card.className = "menu-item";
    card.innerHTML = `
      <div class="menu-item-image">
        <img
          src="${item.image_url}"
          alt="${item.name}"
          loading="lazy"
          style="width:100%;height:100%;object-fit:cover;border-radius:inherit;"
          onerror="this.style.display='none';this.parentElement.innerHTML='🍽️';"
        >
      </div>
      <div class="menu-item-info">
        <div class="menu-item-header">
          <h3>${item.name}</h3>
          <span class="menu-item-price">${item.price}</span>
        </div>
        <p class="menu-item-desc">${item.description}</p>
        <div class="menu-item-tags">
          <span class="menu-item-tag ${tagClass}">
            <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${dotColor};margin-right:5px;vertical-align:middle;border:1.5px solid ${dotColor};"></span>${tagLabel}
          </span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ==========================================
// Board Games — Fetch from API & Render
// ==========================================

let _gamesCache        = null;
let activeGameCategory = "all";
let gameSearchQuery    = "";
let gameWishlist       = JSON.parse(localStorage.getItem("gameWishlist")) || [];

async function initGames() {
  try {
    const res    = await fetch(`${API_BASE}/api/games`);
    _gamesCache  = await res.json();
    renderGames();
  } catch (err) {
    console.error("Games fetch failed:", err);
    document.getElementById("libraryGrid").innerHTML =
      `<div style="grid-column:1/-1;text-align:center;padding:40px 0;color:var(--text-muted);">
        ⚠️ Unable to load games. Is the server running?
       </div>`;
  }
}

function setupGameFilters() {
  document.querySelectorAll(".tag-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tag-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeGameCategory = btn.getAttribute("data-category");
      renderGames();
    });
  });

  const searchInput = document.getElementById("gameSearch");
  searchInput.addEventListener("input", e => {
    gameSearchQuery = e.target.value.toLowerCase();
    renderGames();
  });
}

function renderGames() {
  const grid = document.getElementById("libraryGrid");
  grid.innerHTML = "";

  if (!_gamesCache) return;

  const filtered = _gamesCache.filter(game => {
    const matchCat    = activeGameCategory === "all" || game.category === activeGameCategory;
    const matchSearch = game.name.toLowerCase().includes(gameSearchQuery) ||
                        game.description.toLowerCase().includes(gameSearchQuery);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:40px 0;color:var(--text-muted);">
        <p style="font-size:1.2rem;margin-bottom:8px;">🎲 No Board Games Found</p>
        <p style="font-size:0.9rem;">Try adjusting your keywords or clearing the filter tags.</p>
      </div>`;
    return;
  }

  filtered.forEach(game => {
    const isWished    = gameWishlist.includes(game.id);
    const statusText  = game.status === "available" ? "Available" : "In Play";
    const statusClass = game.status === "available" ? "status-available" : "status-playing";

    const card = document.createElement("div");
    card.className = "game-card";
    card.innerHTML = `
      <div class="game-image-box">
        <img
          src="${game.image_url}"
          alt="${game.name}"
          loading="lazy"
          style="width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;"
          onerror="this.style.display='none';"
        >
        <span class="game-badge">${game.level}</span>
      </div>
      <div class="game-details">
        <h3>${game.name}</h3>
        <p class="game-desc">${game.description}</p>
        <div class="game-stats">
          <div class="game-stat-item">👥 ${game.players}</div>
          <div class="game-stat-item">⏱️ ${game.play_time}</div>
        </div>
        <div class="game-footer">
          <span class="status-pill ${statusClass}">${statusText}</span>
          <button class="wish-btn ${isWished ? "active" : ""}"
            onclick="toggleWishlist('${game.id}', '${game.name.replace(/'/g, "\\'")}')"
            aria-label="Add to wishlist">❤️</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Wishlist (stored locally — no need for DB)
window.toggleWishlist = function (id, name) {
  const idx = gameWishlist.indexOf(id);
  if (idx === -1) {
    gameWishlist.push(id);
    showToast(`Added ${name} to your Play-list! 📋`);
  } else {
    gameWishlist.splice(idx, 1);
    showToast(`Removed ${name} from your Play-list.`);
  }
  localStorage.setItem("gameWishlist", JSON.stringify(gameWishlist));
  renderGames();
};

// ==========================================
// Booking Form & Simulator
// ==========================================
function setupBookingForm() {
  const form       = document.getElementById("bookingForm");
  const modal      = document.getElementById("ticketModal");
  const closeModal = document.getElementById("closeModal");

  if (!form || !modal) { console.error("Booking form or modal not found"); return; }

  const today     = new Date().toISOString().split("T")[0];
  const dateInput = document.getElementById("bookDate");
  if (dateInput) { dateInput.setAttribute("min", today); dateInput.value = today; }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }

    const name      = document.getElementById("bookName").value;
    const date      = document.getElementById("bookDate").value;
    const time      = document.getElementById("bookTime").value;
    const size      = document.getElementById("bookSize").value;
    const tableType = document.getElementById("bookTableType").value;

    // Save booking to DB
    let resId = "DD-" + Math.floor(100000 + Math.random() * 900000);
    try {
      const r = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: "", email: "", date, time, players: size }),
      });
      if (r.ok) { const data = await r.json(); resId = data.reservation_id; }
    } catch (_) { /* server offline — use local resId */ }

    ["tktResId","tktName","tktDate","tktTime","tktSize","tktTable"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const map = { tktResId: resId, tktName: name, tktDate: date, tktTime: time,
                    tktSize: `${size} Players`,
                    tktTable: tableType === "gaming" ? "Premium Board Game Table" : "Standard Cafe Table" };
      el.textContent = map[id];
    });

    modal.classList.add("active");
    showToast("🎉 Table Reserved Successfully!");
    form.reset();
    if (dateInput) dateInput.value = today;
  });

  if (closeModal) closeModal.addEventListener("click", () => modal.classList.remove("active"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("active"); });
}

// ==========================================
// Book a Seat Modal — Customer Info Form
// ==========================================
function setupBookSeatModal() {
  const modal     = document.getElementById("bookSeatModal");
  const closeBtn  = document.getElementById("closeSeatModal");
  const submitBtn = document.getElementById("submitSeatForm");
  const doneBtn   = document.getElementById("seatDoneBtn");
  const errorEl   = document.getElementById("seatFormError");

  const today    = new Date().toISOString().split("T")[0];
  const seatDate = document.getElementById("seatDate");
  if (seatDate) { seatDate.setAttribute("min", today); seatDate.value = today; }

  document.querySelectorAll('a[href="#book"].btn, .btn-primary[href="#book"]').forEach(btn => {
    btn.addEventListener("click", e => { e.preventDefault(); openSeatModal(); });
  });

  const navBook = document.querySelector('header .btn-primary[href="#book"]');
  if (navBook) navBook.addEventListener("click", e => { e.preventDefault(); openSeatModal(); });

  function openSeatModal() {
    modal.classList.add("active");
    document.getElementById("seatFormWrap").style.display  = "block";
    document.getElementById("seatSuccessMsg").style.display = "none";
  }
  function closeSeatModal() { modal.classList.remove("active"); }

  closeBtn.addEventListener("click", closeSeatModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeSeatModal(); });
  if (doneBtn) doneBtn.addEventListener("click", closeSeatModal);

  submitBtn.addEventListener("click", async () => {
    const name    = document.getElementById("seatName").value.trim();
    const phone   = document.getElementById("seatPhone").value.trim();
    const email   = document.getElementById("seatEmail").value.trim();
    const date    = document.getElementById("seatDate").value;
    const time    = document.getElementById("seatTime").value;
    const players = document.getElementById("seatPlayers").value;
    const message = document.getElementById("seatMessage").value.trim();

    if (!name || !phone || !email || !date || !time || !players) {
      errorEl.textContent  = "Please fill in all required fields.";
      errorEl.style.display = "block";
      return;
    }
    errorEl.style.display = "none";
    submitBtn.textContent = "Sending...";
    submitBtn.disabled    = true;

    // 1️⃣  Save to PostgreSQL database
    try {
      await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, date, time, players, notes: message }),
      });
    } catch (dbErr) {
      console.warn("DB booking save failed (server may be offline):", dbErr.message);
    }

    // 2️⃣  Send notification email via EmailJS
    const templateParams = {
      customer_name:  name,
      customer_phone: phone,
      customer_email: email,
      booking_date:   date,
      booking_time:   time,
      player_count:   players,
      notes:          message || "None",
      to_email:       "jsmonika07@gmail.com",
    };

    try {
      await emailjs.send("service_137", "template_ozhrxgm", templateParams);
      document.getElementById("seatFormWrap").style.display   = "none";
      document.getElementById("seatSuccessMsg").style.display = "block";
      showToast("🎉 Booking request sent to the cafe!");
    } catch (emailErr) {
      console.error("EmailJS error:", emailErr);
      errorEl.textContent   = "Failed to send booking. Please try again or call us directly.";
      errorEl.style.display = "block";
    } finally {
      submitBtn.textContent = "Confirm My Seat 🎯";
      submitBtn.disabled    = false;
    }
  });
}

// ==========================================
// Toast Notifications
// ==========================================
function showToast(message) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>💬</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("fade-out");
    toast.addEventListener("animationend", () => {
      toast.remove();
      if (!container.children.length) container.remove();
    });
  }, 3500);
}