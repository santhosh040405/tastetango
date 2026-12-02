/* =========================================================================
   TasteTango — Checkout (checkout.html)
   Cart review, bill calculation, address/payment form and order confirmation.
   ========================================================================= */
(function () {
  "use strict";

  var D = window.TT_DATA, TT = window.TT;
  if (!D || !TT) return;

  var esc = TT.esc;
  var app = TT.$("#checkoutApp");
  var empty = TT.$("#checkoutEmpty");
  var success = TT.$("#checkoutSuccess");
  var form = TT.$("#checkoutForm");
  var placed = false;

  function round2(n) { return Math.round(n * 100) / 100; }

  function bill() {
    var items = TT.cart.subtotal();
    var tipEl = TT.$('input[name="tip"]:checked');
    var tip = tipEl ? Number(tipEl.value) : 0;
    var delivery = items >= D.freeDeliveryAbove ? 0 : D.deliveryFee;
    var gst = round2(items * D.gstRate);
    var total = Math.round(items + delivery + D.platformFee + gst + tip);
    return { items: items, tip: tip, delivery: delivery, platform: D.platformFee, gst: gst, total: total };
  }

  function paymentMethod() {
    var p = TT.$('input[name="payment"]:checked');
    return p ? p.value : "";
  }

  /* ---------- Rendering ---------- */
  function renderRestaurant(c) {
    var r = c.restaurant;
    TT.$("#coRest").innerHTML =
      '<img src="' + TT.src(r.img) + '" alt="">' +
      '<div><h3>' + esc(r.name) + '</h3><p>' + esc(r.outlet) + ', ' + esc(r.city) + '</p>' +
      '<a class="link-arrow" style="font-size:13.5px" href="restaurants.html?city=' + encodeURIComponent(r.citySlug) +
      '&open=' + encodeURIComponent(r.id) + '">Add more items <i class="bi bi-plus-lg" aria-hidden="true"></i></a></div>';
  }

  function renderItems(c) {
    TT.$("#coItems").innerHTML = c.items.map(function (i) {
      return '<div class="co-item">' +
        '<span class="vmark' + (i.veg ? "" : " nv") + '" role="img" aria-label="' + (i.veg ? "Vegetarian" : "Non-vegetarian") + '"></span>' +
        '<span class="name">' + esc(i.name) + '</span>' +
        '<div class="qty" role="group" aria-label="Quantity of ' + esc(i.name) + '">' +
          '<button type="button" data-dec="' + esc(i.id) + '" aria-label="Remove one ' + esc(i.name) + '">−</button>' +
          '<output>' + i.qty + '</output>' +
          '<button type="button" data-inc="' + esc(i.id) + '" aria-label="Add one more ' + esc(i.name) + '">+</button>' +
        '</div>' +
        '<span class="amt">' + TT.inr(i.qty * i.price) + '</span>' +
      '</div>';
    }).join("");
  }

  function renderBill() {
    var b = bill();
    var html = '<h4>Bill details</h4>' +
      '<div class="bill-row"><span>Item total</span><span>' + TT.inr(b.items) + '</span></div>' +
      '<div class="bill-row"><span>Delivery partner fee</span>' +
        (b.delivery === 0
          ? '<span><s>' + TT.inr(D.deliveryFee) + '</s><span class="free">FREE</span></span>'
          : '<span>' + TT.inr(b.delivery) + '</span>') + '</div>' +
      '<div class="bill-row"><span>Platform fee</span><span>' + TT.inr(b.platform) + '</span></div>' +
      '<div class="bill-row"><span>GST &amp; restaurant charges</span><span>' + TT.inr(b.gst) + '</span></div>' +
      (b.tip ? '<div class="bill-row"><span>Delivery tip</span><span>' + TT.inr(b.tip) + '</span></div>' : "") +
      '<div class="bill-row total"><span>To pay</span><span>' + TT.inr(b.total) + '</span></div>';
    TT.$("#coBill").innerHTML = html;

    var hint = TT.$("#coFreeHint");
    if (b.delivery) {
      hint.className = "free-hint warn";
      hint.innerHTML = '<i class="bi bi-truck" aria-hidden="true"></i> Add ' + TT.inr(D.freeDeliveryAbove - b.items) + ' more for <strong>FREE delivery</strong>.';
    } else {
      hint.className = "free-hint";
      hint.innerHTML = '<i class="bi bi-check-circle-fill" aria-hidden="true"></i> Yay! You’ve unlocked <strong>free delivery</strong>.';
    }

    var pm = paymentMethod();
    TT.$("#placeOrderLabel").textContent = (pm === "cod" ? "Place Order · " : "Pay ") + TT.inr(b.total);
  }

  function render() {
    if (placed) return;
    var c = TT.cart.get();
    var has = c.items.length > 0;
    app.hidden = !has;
    empty.hidden = has;
    if (!has) return;
    renderRestaurant(c);
    renderItems(c);
    renderBill();
    var city = TT.$("#coCity");
    if (city) city.value = c.restaurant.city;
  }

  /* ---------- Payment options ---------- */
  function syncPayment() {
    var pm = paymentMethod();
    var upiWrap = TT.$("#pay-extra-upi");
    var upi = TT.$("#coUpi");
    upiWrap.hidden = pm !== "upi";
    upi.disabled = pm !== "upi";
    if (pm !== "upi") upiWrap.classList.remove("invalid");
    TT.$("#pay-extra-card").hidden = pm !== "card";

    // No-contact delivery isn't possible with cash on delivery
    var nc = TT.$("#coNoContact");
    var wrap = TT.$("#noContactWrap");
    var isCod = pm === "cod";
    nc.disabled = isCod;
    if (isCod) nc.checked = false;
    wrap.classList.toggle("nocontact-disabled", isCod);
    TT.$("[data-nocontact-note]").hidden = !isCod;

    TT.$$("[data-progress=payment]").forEach(function (el) { el.classList.toggle("on", !!pm); });
    renderBill();
  }

  /* ---------- Phone normalisation (+91 98765 43210 → 9876543210) ---------- */
  function normalisePhone() {
    var el = TT.$("#coPhone");
    var digits = el.value.replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);      // +91XXXXXXXXXX
    else if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);   // 0XXXXXXXXXX
    if (digits.length === 10 && digits !== el.value) el.value = digits;
  }

  /* ---------- Submit ---------- */
  function orderId() {
    return "TT" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
  }

  function arrival(etaMin) {
    var d = new Date(Date.now() + (etaMin + 5) * 60000);
    return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  }

  function onSubmit(e) {
    e.preventDefault();
    var c = TT.cart.get();
    if (!c.items.length) { render(); return; }
    normalisePhone();
    if (!TT.validateForm(form)) {
      TT.toast("Please check the highlighted fields.", "error");
      return;
    }

    var b = bill();
    var pm = paymentMethod();
    var data = new FormData(form);
    var name = String(data.get("name") || "").trim();
    var addr = [data.get("address"), data.get("area"), c.restaurant.city + " " + data.get("pincode")]
      .map(function (s) { return String(s || "").trim(); }).filter(Boolean).join(", ");

    TT.$("[data-s-name]").textContent = name.split(" ")[0];
    TT.$("[data-s-rest]").textContent = c.restaurant.name;
    TT.$("[data-s-id]").textContent = "#" + orderId();
    TT.$("[data-s-eta]").textContent = arrival(c.restaurant.eta || 35);
    TT.$("[data-s-total]").textContent = TT.inr(b.total);
    TT.$("[data-s-pay]").textContent = pm === "cod"
      ? "Please keep " + TT.inr(b.total) + " ready to pay in cash on delivery."
      : pm === "upi" ? "Payment request sent to " + data.get("upi") + "."
      : "Card payment confirmed via our secure payment partner.";
    TT.$("[data-s-address]").textContent = "Delivering to " + (data.get("addrType") || "Home") + ": " + addr +
      (TT.$("#coNoContact").checked ? " · No-contact delivery" : "");

    placed = true;
    TT.cart.clear();
    app.hidden = true;
    empty.hidden = true;
    success.hidden = false;
    TT.$$("[data-progress]").forEach(function (el) {
      el.classList.add("on");
      var i = el.querySelector("i");
      if (i) i.className = "bi bi-check-circle-fill";
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    TT.$("#successCard").focus({ preventScroll: true });
  }

  /* ---------- Wire up ---------- */
  TT.$("#coItems").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var id = b.getAttribute("data-inc") || b.getAttribute("data-dec");
    if (!id) return;
    var delta = b.hasAttribute("data-inc") ? 1 : -1;
    var attr = delta > 0 ? "data-inc" : "data-dec";
    TT.cart.change(id, delta);
    var again = TT.$("[" + attr + '="' + id + '"]');   // keep keyboard focus on the stepper
    if (again) again.focus();
  });

  TT.$$('input[name="tip"]').forEach(function (r) { r.addEventListener("change", renderBill); });
  TT.$$('input[name="payment"]').forEach(function (r) { r.addEventListener("change", syncPayment); });
  TT.$("#coPhone").addEventListener("blur", normalisePhone);
  form.addEventListener("submit", onSubmit);
  document.addEventListener("cart:change", render);

  render();
  syncPayment();
})();
