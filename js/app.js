// HAMISI'S MALL – Main App Logic

let cart = JSON.parse(localStorage.getItem("hm_cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("hm_wishlist") || "[]");
let currentCategory = "all";
let visibleCount = 12;
let currentSlide = 0;
let slideInterval;

document.addEventListener("DOMContentLoaded", () => {
  renderFlashDeals();
  renderProducts();
  buildSlideDots();
  startSlideshow();
  updateCartCount();
  startCountdown();
  handleScroll();
  setupSearch();
});

// SLIDESHOW
function buildSlideDots() {
  const slides = document.querySelectorAll(".slide");
  const dots = document.getElementById("slideDots");
  if (!dots) return;
  dots.innerHTML = "";
  slides.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.onclick = () => goToSlide(i);
    dots.appendChild(dot);
  });
}

function goToSlide(n) {
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".dot");
  slides[currentSlide].classList.remove("active");
  if (dots[currentSlide]) dots[currentSlide].classList.remove("active");
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add("active");
  if (dots[currentSlide]) dots[currentSlide].classList.add("active");
}

function changeSlide(dir) {
  goToSlide(currentSlide + dir);
  clearInterval(slideInterval);
  startSlideshow();
}

function startSlideshow() {
  slideInterval = setInterval(() => goToSlide(currentSlide + 1), 4500);
}

// COUNTDOWN
function startCountdown() {
  if (!document.getElementById("cdH")) return;
  let end = localStorage.getItem("hm_countdown_end");
  if (!end || Date.now() > +end) {
    end = Date.now() + 6 * 60 * 60 * 1000;
    localStorage.setItem("hm_countdown_end", end);
  }
  function tick() {
    const diff = Math.max(0, +end - Date.now());
    const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    const eH = document.getElementById("cdH");
    const eM = document.getElementById("cdM");
    const eS = document.getElementById("cdS");
    if (eH) eH.textContent = h;
    if (eM) eM.textContent = m;
    if (eS) eS.textContent = s;
  }
  tick();
  setInterval(tick, 1000);
}

// RENDER
function renderFlashDeals() {
  const grid = document.getElementById("flashGrid");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.filter(p => p.isFlash).slice(0, 6).map(productCardHTML).join("");
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;
  let list = currentCategory === "all" ? [...PRODUCTS] : PRODUCTS.filter(p => p.category === currentCategory);
  const sort = document.getElementById("sortSelect");
  if (sort) {
    if (sort.value === "price-asc")  list.sort((a, b) => a.price - b.price);
    if (sort.value === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort.value === "name")       list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort.value === "rating")     list.sort((a, b) => b.rating - a.rating);
  }
  const sliced = list.slice(0, visibleCount);
  grid.innerHTML = sliced.map(productCardHTML).join("");
  const btn = document.getElementById("loadMoreBtn");
  if (btn) btn.style.display = sliced.length < list.length ? "inline-block" : "none";
}

function productCardHTML(p) {
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const inWishlist = wishlist.includes(p.id);
  const badgeClass = p.badge === "new" ? "new-badge" : p.badge === "hot" ? "hot-badge" : "";
  const badgeText  = p.badge === "new" ? "NEW" : p.badge === "hot" ? "🔥 HOT" : "SALE";
  return `
  <div class="product-card" id="card-${p.id}">
    ${p.badge ? `<span class="product-badge ${badgeClass}">${badgeText}</span>` : ""}
    <div class="product-img-wrap">
      <img src="${p.img}" alt="${p.name}" class="product-img"
           loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&q=80'"/>
      <button class="wishlist-btn ${inWishlist ? "active" : ""}" onclick="toggleWishlist(${p.id},this)">
        <i class="fa${inWishlist ? "s" : "r"} fa-heart"></i>
      </button>
    </div>
    <div class="product-info">
      <div class="product-brand">${p.brand}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-rating">
        <span class="stars">${starHTML(p.rating)}</span>
        <span class="rating-count">(${p.reviews})</span>
      </div>
      <div class="product-price-row">
        <span class="product-price">KES ${p.price.toLocaleString()}</span>
        ${p.oldPrice ? `<span class="product-old-price">KES ${p.oldPrice.toLocaleString()}</span>` : ""}
        ${discount ? `<span class="product-discount">-${discount}%</span>` : ""}
      </div>
      <button class="btn-add-cart" onclick="addToCart(${p.id})">
        <i class="fa fa-cart-plus"></i> Add to Cart
      </button>
    </div>
  </div>`;
}

function starHTML(rating) {
  let s = "";
  for (let i = 1; i <= 5; i++) {
    s += rating >= i ? "★" : rating >= i - 0.5 ? "⯨" : "☆";
  }
  return s;
}

