// =========================================================
// ShopThip - การทำงานของเว็บทั้งหมด
// ข้อมูลเก็บในตัวแปร state เท่านั้น รีเฟรชแล้วเริ่มใหม่หมด (ไม่ใช้ localStorage)
// =========================================================

const START_CREDIT = 10000;
const FLASH_ROUND_MS = 15 * 60 * 1000; // Flash Sale รอบละ 15 นาที

const state = {
  started: false,       // กดรับเครดิตจาก How-to แล้วหรือยัง
  credit: 0,
  cart: [],             // { key, id, colorIdx, size, qty }
  owned: [],            // id คูปองที่เก็บแล้ว
  used: [],             // id คูปองที่ใช้ไปแล้ว
  selectedCoupon: null, // คูปองที่เลือกในหน้าตะกร้า
  stats: { orders: 0, beauty: 0, fashion: 0, it: 0, home: 0, flash: 0, coupons: 0, saved: 0 },
  extraCoupons: [],     // คูปองที่แลกจากสลิป
  claimed: [],          // id ภารกิจที่รับรางวัลแล้ว
  orders: [],
  homeCat: "all",
  missionTab: "missions",
  flashEnd: Date.now() + FLASH_ROUND_MS,
  flashSold: {},        // % ที่ขายไปแล้วของสินค้า Flash Sale
};

// ---------- ตัวช่วยเล็กๆ ----------
const $ = (sel) => document.querySelector(sel);
const app = $("#app");
const baht = (n) => "฿" + Math.round(n).toLocaleString("th-TH");
const getProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const allCoupons = () => COUPONS.concat(REWARD_COUPONS, state.extraCoupons);
const getCoupon = (id) => allCoupons().find((c) => c.id === id);
const isFlash = (p) => p.flashPrice != null;
const priceOf = (p) => (isFlash(p) ? p.flashPrice : p.sale);
const offPct = (p) => Math.round((1 - priceOf(p) / p.price) * 100);
const soldText = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : n);
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;

PRODUCTS.filter(isFlash).forEach((p) => (state.flashSold[p.id] = 45 + Math.floor(Math.random() * 30)));

// ---------- การ์ดสินค้า (ใช้ซ้ำหลายหน้า) ----------
function productCard(p) {
  return `
    <a class="pcard" href="#/product/${p.id}">
      <div class="pimg bg-${p.bg}">
        <span class="pill">-${offPct(p)}%</span>
        ${isFlash(p) ? '<span class="sticker">Flash<br>Sale</span>' : p.sold > 3000 ? '<span class="sticker sticker-y">ขาย<br>ดี</span>' : ""}
        ${productArt(p)}
      </div>
      <div class="pinfo">
        <div class="pinfo-top">
          <div class="pname">${p.name}</div>
          <div class="pprice">
            <span class="price">${baht(priceOf(p))}</span>
            <span class="price-old">${baht(p.price)}</span>
          </div>
        </div>
        <div class="pinfo-bottom">
          <span class="dots">${p.colors.map((c) => `<i style="background:${c.hex}"></i>`).join("")}</span>
          <span class="psold">${p.brand} · ขายแล้ว ${soldText(p.sold)}</span>
        </div>
      </div>
    </a>`;
}

// ข้อความวิ่งด้านบนสุด
const MARQUEE_TEXT = ["ช้อปจำลอง ไม่เสียเงินจริง", "รับเครดิตฟรี ฿10,000", "Flash Sale วนใหม่ทุก 15 นาที", "เก็บคูปองได้ 7 ใบ", "ทำภารกิจรับเครดิตเพิ่ม", "สั่งซื้อแล้วได้สลิปไว้แลกคูปอง"];
const starSVG = `<svg viewBox="0 0 20 20" width="14" height="14"><path d="M10 1 L12.4 7.6 L19 10 L12.4 12.4 L10 19 L7.6 12.4 L1 10 L7.6 7.6 Z" fill="currentColor"/></svg>`;
function marqueeHTML(items) {
  const once = items.map((t) => `<span>${t}</span>${starSVG}`).join("");
  return once + once + once;
}
$("#topMarquee").innerHTML = marqueeHTML(MARQUEE_TEXT);

