const $ = (id) => document.getElementById(id);
const rs = (n) => "Rs. " + Math.round(n).toLocaleString("en-US");
const menu = [
  {
    id: 1,
    n: "Espresso",
    c: "Coffee",
    e: "☕",
    p: 350,
    d: "Double shot of our house blend. Dark chocolate and orange peel.",
  },
  {
    id: 2,
    n: "Flat White",
    c: "Coffee",
    e: "🥛",
    p: 450,
    d: "Velvety microfoam over a double ristretto.",
  },
  {
    id: 3,
    n: "Cold Brew",
    c: "Coffee",
    e: "🧊",
    p: 550,
    d: "Steeped for 18 hours. Smooth and low in acidity.",
  },
  {
    id: 4,
    n: "Caramel Latte",
    c: "Coffee",
    e: "🍯",
    p: 600,
    d: "Espresso, steamed milk and house-made caramel.",
  },
  {
    id: 5,
    n: "Masala Chai",
    c: "Tea & Other",
    e: "🫖",
    p: 400,
    d: "Black tea simmered with cardamom, ginger and cinnamon.",
  },
  {
    id: 6,
    n: "Hot Chocolate",
    c: "Tea & Other",
    e: "🍫",
    p: 450,
    d: "Real dark chocolate melted into steamed milk.",
  },
  {
    id: 7,
    n: "Almond Croissant",
    c: "Bakes",
    e: "🥐",
    p: 450,
    d: "Baked each morning with a toasted almond filling.",
  },
  {
    id: 8,
    n: "Blueberry Muffin",
    c: "Bakes",
    e: "🧁",
    p: 350,
    d: "Soft crumb, real blueberries, crunchy sugar top.",
  },
  {
    id: 9,
    n: "Cinnamon Roll",
    c: "Bakes",
    e: "🌀",
    p: 450,
    d: "Warm, sticky and served with cream cheese glaze.",
  },
];
const reviews = [
  {
    t: "The flat white here is the best in town, and the croissants sell out for a reason.",
    a: "Amina, regular",
  },
  {
    t: "Quiet corners, fast Wi-Fi and coffee that actually tastes like coffee. I study here every weekend.",
    a: "Daniyal, student",
  },
  {
    t: "We held a small birthday here. The staff made it feel like a living room.",
    a: "Sara, guest",
  },
];
let cart = {},
  filter = "All";

// nav
$("menuBtn").onclick = () =>
  $("menuBtn").setAttribute(
    "aria-expanded",
    $("menu").classList.toggle("open"),
  );
$("menu").addEventListener("click", (e) => {
  if (e.target.tagName === "A") $("menu").classList.remove("open");
});

// open now status
(function () {
  const d = new Date(),
    day = d.getDay(),
    h = d.getHours() + d.getMinutes() / 60;
  const hrs = day === 0 ? [8, 18] : day === 6 ? [8, 21] : [7, 20];
  const open = h >= hrs[0] && h < hrs[1];
  $("openStatus").textContent = open
    ? "We're open now"
    : "Closed now. Opens " +
      (hrs[0] > 7 ? "at 8:00 am" : "at 7:00 am") +
      " on weekdays";
})();

// menu with filter
const cats = ["All", ...new Set(menu.map((m) => m.c))];
$("tabs").innerHTML = cats
  .map(
    (c) => `<button aria-pressed="${c === filter}" data-c="${c}">${c}</button>`,
  )
  .join("");
$("tabs").onclick = (e) => {
  if (!e.target.dataset.c) return;
  filter = e.target.dataset.c;
  [...$("tabs").children].forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.c === filter),
  );
  renderMenu();
};
function renderMenu() {
  $("menuGrid").innerHTML = menu
    .filter((m) => filter === "All" || m.c === filter)
    .map(
      (m) =>
        `<article class="item"><span class="emoji" aria-hidden="true">${m.e}</span><h3>${m.n}</h3><p>${m.d}</p>
     <div class="row"><span class="price">${rs(m.p)}</span><button class="add" data-id="${m.id}">Add</button></div></article>`,
    )
    .join("");
}
$("menuGrid").onclick = (e) => {
  if (e.target.dataset.id) change(+e.target.dataset.id, 1);
};
renderMenu();

