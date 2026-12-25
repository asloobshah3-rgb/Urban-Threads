/* Urban Threads: shop, filters and cart. Plain JavaScript, no libraries. */
const PRODUCTS = [
  {
    id: 1,
    name: "Alpine Storm Jacket",
    img: "p1.jpg",
    price: 9800,
    cat: "Jackets",
  },
  {
    id: 2,
    name: "Crimson V-Neck Tee",
    img: "p2.jpg",
    price: 1800,
    cat: "Tops",
  },
  {
    id: 6,
    name: "Be Kind Graphic Tee",
    img: "p6.jpg",
    price: 2000,
    cat: "Tops",
  },
  { id: 8, name: "Raglan Henley", img: "p8.jpg", price: 2600, cat: "Tops" },
  {
    id: 9,
    name: "Navy Rain Parka",
    img: "p9.jpg",
    price: 7400,
    cat: "Jackets",
  },
  {
    id: 11,
    name: "Slate Blue Long Sleeve",
    img: "p11.jpg",
    price: 2400,
    cat: "Tops",
  },
  {
    id: 13,
    name: "Khaki Field Jacket",
    img: "p13.jpg",
    price: 8600,
    cat: "Jackets",
  },
  {
    id: 15,
    name: "Draped Cloud Tee",
    img: "p15.jpg",
    price: 2200,
    cat: "Tops",
  },
  {
    id: 17,
    name: "Hooded Biker Jacket",
    img: "p17.jpg",
    price: 11500,
    cat: "Jackets",
  },
  {
    id: 19,
    name: "Navy Roll Backpack",
    img: "p19.jpg",
    price: 5200,
    cat: "Bags",
  },
];
/* Product photos: real product shots, stored in the img folder. */
const art = (p) => `<img src="img/${p.img}" alt="${p.name}" loading="lazy">`;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => "Rs " + n.toLocaleString("en-PK");
const findP = (id) => PRODUCTS.find((p) => p.id === id);

/* ---------- cart (saved in the browser with localStorage) ---------- */
let cart = {};
try {
  cart = JSON.parse(localStorage.getItem("ut_cart")) || {};
} catch (e) {}
function saveCart() {
  try {
    localStorage.setItem("ut_cart", JSON.stringify(cart));
  } catch (e) {}
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  $$(".cc").forEach((e) => (e.textContent = count));
}
function toast(text) {
  let t = $(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toast.id);
  toast.id = setTimeout(() => t.classList.remove("on"), 1600);
}
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  toast("Added to cart");
}

const productCard = (p) =>
  `<article class="pc"><div class="im">${art(p)}</div><div class="pi"><small>${p.cat}</small><h3>${p.name}</h3><div><b>${money(p.price)}</b><button class="btn s" data-add="${p.id}">Add to cart</button></div></div></article>`;

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-add]");
  if (a) addToCart(+a.dataset.add);
});

/* ---------- shared header ---------- */
const mb = $("#mb");
if (mb) mb.onclick = () => $("#nv").classList.toggle("on");
const page = document.body.dataset.page;
$$("nav a[data-p]").forEach((a) =>
  a.classList.toggle("on", a.dataset.p === page),
);
saveCart();

/* ---------- home page ---------- */
if (page === "home") {
  $("#featured").innerHTML = [17, 2, 13, 15]
    .map((id) => productCard(findP(id)))
    .join("");
  $("#nlf").onsubmit = (e) => {
    e.preventDefault();
    const m = $("#nlm"),
      ok = /^\S+@\S+\.\S+$/.test($("#nle").value.trim());
    m.textContent = ok
      ? "Thanks for subscribing! Your 10% code: THREADS10"
      : "Please enter a valid email address.";
    m.className = "msg " + (ok ? "ok" : "bad");
    if (ok) e.target.reset();
  };
}