// =========================================================
// หน้า 1: หน้าแรก
// =========================================================
function renderHome(query) {
  if (query.cat) state.homeCat = query.cat;
  const heroPicks = [14, 1, 9, 23].map(getProduct);
  const flashItems = PRODUCTS.filter(isFlash);
  const catIcons = { all: 5, beauty: 1, fashion: 19, it: 9, home: 14 };
  const catBg = { all: "yellow", beauty: "pink", fashion: "sky", it: "mint", home: "lilac" };

  app.innerHTML = `
    <section class="hero">
      <div class="hero-photo">
        <div class="stamp"><div class="wavy">
          ${heroPicks.map((p, i) => `<a href="#/product/${p.id}" class="hero-cell bg-${["sky", "pink", "yellow", "mint"][i]}" title="${p.name}">${productArt(p)}</a>`).join("")}
        </div></div>
        <span class="hero-sticker">ลดสูงสุด<br><b>68%</b></span>
      </div>
      <div class="hero-card">
        <div class="hero-card-inner">
          <span class="eyebrow">ร้านค้าจำลอง · ไม่เสียเงินจริง</span>
          <h1>ช้อปให้สนุก<br>แล้วดูว่า<em>ประหยัด</em>ไปเท่าไร</h1>
          <p>รับเครดิตจำลอง ฿10,000 เลือกของที่ชอบ เลือกสี เลือกไซส์ เหมือนช้อปจริงทุกขั้นตอน ทำภารกิจรับเครดิตเพิ่ม เก็บคูปองไว้ลดราคา</p>
          <div class="hero-btns">
            <a href="#/home" class="btn btn-red" id="goFeed">เริ่มเลือกสินค้า</a>
            <a href="#/missions" class="btn btn-outline">ดูภารกิจ</a>
          </div>
        </div>
      </div>
    </section>

    <div class="ribbon"><div class="marquee-track">${marqueeHTML(["ของแท้จากแบรนด์สมมติ", "เลือกสีและไซส์ได้จริง", "ส่งฟรีทุกคำสั่งซื้อ (จำลอง)", "รีเฟรชเมื่อไรก็เริ่มใหม่"])}</div></div>
    <div class="checker"></div>

    <section class="cats">
      ${CATEGORIES.map((c) => `
        <button class="cat-circle ${c.id === state.homeCat ? "active" : ""}" data-cat="${c.id}">
          <span class="cat-img bg-${catBg[c.id]}">${productArt(getProduct(catIcons[c.id]))}</span>
          <span>${c.name}</span>
        </button>`).join("")}
    </section>

    <section class="flash" id="flashZone">
      <div class="flash-head">
        <div>
          <h2 class="h-serif section-title">Flash Sale</h2>
          <p class="section-sub">ราคาพิเศษเฉพาะรอบนี้ หมดเวลาแล้วเริ่มรอบใหม่</p>
        </div>
        <div class="countdown">จบใน <b id="cdM">15</b><i>:</i><b id="cdS">00</b></div>
      </div>
      <div class="flash-grid">
        ${flashItems.map((p) => `
          <a class="flash-card" href="#/product/${p.id}">
            <div class="pimg bg-${p.bg}"><span class="pill">-${offPct(p)}%</span>${productArt(p)}</div>
            <div class="pname">${p.name}</div>
            <div class="price-row">
              <span class="price">${baht(p.flashPrice)}</span>
              <span class="price-old">${baht(p.price)}</span>
            </div>
            <div class="sold-bar"><span style="width:${state.flashSold[p.id]}%" data-sold="${p.id}"></span><em data-soldtxt="${p.id}">ขายไปแล้ว ${state.flashSold[p.id]}%</em></div>
          </a>`).join("")}
      </div>
    </section>

    <section class="promo">
      <div class="postcard">
        <span class="eyebrow">คูปองแจกฟรี</span>
        <h2>เก็บคูปองก่อนช้อป</h2>
        <p>มีคูปองให้เก็บ ${COUPONS.length} ใบ ทั้งลดเป็นบาท ลดเป็นเปอร์เซ็นต์ และคูปองเฉพาะหมวด เลือกใช้ได้ตอนสั่งซื้อ คำสั่งละ 1 ใบ</p>
        <a href="#/missions?tab=coupons" class="btn btn-red">ไปเก็บคูปอง</a>
      </div>
      <div class="promo-tickets">
        ${COUPONS.slice(0, 6).map((c, i) => `
          <a href="#/missions?tab=coupons" class="mini-ticket t-${c.color}" style="--r:${[-3, 2, -1, 3, -2, 1][i]}deg">
            <b>${c.type === "percent" ? c.value + "%" : "฿" + c.value}</b>
            <span>${c.cond}</span>
          </a>`).join("")}
      </div>
    </section>

    <div class="checker checker-yellow"></div>

    <section class="feed" id="feed">
      <div class="feed-head">
        <div>
          <h2 class="h-serif section-title">สินค้าทั้งหมด</h2>
          <p class="section-sub" id="feedCount"></p>
        </div>
        <div class="chips" id="catChips">
          ${CATEGORIES.map((c) => `<button class="chip ${c.id === state.homeCat ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`).join("")}
        </div>
      </div>
      <div class="grid" id="feedGrid"></div>
    </section>`;

  renderFeedGrid();

  // กดหมวด (ทั้งวงกลมและชิป) แล้วกรองสินค้า
  app.querySelectorAll("[data-cat]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.homeCat = btn.dataset.cat;
      app.querySelectorAll("[data-cat]").forEach((c) => c.classList.toggle("active", c.dataset.cat === state.homeCat));
      renderFeedGrid();
      if (btn.classList.contains("cat-circle")) $("#feed").scrollIntoView({ behavior: "smooth" });
    })
  );
  $("#goFeed").addEventListener("click", (e) => {
    e.preventDefault();
    $("#feed").scrollIntoView({ behavior: "smooth" });
  });

  updateCountdown();
  if (query.cat) setTimeout(() => $("#feed").scrollIntoView({ behavior: "smooth" }), 50);
  if (query.flash) setTimeout(() => $("#flashZone").scrollIntoView({ behavior: "smooth" }), 50);
}

function renderFeedGrid() {
  const list = state.homeCat === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === state.homeCat);
  $("#feedGrid").innerHTML = list.map(productCard).join("");
  $("#feedCount").textContent = `${catName(state.homeCat)} · พบ ${list.length} รายการ`;
}

// นาฬิกานับถอยหลัง Flash Sale (หมดเวลาแล้ววนรอบใหม่)
function updateCountdown() {
  let left = state.flashEnd - Date.now();
  if (left <= 0) {
    state.flashEnd = Date.now() + FLASH_ROUND_MS;
    Object.keys(state.flashSold).forEach((id) => (state.flashSold[id] = 30 + Math.floor(Math.random() * 30)));
    left = FLASH_ROUND_MS;
  }
  const m = $("#cdM"), s = $("#cdS");
  if (m) {
    m.textContent = String(Math.floor(left / 60000)).padStart(2, "0");
    s.textContent = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
  }
}
setInterval(updateCountdown, 1000);

// แถบ "ขายไปแล้ว" ค่อยๆ เพิ่มขึ้นเอง
setInterval(() => {
  Object.keys(state.flashSold).forEach((id) => {
    if (Math.random() < 0.5) state.flashSold[id] = Math.min(97, state.flashSold[id] + 1 + Math.floor(Math.random() * 3));
    const bar = document.querySelector(`[data-sold="${id}"]`);
    if (bar) {
      bar.style.width = state.flashSold[id] + "%";
      document.querySelector(`[data-soldtxt="${id}"]`).textContent = "ขายไปแล้ว " + state.flashSold[id] + "%";
    }
  });
}, 12000);

// =========================================================
// หน้า 2: หน้าสินค้า
// =========================================================
function renderProduct(id) {
  const p = getProduct(id);
  if (!p) return go("#/home");

  // ตัวเลือกของหน้านี้ (ถ้ามีไซส์เดียว เลือกให้เลย)
  const pick = { color: null, size: p.sizes.length === 1 ? p.sizes[0] : null, qty: 1 };
  const soldOut = p.soldOut || [];
  const related = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id)
    .concat(PRODUCTS.filter((x) => x.cat !== p.cat).slice(0, 4));
  const missionLine = MISSIONS.filter((m) => !state.claimed.includes(m.id) && (m.stat === p.cat || (m.stat === "flash" && isFlash(p))))
    .map((m) => `<div class="mission-tag">นับเข้าภารกิจ${m.name} (${progressText(m)})</div>`).join(" ");

  app.innerHTML = `
    ${backBar(`${catName(p.cat)} / ${p.brand}`)}
    <section class="product panel-${p.bg}">
      <div>
        <div class="gallery">
          <div class="thumbs" id="thumbs">
            ${p.colors.map((c, i) => `<button class="bg-${p.bg} ${i === 0 ? "active" : ""}" data-i="${i}" title="${c.name}">${productArt(p, i)}</button>`).join("")}
          </div>
          <div class="main-img bg-${p.bg}" id="mainImg">
            <span class="pill">-${offPct(p)}%</span>
            ${productArt(p)}
          </div>
        </div>
        <details class="accordion acc-pink">
          <summary>รายละเอียดสินค้า</summary>
          <div class="acc-body">
            <dl class="spec-list">${Object.entries(p.specs).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
          </div>
        </details>
        <details class="accordion acc-sky">
          <summary>การจัดส่งและการชำระเงิน</summary>
          <div class="acc-body">นี่คือร้านจำลอง ไม่มีการจัดส่งและไม่ตัดเงินจริง ระบบจะหักจากเครดิตจำลองของคุณเท่านั้น ในร้านจริงสินค้าลักษณะนี้มักจัดส่งภายใน 2-3 วันทำการ</div>
        </details>
      </div>

      <div class="pdetail">
        <div class="rating"><span class="stars">${"★".repeat(Math.round(p.rating))}</span> ${p.rating} · ขายแล้ว ${soldText(p.sold)} ชิ้น</div>
        <h1>${p.name}</h1>
        <div class="pshort">${p.brand} · ${p.short}</div>

        <div class="price-box">
          <span class="price">${baht(priceOf(p))}</span>
          <span class="price-old">${baht(p.price)}</span>
          <span class="off">-${offPct(p)}%</span>
        </div>
        <div class="save-line">ซื้อชิ้นนี้ประหยัดได้ ${baht(p.price - priceOf(p))}${isFlash(p) ? " · ราคา Flash Sale" : ""}</div>
        ${state.started && priceOf(p) > state.credit ? `<div class="warn-line">ราคาสูงกว่าเครดิตที่เหลือ (${baht(state.credit)}) ยังใส่ตะกร้าได้ แต่ต้องทำภารกิจรับเครดิตเพิ่มก่อนสั่งซื้อ</div>` : ""}

        <div class="opt" id="optColor">
          <div class="opt-label">${p.colorLabel} <span id="colorName">ยังไม่ได้เลือก</span></div>
          <div class="swatches">
            ${p.colors.map((c, i) => `<button class="swatch" style="background:${c.hex}" data-i="${i}" title="${c.name}" aria-label="${c.name}"></button>`).join("")}
          </div>
          <div class="opt-hint" id="hintColor"></div>
        </div>

        <div class="opt" id="optSize">
          <div class="opt-label">${p.sizeLabel} <span id="sizeName">${pick.size || "ยังไม่ได้เลือก"}</span></div>
          <div class="sizes">
            ${p.sizes.map((s) => `<button class="size ${pick.size === s ? "active" : ""}" data-s="${s}" ${soldOut.includes(s) ? "disabled title='หมดชั่วคราว'" : ""}>${s}</button>`).join("")}
          </div>
          <div class="opt-hint" id="hintSize"></div>
        </div>

        <div class="opt">
          <div class="opt-label">จำนวน</div>
          <div class="qty">
            <button id="qMinus" aria-label="ลดจำนวน">−</button>
            <span id="qNum">1</span>
            <button id="qPlus" aria-label="เพิ่มจำนวน">+</button>
          </div>
        </div>

        <div class="buy-row">
          <button class="btn btn-outline" id="addCart">ใส่ตะกร้า</button>
          <button class="btn btn-red" id="buyNow">ซื้อเลย</button>
        </div>
        ${missionLine}

        <div class="opt">
          <div class="opt-label">รายละเอียด</div>
          <p style="font-size:14px">${p.desc}</p>
        </div>
      </div>
    </section>

    <section class="related">
      <h2 class="h-serif section-title">คุณอาจชอบ</h2>
      <div class="scroll-row">${related.map(productCard).join("")}</div>
    </section>`;

  // อัปเดตปุ่มให้ดูเหมือนกดไม่ได้ จนกว่าจะเลือกครบ
  const refreshButtons = () => {
    const ready = pick.color !== null && pick.size !== null;
    ["#addCart", "#buyNow"].forEach((s) => $(s).classList.toggle("btn-gray", !ready));
    $("#qNum").textContent = pick.qty;
    $("#qMinus").disabled = pick.qty <= 1;
    $("#qPlus").disabled = pick.qty >= 10;
  };

  const setColor = (i) => {
    pick.color = i;
    document.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", Number(b.dataset.i) === i));
    document.querySelectorAll("#thumbs button").forEach((b) => b.classList.toggle("active", Number(b.dataset.i) === i));
    $("#colorName").textContent = p.colors[i].name;
    $("#hintColor").textContent = "";
    const img = $("#mainImg");
    img.querySelector(".art").style.opacity = 0;
    setTimeout(() => {
      img.querySelector(".art").outerHTML = productArt(p, i);
    }, 150);
    refreshButtons();
  };

  document.querySelectorAll(".swatch").forEach((b) => b.addEventListener("click", () => setColor(Number(b.dataset.i))));
  document.querySelectorAll("#thumbs button").forEach((b) => b.addEventListener("click", () => setColor(Number(b.dataset.i))));
  document.querySelectorAll(".size").forEach((b) =>
    b.addEventListener("click", () => {
      pick.size = b.dataset.s;
      document.querySelectorAll(".size").forEach((x) => x.classList.toggle("active", x === b));
      $("#sizeName").textContent = pick.size;
      $("#hintSize").textContent = "";
      refreshButtons();
    })
  );
  $("#qMinus").addEventListener("click", () => { pick.qty--; refreshButtons(); });
  $("#qPlus").addEventListener("click", () => { pick.qty++; refreshButtons(); });

  // เช็กว่าเลือกครบไหม ถ้าไม่ครบให้สั่นและบอกว่าขาดอะไร
  const checkPick = () => {
    let missing = null;
    if (pick.size === null) { missing = "#optSize"; $("#hintSize").textContent = "กรุณาเลือก" + p.sizeLabel; }
    if (pick.color === null) { missing = "#optColor"; $("#hintColor").textContent = "กรุณาเลือก" + p.colorLabel; }
    if (missing) {
      const el = $(missing);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
      return false;
    }
    return true;
  };

  $("#addCart").addEventListener("click", () => {
    if (!checkPick()) return;
    addToCart(p, pick);
    flyToCart();
    setTimeout(openDrawer, 650);
    toast(`ใส่ตะกร้าแล้ว: ${p.name} (${p.colors[pick.color].name}, ${pick.size}) x${pick.qty}`);
  });
  $("#buyNow").addEventListener("click", () => {
    if (!checkPick()) return;
    addToCart(p, pick);
    go("#/cart");
  });

  refreshButtons();
}

function addToCart(p, pick) {
  const key = `${p.id}|${pick.color}|${pick.size}`;
  const found = state.cart.find((c) => c.key === key);
  if (found) found.qty = Math.min(10, found.qty + pick.qty);
  else state.cart.push({ key, id: p.id, colorIdx: pick.color, size: pick.size, qty: pick.qty });
  updateHeader();
}

// ภาพสินค้าลอยเข้าไอคอนตะกร้า
function flyToCart() {
  const from = $("#mainImg .art").getBoundingClientRect();
  const to = $("#cartBtn").getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "fly";
  el.innerHTML = $("#mainImg .art").outerHTML;
  Object.assign(el.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    Object.assign(el.style, { left: to.left + "px", top: to.top + "px", width: "30px", height: "30px", opacity: 0.4 });
  });
  setTimeout(() => el.remove(), 750);
}

// =========================================================
// หน้า 3: ตะกร้า + Checkout
// =========================================================
function cartTotals() {
  let full = 0, sub = 0;
  const catSub = { beauty: 0, fashion: 0, it: 0, home: 0 }; // ยอดแยกตามหมวด ใช้กับคูปองเฉพาะหมวด
  state.cart.forEach((c) => {
    const p = getProduct(c.id);
    full += p.price * c.qty;
    sub += priceOf(p) * c.qty;
    catSub[p.cat] += priceOf(p) * c.qty;
  });
  return { full, sub, catSub, productDisc: full - sub };
}

// คำนวณว่าคูปองใช้ได้ไหม ลดได้เท่าไร
function couponCheck(c, t) {
  const base = c.cat ? t.catSub[c.cat] : t.sub;
  if (c.cat && base === 0) return { ok: false, msg: `ใช้ได้กับสินค้า${catName(c.cat)}เท่านั้น` };
  if (base < c.min) {
    return { ok: false, msg: c.cat ? `ซื้อ${catName(c.cat)}เพิ่มอีก ${baht(c.min - base)}` : `ซื้อเพิ่มอีก ${baht(c.min - base)} ใช้คูปองนี้ได้` };
  }
  let disc = c.type === "percent" ? Math.floor((base * c.value) / 100) : c.value;
  if (c.max) disc = Math.min(disc, c.max);
  disc = Math.min(disc, base);
  return { ok: true, disc };
}

function renderCart() {
  if (state.cart.length === 0) {
    app.innerHTML = `
      ${backBar("ตะกร้า")}
    <h1 class="h-serif page-title">ตะกร้า</h1>
      <div class="empty">
        ${`<svg class="art" viewBox="0 0 200 200">${ART.tote("#EFE2C6")}</svg>`}
        <h3>ตะกร้ายังว่างอยู่</h3>
        <p>ยังไม่มีสินค้าในตะกร้า ลองไปดูของที่ลดราคาวันนี้ก่อน</p>
        <a href="#/home" class="btn btn-red">ไปช้อปเลย</a>
      </div>`;
    return;
  }

  const t = cartTotals();
  const myCoupons = state.owned.filter((id) => !state.used.includes(id)).map(getCoupon);

  // ถ้าคูปองที่เลือกไว้ใช้ไม่ได้แล้ว (เช่น ลดจำนวนสินค้า) ให้ยกเลิก
  if (state.selectedCoupon) {
    const c = getCoupon(state.selectedCoupon);
    if (!couponCheck(c, t).ok) state.selectedCoupon = null;
  }
  const sel = state.selectedCoupon ? getCoupon(state.selectedCoupon) : null;
  const couponDisc = sel ? couponCheck(sel, t).disc : 0;
  const pay = t.sub - couponDisc;
  const after = state.credit - pay;
  const enough = after >= 0;

  app.innerHTML = `
    ${backBar("ตะกร้า")}
    <h1 class="h-serif page-title">ตะกร้า</h1>
    <div class="cart-layout">
      <div>
        <div class="cart-head"><span>สินค้า</span><span>จำนวน</span><span>ราคารวม</span><span>ลบ</span></div>
        ${state.cart.map((c) => {
          const p = getProduct(c.id);
          const color = p.colors[c.colorIdx];
          return `
          <div class="cart-row">
            <a class="cart-prod" href="#/product/${p.id}">
              <div class="cart-thumb bg-${p.bg}">${productArt(p, c.colorIdx)}</div>
              <div>
                <div class="cart-name">${p.name}</div>
                <div class="cart-meta">${p.colorLabel}: <b>${color.name}</b> · ${p.sizeLabel}: <b>${c.size}</b></div>
                <div class="cart-meta">ชิ้นละ ${baht(priceOf(p))}</div>
                ${isFlash(p) ? '<span class="flash-note">ราคา Flash Sale</span>' : ""}
              </div>
            </a>
            <div>
              <div class="qty">
                <button data-act="minus" data-key="${c.key}" ${c.qty <= 1 ? "disabled" : ""}>−</button>
                <span>${c.qty}</span>
                <button data-act="plus" data-key="${c.key}" ${c.qty >= 10 ? "disabled" : ""}>+</button>
              </div>
            </div>
            <div class="line-total">${baht(priceOf(p) * c.qty)}<small>${baht(p.price * c.qty)}</small></div>
            <div><button class="del-btn" data-act="del" data-key="${c.key}" aria-label="ลบสินค้า">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>
            </button></div>
          </div>`;
        }).join("")}
      </div>

      <aside class="summary">
        <h3>สรุปคำสั่งซื้อ</h3>
        <div class="coupon-pick">
          ${myCoupons.length === 0
            ? `<div class="no-coupon">ยังไม่มีคูปอง <a href="#/missions?tab=coupons">ไปเก็บคูปอง</a></div>`
            : myCoupons.map((c) => {
                const chk = couponCheck(c, t);
                return `
                <button class="coupon-opt ${state.selectedCoupon === c.id ? "active" : ""} ${chk.ok ? "" : "locked"}" data-coupon="${c.id}" ${chk.ok ? "" : "disabled"}>
                  <span class="radio"></span>
                  <span><b>${c.title}</b><small>${c.cond}</small>
                  ${chk.ok ? `<small>ลดได้ ${baht(chk.disc)}</small>` : `<small class="need">${chk.msg}</small>`}</span>
                </button>`;
              }).join("")}
        </div>

        <div class="sum-row"><span>ราคาเต็ม</span><span>${baht(t.full)}</span></div>
        <div class="sum-row minus"><span>ส่วนลดสินค้า</span><span>-${baht(t.productDisc)}</span></div>
        <div class="sum-row minus"><span>ส่วนลดคูปอง</span><span>-${baht(couponDisc)}</span></div>
        <div class="sum-row"><span>ค่าส่ง</span><span>ฟรี</span></div>
        <div class="sum-row sum-total"><span>ยอดตัดเครดิต</span><span>${baht(pay)}</span></div>
        <div class="sum-row sum-after"><span>เครดิตคงเหลือหลังซื้อ</span><span>${enough ? baht(after) : "ขาดอีก " + baht(-after)}</span></div>

        ${enough
          ? `<button class="btn btn-red btn-block" id="checkoutBtn">สั่งซื้อ (จำลอง)</button>`
          : `<a href="#/missions" class="btn btn-outline btn-block">เครดิตไม่พอ · ไปทำภารกิจ</a>`}
        <p class="fine">ไม่มีการตัดเงินจริง ระบบหักจากเครดิตจำลองเท่านั้น</p>
      </aside>
    </div>`;

  // ปุ่มเพิ่ม/ลด/ลบ
  app.querySelectorAll("[data-act]").forEach((b) =>
    b.addEventListener("click", () => {
      const item = state.cart.find((c) => c.key === b.dataset.key);
      if (b.dataset.act === "plus") item.qty++;
      if (b.dataset.act === "minus") item.qty--;
      if (b.dataset.act === "del") {
        state.cart = state.cart.filter((c) => c !== item);
        toast("ลบสินค้าออกจากตะกร้าแล้ว");
      }
      updateHeader();
      renderCart();
    })
  );
  // เลือกคูปอง (กดซ้ำเพื่อยกเลิก)
  app.querySelectorAll("[data-coupon]").forEach((b) =>
    b.addEventListener("click", () => {
      state.selectedCoupon = state.selectedCoupon === b.dataset.coupon ? null : b.dataset.coupon;
      renderCart();
    })
  );
  const cb = $("#checkoutBtn");
  if (cb) cb.addEventListener("click", () => checkout(cb, t, sel, couponDisc, pay));
}

function checkout(btn, t, coupon, couponDisc, pay) {
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> กำลังสั่งซื้อ';

  setTimeout(() => {
    // เก็บรายการสินค้าไว้ทำสลิป และนับความคืบหน้าภารกิจ
    const before = { ...state.stats };
    const lines = state.cart.map((c) => {
      const p = getProduct(c.id);
      state.stats[p.cat] += c.qty;
      if (isFlash(p)) state.stats.flash += c.qty;
      return { name: p.name, option: `${p.colors[c.colorIdx].name} / ${c.size}`, qty: c.qty, price: priceOf(p), full: p.price };
    });
    const itemCount = lines.reduce((s, l) => s + l.qty, 0);
    state.stats.orders += 1;
    if (coupon) state.stats.coupons += 1;
    state.stats.saved += t.full;

    const now = new Date();
    const order = {
      no: "ST" + now.toISOString().slice(2, 10).replace(/-/g, "") + "-" + String(Math.floor(1000 + Math.random() * 9000)),
      time: now.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" }),
      lines,
      items: itemCount,
      full: t.full,
      productDisc: t.productDisc,
      coupon: coupon ? coupon.title + " (" + coupon.cond + ")" : null,
      couponDisc,
      discount: t.productDisc + couponDisc,
      pay,
      creditAfter: state.credit - pay,
      redeemed: false,
    };
    state.orders.unshift(order);

    const oldCredit = state.credit;
    state.credit -= pay;
    if (coupon) state.used.push(coupon.id);
    state.selectedCoupon = null;
    state.cart = [];
    animateCredit(oldCredit, state.credit);
    updateHeader();

    // ภารกิจที่ขยับจากคำสั่งนี้
    const moved = MISSIONS.filter((m) => !state.claimed.includes(m.id) && before[m.stat] < m.goal && state.stats[m.stat] > before[m.stat]);
    showCelebration(order, moved);
    renderCart();
    moved.filter((m) => statOf(m) >= m.goal).forEach((m, i) =>
      setTimeout(() => toast(`ภารกิจ "${m.name}" สำเร็จ! ไปรับรางวัลได้เลย`), 600 + i * 400)
    );
  }, 800);
}

// =========================================================
// หน้า 4: ภารกิจ & คูปอง & สลิป
// =========================================================
const statOf = (m) => state.stats[m.stat];
const progressText = (m) => {
  const cur = Math.min(statOf(m), m.goal);
  return m.money ? `${baht(cur)} / ${baht(m.goal)}` : `${cur}/${m.goal}`;
};
function missionReady(m) {
  return statOf(m) >= m.goal && !state.claimed.includes(m.id);
}

function renderMissions(query) {
  if (query.tab) state.missionTab = query.tab;
  const readyCount = MISSIONS.filter(missionReady).length;
  const bgs = ["pink", "yellow", "sky", "mint"];
  const creditEarned = MISSIONS.filter((m) => state.claimed.includes(m.id) && m.reward.credit).reduce((s, m) => s + m.reward.credit, 0);

  const missionsHTML = `
    <div class="mission-summary">
      <div><b>${state.claimed.length}/${MISSIONS.length}</b><span>ภารกิจที่รับรางวัลแล้ว</span></div>
      <div><b>${baht(creditEarned)}</b><span>เครดิตที่ได้จากภารกิจ</span></div>
      <div><b>${readyCount}</b><span>รางวัลรอให้กดรับ</span></div>
    </div>
    <div class="mission-list">
      ${MISSIONS.map((m, i) => {
        const cur = Math.min(statOf(m), m.goal);
        const done = state.claimed.includes(m.id);
        const ready = missionReady(m);
        let btn = `<a href="${m.go}" class="btn btn-outline btn-block">ไปทำ</a>`;
        if (ready) btn = `<button class="btn btn-red btn-block" data-claim="${m.id}">รับรางวัล</button>`;
        if (done) btn = `<button class="btn btn-block" disabled>รับรางวัลแล้ว</button>`;
        return `
        <div class="mission rise ${ready ? "ready" : ""} ${done ? "done" : ""}" style="animation-delay:${i * 50}ms">
          <div class="mission-top">
            <div class="mission-num bg-${bgs[i % 4]}">${i + 1}</div>
            <span class="reward">${m.rewardText}</span>
          </div>
          <h3>${m.name}</h3>
          <p>${m.desc}</p>
          <div class="progress"><span style="width:${(cur / m.goal) * 100}%"></span></div>
          <div class="progress-text"><span>${done ? "สำเร็จแล้ว" : ready ? "ครบแล้ว กดรับได้เลย" : "ความคืบหน้า"}</span><span>${progressText(m)}</span></div>
          ${btn}
        </div>`;
      }).join("")}
    </div>
    <p class="note">รับรางวัลได้ภารกิจละ 1 ครั้ง ถ้ารีเฟรชหน้าเว็บ ความคืบหน้าจะเริ่มนับใหม่</p>`;

  const couponCard = (c, i) => {
    const owned = state.owned.includes(c.id);
    const used = state.used.includes(c.id);
    const big = c.type === "percent" ? c.value + "%" : "฿" + c.value;
    let btn = `<button class="btn btn-red btn-sm" data-collect="${c.id}">เก็บ</button>`;
    if (owned) btn = `<a href="#/cart" class="btn btn-outline btn-sm">เก็บแล้ว · ใช้ในตะกร้า</a>`;
    if (used) btn = "";
    return `
      <div class="ticket rise ${used ? "used" : ""}" style="animation-delay:${i * 40}ms">
        <div class="ticket-left ${c.color}"><div><small>${c.cat ? catName(c.cat) : "ส่วนลด"}</small>${big}</div></div>
        <div class="ticket-right">
          ${used ? '<span class="stamp">ใช้แล้ว</span>' : ""}
          <h4>${c.title}</h4>
          <p>${c.cond}</p>
          <p>ที่มา: ${c.from || "แจกฟรี"} · ใช้ได้ 1 ใบต่อคำสั่งซื้อ</p>
          ${btn}
        </div>
      </div>`;
  };
  const special = REWARD_COUPONS.concat(state.extraCoupons).filter((c) => state.owned.includes(c.id));
  const couponsHTML = `
    <div class="coupon-list">${COUPONS.map(couponCard).join("")}</div>
    ${special.length ? `<h2 class="h-serif sub-title">คูปองพิเศษของฉัน</h2><div class="coupon-list">${special.map(couponCard).join("")}</div>` : ""}
    <p class="note">กดเก็บแล้วเลือกใช้ได้ในหน้าตะกร้า ใช้ได้ครั้งละ 1 ใบ คูปองที่ใช้แล้วจะเป็นสีเทา ทำภารกิจหรือแลกสลิปเพื่อรับคูปองพิเศษเพิ่ม</p>`;

  const slipsHTML = state.orders.length === 0
    ? `<div class="empty"><h3>ยังไม่มีสลิป</h3><p>สั่งซื้อครั้งแรกแล้วสลิปจะมาอยู่ที่นี่ ดาวน์โหลดเก็บไว้หรือนำมาแลกคูปองได้</p><a href="#/home" class="btn btn-red">ไปช้อปเลย</a></div>`
    : `<div class="slip-list">${state.orders.map((o, i) => `
        <div class="slip-card rise" style="animation-delay:${i * 40}ms">
          <div class="slip-top"><b>${o.no}</b><span>${o.time}</span></div>
          <div class="slip-mid">
            <div><small>จำนวน</small>${o.items} ชิ้น</div>
            <div><small>ตัดเครดิต</small>${baht(o.pay)}</div>
            <div><small>ประหยัดได้</small><em>${baht(o.full)}</em></div>
          </div>
          <div class="slip-actions">
            <button class="btn btn-outline btn-sm" data-slip="${o.no}">ดูสลิป</button>
            ${o.redeemed ? `<button class="btn btn-sm" disabled>แลกคูปองแล้ว</button>` : `<button class="btn btn-red btn-sm" data-redeem="${o.no}">แลกเป็นคูปองลด ฿100</button>`}
          </div>
        </div>`).join("")}</div>
      <p class="note">สลิปแต่ละใบแลกเป็นคูปองลด ฿100 ได้ 1 ครั้ง และดาวน์โหลดเป็นรูปไว้อวดเพื่อนได้</p>`;

  app.innerHTML = `
    ${backBar("ภารกิจ & คูปอง")}
    <h1 class="h-serif page-title">ภารกิจ &amp; คูปอง</h1>
    <div class="tabs">
      <button data-tab="missions" class="${state.missionTab === "missions" ? "active" : ""}">ภารกิจ${readyCount ? `<span class="count">${readyCount}</span>` : ""}</button>
      <button data-tab="coupons" class="${state.missionTab === "coupons" ? "active" : ""}">คูปอง</button>
      <button data-tab="slips" class="${state.missionTab === "slips" ? "active" : ""}">สลิปของฉัน${state.orders.length ? `<span class="count">${state.orders.length}</span>` : ""}</button>
    </div>
    ${{ missions: missionsHTML, coupons: couponsHTML, slips: slipsHTML }[state.missionTab]}`;

  app.querySelectorAll("[data-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      state.missionTab = b.dataset.tab;
      renderMissions({});
    })
  );
  app.querySelectorAll("[data-collect]").forEach((b) =>
    b.addEventListener("click", () => {
      burstAt(b, 30);
      state.owned.push(b.dataset.collect);
      toast("เก็บคูปอง " + getCoupon(b.dataset.collect).title + " แล้ว");
      setTimeout(rerenderMissions, 250);
    })
  );
  app.querySelectorAll("[data-claim]").forEach((b) =>
    b.addEventListener("click", () => claimMission(b.dataset.claim, b))
  );
  app.querySelectorAll("[data-slip]").forEach((b) =>
    b.addEventListener("click", () => showReceipt(state.orders.find((o) => o.no === b.dataset.slip)))
  );
  app.querySelectorAll("[data-redeem]").forEach((b) =>
    b.addEventListener("click", () => {
      redeemSlip(state.orders.find((o) => o.no === b.dataset.redeem));
      burstAt(b, 30);
      setTimeout(rerenderMissions, 250);
    })
  );
}

// แลกสลิปเป็นคูปองลด ฿100 (สลิปละ 1 ครั้ง)
function redeemSlip(order) {
  if (order.redeemed) return;
  order.redeemed = true;
  const c = { id: "slip-" + order.no, type: "amount", value: 100, min: 0, title: "ลด ฿100", cond: "ไม่มีขั้นต่ำ ทุกหมวด", color: "red", from: "แลกจากสลิป " + order.no };
  state.extraCoupons.push(c);
  state.owned.push(c.id);
  toast("แลกสลิปเป็นคูปองลด ฿100 แล้ว ใช้ได้ในตะกร้า");
}

// วาดหน้าภารกิจใหม่ (เฉพาะถ้ายังอยู่หน้านี้ เผื่อผู้ใช้กดไปหน้าอื่นแล้ว)
function rerenderMissions() {
  if (location.hash.startsWith("#/missions")) renderMissions({});
}

function claimMission(id, btn) {
  const m = MISSIONS.find((x) => x.id === id);
  state.claimed.push(id);
  burstAt(btn, 70);
  if (m.reward.credit) {
    const old = state.credit;
    state.credit += m.reward.credit;
    flyCoins(btn, () => animateCredit(old, state.credit));
    toast(`ภารกิจสำเร็จ! รับเครดิต ${baht(m.reward.credit)}`);
  }
  if (m.reward.coupon) {
    state.owned.push(m.reward.coupon);
    toast(`ภารกิจสำเร็จ! ได้คูปอง ${getCoupon(m.reward.coupon).title} ไปอยู่ในแท็บคูปองแล้ว`);
  }
  updateHeader();
  setTimeout(rerenderMissions, 450);
}

// เหรียญบินจากปุ่มไปที่เครดิตบน Header
function flyCoins(fromEl, done) {
  const a = fromEl.getBoundingClientRect();
  const b = $("#creditBox").getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const coin = document.createElement("div");
    coin.className = "coin";
    coin.textContent = "฿";
    coin.style.left = a.left + a.width / 2 - 12 + (Math.random() - 0.5) * 60 + "px";
    coin.style.top = a.top + "px";
    document.body.appendChild(coin);
    setTimeout(() => {
      coin.style.left = b.left + b.width / 2 - 12 + "px";
      coin.style.top = b.top + 4 + "px";
      coin.style.opacity = 0.3;
    }, 30 + i * 70);
    setTimeout(() => coin.remove(), 900 + i * 70);
  }
  setTimeout(done, 750);
}

// =========================================================
// ตะกร้าแบบเลื่อนออกด้านขวา (เปิดจากไอคอนตะกร้า หรือหลังกดใส่ตะกร้า)
// =========================================================
const drawer = $("#drawer");
function openDrawer() {
  renderDrawer();
  drawer.classList.add("open");
  $("#drawerBg").classList.add("show");
}
function closeDrawer() {
  drawer.classList.remove("open");
  $("#drawerBg").classList.remove("show");
}
function renderDrawer() {
  const t = cartTotals();
  const count = state.cart.reduce((s, c) => s + c.qty, 0);
  const left = state.credit - t.sub;
  drawer.innerHTML = `
    <div class="drawer-head">
      <h3>ตะกร้าของฉัน <span class="count-dot">${count}</span></h3>
      <button class="drawer-close" id="dClose" aria-label="ปิด">×</button>
    </div>
    <div class="drawer-note">${count === 0 ? "ยังไม่มีสินค้าในตะกร้า" : left >= 0 ? `เครดิตพอ เหลือหลังซื้ออีก ${baht(left)}` : `เครดิตขาดอีก ${baht(-left)} ทำภารกิจรับเพิ่มได้`}</div>
    <div class="drawer-items">
      ${state.cart.map((c) => {
        const p = getProduct(c.id);
        return `
        <div class="d-item">
          <div class="d-thumb bg-${p.bg}">${productArt(p, c.colorIdx)}</div>
          <div class="d-info">
            <div class="d-name">${p.name}</div>
            <div class="d-opt">${p.colors[c.colorIdx].name} · ${c.size}</div>
            <div class="d-row">
              <div class="qty qty-sm">
                <button data-d="minus" data-key="${c.key}" ${c.qty <= 1 ? "disabled" : ""}>−</button>
                <span>${c.qty}</span>
                <button data-d="plus" data-key="${c.key}" ${c.qty >= 10 ? "disabled" : ""}>+</button>
              </div>
              <button class="d-remove" data-d="del" data-key="${c.key}">ลบ</button>
            </div>
          </div>
          <div class="d-price">${baht(priceOf(p) * c.qty)}</div>
        </div>`;
      }).join("")}
    </div>
    <div class="drawer-foot">
      ${count ? `
      <div class="sum-row"><span>ราคาเต็ม</span><span class="price-old">${baht(t.full)}</span></div>
      <div class="sum-row"><span>ราคาหลังลด</span><b>${baht(t.sub)}</b></div>
      <a href="#/cart" class="btn btn-outline btn-block" data-close>ดูตะกร้าและเลือกคูปอง</a>
      <a href="#/cart" class="btn btn-yellow btn-block" data-close>ไปสั่งซื้อ · ${baht(t.sub)}</a>` : `
      <a href="#/home" class="btn btn-red btn-block" data-close>ไปช้อปเลย</a>`}
      <button class="d-continue" data-close>ช้อปต่อ</button>
    </div>`;
  $("#dClose").addEventListener("click", closeDrawer);
  drawer.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeDrawer));
  drawer.querySelectorAll("[data-d]").forEach((b) =>
    b.addEventListener("click", () => {
      const item = state.cart.find((c) => c.key === b.dataset.key);
      if (b.dataset.d === "plus") item.qty++;
      if (b.dataset.d === "minus") item.qty--;
      if (b.dataset.d === "del") state.cart = state.cart.filter((c) => c !== item);
      updateHeader();
      renderDrawer();
      if (location.hash.startsWith("#/cart")) renderCart();
    })
  );
}
$("#cartBtn").addEventListener("click", openDrawer);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closeDrawer();
  if (state.started) closeModal();
});
$("#drawerBg").addEventListener("click", closeDrawer);

// =========================================================
// Header: เครดิต, จำนวนในตะกร้า, จุดแจ้งเตือน
// =========================================================
function updateHeader() {
  const count = state.cart.reduce((s, c) => s + c.qty, 0);
  const badge = $("#cartBadge");
  if (badge.textContent !== String(count)) {
    badge.textContent = count;
    badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
  }
  $("#navDot").classList.toggle("show", MISSIONS.some(missionReady));
}

// ตัวเลขเครดิตวิ่งจากค่าเก่าไปค่าใหม่
function animateCredit(from, to) {
  const el = $("#creditAmount");
  const box = $("#creditBox");
  box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump");
  countUp(el, from, to, 900);
}

function countUp(el, from, to, ms) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = baht(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - start) / ms);
    const ease = 1 - Math.pow(1 - k, 3);
    el.textContent = baht(from + (to - from) * ease);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// =========================================================
// ป๊อปอัป
// =========================================================
const overlay = $("#overlay");
function openModal(html, wide) {
  overlay.innerHTML = `<div class="modal ${wide ? "modal-slip" : ""}">${html}</div>`;
  overlay.classList.add("show");
}
function closeModal() {
  overlay.classList.remove("show");
  overlay.innerHTML = "";
}
overlay.addEventListener("click", (e) => {
  if (e.target === overlay && state.started) closeModal();
});

// ป๊อปอัป A: How-to
function showHowTo() {
  openModal(`
    ${state.started ? '<button class="modal-close" id="mClose" aria-label="ปิด">×</button>' : ""}
    <h2 class="h-serif">ยินดีต้อนรับสู่ ShopThip</h2>
    <p class="sub">ร้านค้าจำลองสำหรับฝึกช้อปแบบไม่เสียเงินจริง</p>
    <div class="steps">
      <div class="step"><span class="step-num">1</span><p>เว็บนี้คือ<b>การช้อปจำลอง</b> ทุกอย่างเหมือนร้านจริง แต่ไม่มีการจ่ายเงินจริงแม้แต่บาทเดียว</p></div>
      <div class="step"><span class="step-num">2</span><p>รับ<b>เครดิต ฿10,000</b> แล้วเลือกสินค้า เลือกสีและไซส์ ใส่ตะกร้า แล้วกดสั่งซื้อ จะได้<b>สลิป</b>ไว้ดาวน์โหลดหรือแลกคูปอง</p></div>
      <div class="step"><span class="step-num">3</span><p><b>ทำภารกิจ</b>เพื่อรับเครดิตเพิ่ม และ<b>เก็บคูปอง</b>มาลดราคา รีเฟรชหน้าเว็บเมื่อไรจะเริ่มใหม่ทั้งหมด</p></div>
    </div>
    <button class="btn btn-red btn-block" id="mStart">${state.started ? "เข้าใจแล้ว" : "รับ ฿10,000 แล้วเริ่มช้อป"}</button>
  `);
  $("#mStart").addEventListener("click", () => {
    const btn = $("#mStart").getBoundingClientRect();
    closeModal();
    if (!state.started) {
      state.started = true;
      state.credit = START_CREDIT;
      confetti({ x: btn.left + btn.width / 2, y: btn.top, count: 60, power: 10, duration: 1300 });
      animateCredit(0, START_CREDIT);
      toast("ได้รับเครดิตจำลอง ฿10,000 แล้ว");
      route();
    }
  });
  const c = $("#mClose");
  if (c) c.addEventListener("click", closeModal);
}
$("#helpBtn").addEventListener("click", showHowTo);

// ป๊อปอัป B: Celebration หลังสั่งซื้อ
function showCelebration(order, moved) {
  openModal(`
    <div class="celebrate">
      <h2 class="h-serif">สั่งซื้อสำเร็จ!</h2>
      <p class="order-no">เลขคำสั่งซื้อ ${order.no} · ${order.items} ชิ้น · ตัดเครดิต ${baht(order.pay)}</p>
      <div class="saved-box">
        <p>คืนนี้คุณประหยัดได้</p>
        <div class="saved-num" id="savedNum">฿0</div>
        <div class="saved-sub">เพราะไม่ได้จ่ายเงินจริงเลย · ได้ส่วนลดไป ${baht(order.discount)}</div>
      </div>
      ${moved.length ? `<div class="cele-missions">${moved.map((m) => {
        const ok = statOf(m) >= m.goal;
        return `<div><span>${m.name}</span><span class="${ok ? "ok" : ""}">${ok ? "สำเร็จแล้ว ไปรับรางวัล" : progressText(m)}</span></div>`;
      }).join("")}</div>` : ""}
      <button class="btn btn-red btn-block" id="mContinue">ช้อปต่อ</button>
      <div class="cele-row">
        <button class="btn btn-outline" id="mSlip">ดูสลิป</button>
        ${moved.some((m) => statOf(m) >= m.goal) ? '<a href="#/missions?tab=missions" class="btn btn-outline" id="mMissions">ไปรับรางวัล</a>' : ""}
      </div>
    </div>
  `);
  countUp($("#savedNum"), 0, order.full, 1400);
  confetti();
  $("#mContinue").addEventListener("click", () => { closeModal(); go("#/home"); });
  $("#mSlip").addEventListener("click", () => showReceipt(order));
  const mm = $("#mMissions");
  if (mm) mm.addEventListener("click", closeModal);
}

// ป๊อปอัป C: สลิปจำลอง
function showReceipt(o) {
  openModal(`
    <button class="modal-close" id="mClose" aria-label="ปิด">×</button>
    <div class="receipt" id="receipt">
      <div class="r-logo">ShopThip</div>
      <div class="r-center">สลิปจำลอง · ไม่ใช่ใบเสร็จรับเงินจริง</div>
      <div class="r-row"><span>เลขที่</span><span>${o.no}</span></div>
      <div class="r-row"><span>วันที่</span><span>${o.time}</span></div>
      <div class="r-line"></div>
      ${o.lines.map((l) => `
        <div class="r-item">
          <div class="r-row"><span>${l.name}</span><span>${baht(l.price * l.qty)}</span></div>
          <div class="r-sub">${l.option} · ${l.qty} x ${baht(l.price)}</div>
        </div>`).join("")}
      <div class="r-line"></div>
      <div class="r-row"><span>ราคาเต็ม</span><span>${baht(o.full)}</span></div>
      <div class="r-row"><span>ส่วนลดสินค้า</span><span>-${baht(o.productDisc)}</span></div>
      <div class="r-row"><span>คูปอง${o.coupon ? " " + o.coupon.split(" (")[0] : ""}</span><span>-${baht(o.couponDisc)}</span></div>
      <div class="r-row r-total"><span>ชำระด้วยเครดิต</span><span>${baht(o.pay)}</span></div>
      <div class="r-row"><span>เครดิตคงเหลือ</span><span>${baht(o.creditAfter)}</span></div>
      <div class="r-saved"><small>ยอดที่ประหยัดได้</small>${baht(o.full)}</div>
      <div class="r-barcode"></div>
      <div class="r-center">ขอบคุณที่ช้อปกับ ShopThip</div>
    </div>
    <div class="cele-row">
      <button class="btn btn-red" id="rDownload">ดาวน์โหลดเป็นรูป</button>
      ${o.redeemed ? `<button class="btn" disabled>แลกคูปองแล้ว</button>` : `<button class="btn btn-outline" id="rRedeem">แลกเป็นคูปองลด ฿100</button>`}
    </div>
  `, true);
  $("#mClose").addEventListener("click", closeModal);
  $("#rDownload").addEventListener("click", () => downloadReceipt(o));
  const rr = $("#rRedeem");
  if (rr) rr.addEventListener("click", () => {
    redeemSlip(o);
    burstAt(rr, 40);
    rr.outerHTML = `<button class="btn" disabled>แลกคูปองแล้ว</button>`;
    if (location.hash.startsWith("#/missions")) renderMissions({});
  });
}

// วาดสลิปลง canvas แล้วบันทึกเป็นไฟล์ PNG
function downloadReceipt(o) {
  const W = 600, pad = 44;
  const H = 640 + o.lines.length * 62;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const sans = '"Noto Sans Thai", "Prompt", sans-serif';

  ctx.fillStyle = "#FDB8C3"; ctx.fillRect(0, 0, W, H);
  // กระดาษขอบหยัก
  ctx.fillStyle = "#FDF7EC";
  ctx.beginPath();
  ctx.moveTo(24, 24);
  for (let x = 24; x < W - 24; x += 16) { ctx.lineTo(x + 8, 14); ctx.lineTo(x + 16, 24); }
  ctx.lineTo(W - 24, H - 24);
  for (let x = W - 24; x > 24; x -= 16) { ctx.lineTo(x - 8, H - 14); ctx.lineTo(x - 16, H - 24); }
  ctx.closePath(); ctx.fill();

  let y = 90;
  const text = (s, x, yy, opt = {}) => {
    ctx.font = `${opt.weight || 400} ${opt.size || 18}px ${opt.font || sans}`;
    ctx.fillStyle = opt.color || "#4A2A24";
    ctx.textAlign = opt.align || "left";
    ctx.fillText(s, x, yy);
  };
  const row = (l, r, opt = {}) => { text(l, pad, y, opt); text(r, W - pad, y, { ...opt, align: "right" }); y += opt.gap || 32; };
  const dash = () => {
    ctx.strokeStyle = "#D9C3AE"; ctx.setLineDash([6, 6]); ctx.beginPath();
    ctx.moveTo(pad, y - 10); ctx.lineTo(W - pad, y - 10); ctx.stroke(); ctx.setLineDash([]); y += 20;
  };
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

  text("ShopThip", W / 2, y, { size: 48, weight: 700, color: "#CF4438", align: "center", font: '"Prompt", sans-serif' }); y += 34;
  text("สลิปจำลอง · ไม่ใช่ใบเสร็จรับเงินจริง", W / 2, y, { size: 15, color: "#9A7A70", align: "center" }); y += 42;
  row("เลขที่", o.no); row("วันที่", o.time); dash();
  o.lines.forEach((l) => {
    row(cut(l.name, 30), baht(l.price * l.qty), { gap: 26, weight: 500 });
    text(`${l.option} · ${l.qty} x ${baht(l.price)}`, pad, y, { size: 14, color: "#9A7A70" }); y += 36;
  });
  dash();
  row("ราคาเต็ม", baht(o.full));
  row("ส่วนลดสินค้า", "-" + baht(o.productDisc));
  row("ส่วนลดคูปอง", "-" + baht(o.couponDisc));
  row("ชำระด้วยเครดิต", baht(o.pay), { size: 22, weight: 600, color: "#CF4438", gap: 34 });
  row("เครดิตคงเหลือ", baht(o.creditAfter));
  y += 10;
  ctx.fillStyle = "#FDB8C3"; ctx.beginPath(); ctx.roundRect(pad, y, W - pad * 2, 96, 18); ctx.fill();
  text("ยอดที่ประหยัดได้", W / 2, y + 32, { size: 16, align: "center" });
  text(baht(o.full), W / 2, y + 78, { size: 40, weight: 700, color: "#CF4438", align: "center", font: '"Prompt", sans-serif' });
  y += 130;
  // บาร์โค้ดจำลอง
  let bx = pad + 60;
  ctx.fillStyle = "#4A2A24";
  for (let i = 0; bx < W - pad - 60; i++) { const w = (i * 7) % 3 + 1; ctx.fillRect(bx, y, w * 2, 50); bx += w * 2 + 3; }
  y += 80;
  text("ขอบคุณที่ช้อปกับ ShopThip", W / 2, y, { size: 16, color: "#9A7A70", align: "center" });

  const a = document.createElement("a");
  a.download = `ShopThip-slip-${o.no}.png`;
  a.href = cv.toDataURL("image/png");
  a.click();
  toast("บันทึกสลิปเป็นรูปแล้ว");
}

// พลุกระดาษ
// confetti() = พลุใหญ่กลางจอ, confetti({ x, y, count }) = พลุเล็กตรงจุดที่กำหนด
let confettiParts = [];
let confettiRunning = false;
function confetti(opt = {}) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#confetti");
  const ctx = cv.getContext("2d");
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  const colors = ["#CF4438", "#FDB8C3", "#FFD97D", "#ADCDDF", "#B6DCC8", "#FAF0E1"];
  const x = opt.x ?? cv.width / 2, y = opt.y ?? cv.height * 0.45;
  const power = opt.power ?? 16;
  const life = performance.now() + (opt.duration ?? 2000);
  const small = opt.count != null && opt.count < 100;
  for (let i = 0; i < (opt.count ?? 160); i++) {
    confettiParts.push({
      x: x + (Math.random() - 0.5) * (small ? 20 : 200), y,
      vx: (Math.random() - 0.5) * power, vy: -Math.random() * power - (small ? 2 : 4),
      w: (small ? 4 : 6) + Math.random() * 5, h: (small ? 6 : 8) + Math.random() * 6,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)], life,
    });
  }
  if (confettiRunning) return;
  confettiRunning = true;
  const tick = (now) => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    confettiParts = confettiParts.filter((b) => now < b.life && b.y < cv.height + 40);
    confettiParts.forEach((b) => {
      b.vy += 0.4; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    });
    if (confettiParts.length) requestAnimationFrame(tick);
    else confettiRunning = false;
  };
  requestAnimationFrame(tick);
}
// พลุเล็กๆ ตรงปุ่มที่กด
function burstAt(el, count) {
  const r = el.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count, power: 9, duration: 1200 });
}

// Toast แจ้งเตือนมุมขวาล่าง
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  const wrap = $("#toastWrap");
  wrap.appendChild(t);
  while (wrap.children.length > 3) wrap.firstChild.remove(); // แสดงพร้อมกันไม่เกิน 3 อัน
  setTimeout(() => t.classList.add("out"), 2200);
  setTimeout(() => t.remove(), 2600);
}

// =========================================================
// Router: ดูจาก # ใน URL ว่าจะแสดงหน้าไหน
// เช่น #/home, #/product/5, #/cart, #/missions?tab=coupons
// =========================================================
function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

// ปุ่มย้อนกลับ + เส้นทางว่าอยู่หน้าไหน (ใช้ในหน้าย่อยทุกหน้า)
let pagesVisited = 0;
function backBar(where) {
  return `
    <div class="backbar">
      <button class="back-btn" data-back>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
        ย้อนกลับ
      </button>
      <nav class="crumbs"><a href="#/home">หน้าแรก</a><span>/</span><b>${where}</b></nav>
    </div>`;
}
// ถ้าเคยเปิดหน้าอื่นในเว็บมาก่อน ให้ย้อนไปหน้านั้น ถ้าไม่เคย กลับหน้าแรก
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-back]")) return;
  if (pagesVisited > 1) history.back();
  else go("#/home");
});

function route() {
  pagesVisited++;
  const [path, qs] = (location.hash.slice(1) || "/home").split("?");
  const query = Object.fromEntries(new URLSearchParams(qs || ""));
  const parts = path.split("/").filter(Boolean);
  const page = parts[0] || "home";

  document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.page === page));

  if (page === "product") renderProduct(parts[1]);
  else if (page === "cart") renderCart();
  else if (page === "missions") renderMissions(query);
  else renderHome(query);

  if (!query.cat && !query.flash) window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", route);
route();
updateHeader();
showHowTo(); // ขึ้นทุกครั้งที่เข้าเว็บ เพราะไม่เก็บข้อมูลไว้