// cart
function change(id, delta) {
  $("orderMsg").textContent = "";
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}
function renderCart() {
  const ids = Object.keys(cart);
  let total = 0,
    count = 0;
  $("cartList").innerHTML = ids.length
    ? ids
        .map((id) => {
          const m = menu.find((x) => x.id == id),
            q = cart[id];
          total += m.p * q;
          count += q;
          return `<li><span>${m.n}</span><span class="qty"><button data-id="${id}" data-d="-1" aria-label="Remove one ${m.n}">−</button> ${q} <button data-id="${id}" data-d="1" aria-label="Add one ${m.n}">+</button></span><span>${rs(m.p * q)}</span></li>`;
        })
        .join("")
    : "<li>Your order is empty. Add something from the menu.</li>";
  $("cartTotal").textContent = rs(total);
  $("cartCount").textContent = count;
}
$("cartList").onclick = (e) => {
  if (e.target.dataset.d) change(+e.target.dataset.id, +e.target.dataset.d);
};
$("cartBtn").onclick = () => {
  $("drawer").hidden = false;
};
$("closeCart").onclick = () => {
  $("drawer").hidden = true;
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("drawer").hidden = true;
});
$("checkout").onclick = () => {
  const ids = Object.keys(cart);
  if (!ids.length) {
    $("orderMsg").textContent = "Add at least one item first.";
    return;
  }
  let total = 0;
  const lines = ids
    .map((id) => {
      const m = menu.find((x) => x.id == id),
        q = cart[id];
      total += m.p * q;
      return `<li><span>${q} x ${m.n}</span><span>${rs(m.p * q)}</span></li>`;
    })
    .join("");
  const num = Math.floor(100 + Math.random() * 900);
  cart = {};
  $("cartCount").textContent = 0;
  $("cartList").innerHTML =
    `<li><strong>Order #${num} confirmed</strong></li>` + lines;
  $("cartTotal").textContent = rs(total);
  $("orderMsg").textContent =
    "Thank you! We'll call your name in about 10 minutes. Add more items to start a new order.";
};
renderCart();

// counters (start when visible)
const io = new IntersectionObserver(
  (es) =>
    es.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const to = +en.target.dataset.to;
      let v = 0;
      const step = Math.ceil(to / 50);
      const t = setInterval(() => {
        v = Math.min(to, v + step);
        en.target.textContent = v.toLocaleString();
        if (v === to) clearInterval(t);
      }, 30);
    }),
  { threshold: 0.6 },
);
document.querySelectorAll(".facts strong").forEach((el) => io.observe(el));

// reviews slider
let ri = 0;
function showReview() {
  const r = reviews[ri];
  $("quote").innerHTML = `“${r.t}”<cite>${r.a}</cite>`;
}
$("prev").onclick = () => {
  ri = (ri + reviews.length - 1) % reviews.length;
  showReview();
};
$("next").onclick = () => {
  ri = (ri + 1) % reviews.length;
  showReview();
};
setInterval(() => $("next").click(), 7000);
showReview();

// reservation form
$("date").min = new Date().toISOString().split("T")[0];
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = ["name", "email", "date"].map($);
  f.forEach((x) => x.classList.remove("bad"));
  const bad = f.filter(
    (x) =>
      !x.value.trim() ||
      (x.type === "email" && !/^\S+@\S+\.\S+$/.test(x.value)),
  );
  bad.forEach((x) => x.classList.add("bad"));
  if (bad.length) {
    $("formMsg").textContent =
      "Please enter your name, a valid email and a date.";
    return;
  }
  $("formMsg").textContent =
    `Thanks, ${$("name").value.trim()}! Table for ${$("guests").value} on ${$("date").value} is requested.`;
  e.target.reset();
});