/* ---------- shop page: search, category filter, sorting ---------- */
if (page === "shop") {
  const cats = ["All", ...new Set(PRODUCTS.map((p) => p.cat))];
  const params = new URLSearchParams(location.search);
  let cat = cats.includes(params.get("c")) ? params.get("c") : "All";
  const chips = $("#chips");
  const draw = () => {
    chips.innerHTML = cats
      .map(
        (c) =>
          `<button class="${c === cat ? "on" : ""}" data-c="${c}">${c}</button>`,
      )
      .join("");
    const q = $("#q").value.trim().toLowerCase();
    let list = PRODUCTS.filter(
      (p) =>
        (cat === "All" || p.cat === cat) && p.name.toLowerCase().includes(q),
    );
    const s = $("#sort").value;
    if (s === "low") list.sort((a, b) => a.price - b.price);
    if (s === "high") list.sort((a, b) => b.price - a.price);
    if (s === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    $("#grid").innerHTML = list.length
      ? list.map(productCard).join("")
      : '<p class="empty">No products match your search.</p>';
    $("#count").textContent = list.length + " items";
  };
  chips.onclick = (e) => {
    if (e.target.dataset.c) {
      cat = e.target.dataset.c;
      draw();
    }
  };
  $("#q").oninput = draw;
  $("#sort").onchange = draw;
  draw();
}

/* ---------- cart page: quantities, totals, checkout ---------- */
if (page === "cart") {
  const render = () => {
    const ids = Object.keys(cart)
      .map(Number)
      .filter((id) => findP(id));
    const box = $("#items");
    if (!ids.length) {
      box.innerHTML =
        '<p class="empty">Your cart is empty. <a href="shop.html"><u>Go shopping</u></a></p>';
      $("#side").style.display = "none";
      return;
    }
    $("#side").style.display = "block";
    box.innerHTML = ids
      .map((id) => {
        const p = findP(id),
          q = cart[id];
        return `<div class="ci"><div class="im">${art(p)}</div><div><h3>${p.name}</h3><small>${money(p.price)} each</small><div class="qty"><button data-q="${id}:-1" aria-label="Less">−</button><b>${q}</b><button data-q="${id}:1" aria-label="More">+</button><button class="rm" data-rm="${id}">Remove</button></div></div><b>${money(p.price * q)}</b></div>`;
      })
      .join("");
    const sub = ids.reduce((s, id) => s + findP(id).price * cart[id], 0);
    const ship = sub >= 8000 ? 0 : 250;
    $("#sub").textContent = money(sub);
    $("#ship").textContent = ship ? money(ship) : "Free";
    $("#tot").textContent = money(sub + ship);
  };
  $("#items").onclick = (e) => {
    const q = e.target.dataset.q,
      rm = e.target.dataset.rm;
    if (q) {
      const [id, d] = q.split(":").map(Number);
      cart[id] += d;
      if (cart[id] <= 0) delete cart[id];
    }
    if (rm) delete cart[rm];
    if (q || rm) {
      saveCart();
      render();
    }
  };
  $("#co").onsubmit = (e) => {
    e.preventDefault();
    if (!Object.keys(cart).length) return;
    const name = $("#nm").value.trim(),
      ph = $("#ph").value.trim(),
      ad = $("#ad").value.trim(),
      m = $("#cm");
    let err = "";
    if (name.length < 3) err = "Please enter your full name.";
    else if (!/^03\d{9}$/.test(ph)) err = "Phone must look like 03001234567.";
    else if (ad.length < 8) err = "Please enter your full address.";
    m.textContent = err;
    m.className = "msg bad";
    if (err) return;
    const order = "UT-" + Math.floor(100000 + Math.random() * 900000);
    cart = {};
    saveCart();
    $("#cartwrap").innerHTML =
      `<div class="box done"><h2>Order placed!</h2><p>Thank you, ${name.replace(/[<>&]/g, "")}. Your order number is <b>${order}</b>.<br>We will call you on ${ph.replace(/[<>&]/g, "")} to confirm delivery.</p><p style="margin-top:20px"><a class="btn" href="shop.html">Continue shopping</a></p></div>`;
  };
  render();
}