// FILTER / SORT
function filterCategory(cat) {
  currentCategory = cat;
  visibleCount = 12;
  renderProducts();
  const section = document.getElementById("products");
  if (section) section.scrollIntoView({ behavior: "smooth" });
}

function sortProducts() { renderProducts(); }
function loadMore() { visibleCount += 8; renderProducts(); }

// CART
function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  updateCartCount();
  renderCartDrawer();
  openCart();
  showToast(`"${p.name.substring(0, 28)}…" added to cart!`);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart(); updateCartCount(); renderCartDrawer();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(); updateCartCount(); renderCartDrawer();
}

function saveCart() { localStorage.setItem("hm_cart", JSON.stringify(cart)); }

function updateCartCount() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll("#cartCount").forEach(el => el.textContent = total);
}

function openCart() {
  document.getElementById("cartDrawer")?.classList.add("open");
  document.getElementById("cartOverlay")?.classList.add("open");
  renderCartDrawer();
}

function closeCart() {
  document.getElementById("cartDrawer")?.classList.remove("open");
  document.getElementById("cartOverlay")?.classList.remove("open");
}

function renderCartDrawer() {
  const body = document.getElementById("cartDrawerBody");
  const totalEl = document.getElementById("cartTotal");
  if (!body) return;
  if (cart.length === 0) {
    body.innerHTML = `<div style="text-align:center;padding:40px 20px;color:#999;">
      <i class="fa fa-shopping-cart" style="font-size:3rem;margin-bottom:12px;display:block;"></i>
      Your cart is empty</div>`;
    if (totalEl) totalEl.textContent = "KES 0";
    return;
  }
  let total = 0;
  body.innerHTML = cart.map(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    if (!p) return "";
    total += p.price * item.qty;
    return `<div class="cart-item">
      <img src="${p.img}" alt="${p.name}" class="cart-item-img"
           onerror="this.src='https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80&q=60'"/>
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name.substring(0, 36)}…</div>
        <div class="cart-item-price">KES ${(p.price * item.qty).toLocaleString()}</div>
        <div class="cart-item-qty">
          <button onclick="changeQty(${p.id},-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${p.id},+1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${p.id})"><i class="fa fa-trash-alt"></i></button>
    </div>`;
  }).join("");
  if (totalEl) totalEl.textContent = "KES " + total.toLocaleString();
}

// WISHLIST
function toggleWishlist(id, btn) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) {
    wishlist.push(id);
    btn.classList.add("active");
    btn.innerHTML = '<i class="fas fa-heart"></i>';
    showToast("Added to wishlist ❤️");
  } else {
    wishlist.splice(idx, 1);
    btn.classList.remove("active");
    btn.innerHTML = '<i class="far fa-heart"></i>';
    showToast("Removed from wishlist.");
  }
  localStorage.setItem("hm_wishlist", JSON.stringify(wishlist));
}

// SEARCH
function setupSearch() {
  const form = document.getElementById("searchForm");
  const input = document.getElementById("searchInput");
  if (!form || !input) return;
  form.style.position = "relative";

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    document.getElementById("searchResults")?.remove();
    if (q.length < 2) return;
    const matches = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.includes(q)
    ).slice(0, 8);
    if (!matches.length) return;
    const dd = document.createElement("div");
    dd.id = "searchResults";
    matches.forEach(p => {
      const item = document.createElement("div");
      item.className = "search-result-item";
      item.innerHTML = `<img src="${p.img}" class="sr-img" alt="${p.name}"
        onerror="this.src='https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80&q=60'"/>
        <span>${p.name} <small style="color:#999">— KES ${p.price.toLocaleString()}</small></span>`;
      item.onclick = () => { dd.remove(); input.value = p.name; filterCategory(p.category); };
      dd.appendChild(item);
    });
    form.appendChild(dd);
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    document.getElementById("searchResults")?.remove();
    const q = input.value.trim().toLowerCase();
    if (!q) return;
    const grid = document.getElementById("productsGrid");
    if (!grid) return;
    const results = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.includes(q)
    );
    grid.innerHTML = results.length
      ? results.map(productCardHTML).join("")
      : `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#999;">
           <i class="fa fa-search" style="font-size:2.5rem;display:block;margin-bottom:12px;"></i>
           No products found for "<strong>${q}</strong>"</div>`;
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("click", e => {
    if (!form.contains(e.target)) document.getElementById("searchResults")?.remove();
  });
}

// NEWSLETTER
function subscribeNewsletter(e) {
  e.preventDefault();
  showToast("🎉 Subscribed! Check your inbox for exclusive deals.");
  e.target.reset();
}

// TOAST
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove("show"), 3000);
}

// SCROLL
function handleScroll() {
  const btn = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    if (btn) btn.classList.toggle("visible", window.scrollY > 400);
  });
}
