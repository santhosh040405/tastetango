/* =========================================================================
   TasteTango — City restaurants page (restaurants.html?city=<slug>)
   Search/sort, restaurant grid, menu drawer, cart bar.
   ========================================================================= */
(function () {
  "use strict";

  var D = window.TT_DATA, TT = window.TT;
  if (!D || !TT) return;

  var esc = TT.esc;
  var cityParam = TT.param("city");
  var city = D.findCity(cityParam);

  var state = {
    q: (TT.param("q") || "").trim(),
    sort: "recommended",
    vegOnly: false,
    current: null,      // restaurant shown in the drawer
    lastFocus: null,    // element to return focus to when the drawer closes
    focusAfter: null,   // control to focus after the menu re-renders
    firstRender: true
  };

  /* ---------- Cart bar (works on every state of the page) ---------- */
  var bar = TT.$("#cartBar");
  function updateCartBar() {
    if (!bar) return;
    var c = TT.cart.get();
    var n = TT.cart.count();
    var show = n > 0;
    bar.classList.toggle("show", show);
    bar.setAttribute("aria-hidden", String(!show));
    if (show) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
    document.body.classList.toggle("has-cartbar", show);
    if (!show) return;
    TT.$("#cartBarTotal").textContent = n + " item" + (n > 1 ? "s" : "") + " · " + TT.inr(TT.cart.subtotal());
    var from = c.restaurant ? "From " + c.restaurant.name + (c.restaurant.citySlug !== (city && city.slug) ? ", " + c.restaurant.city : "") : "";
    TT.$("#cartBarFrom").textContent = from;
  }

  /* ---------- No city / unknown city → picker ---------- */
  function showPicker() {
    ["#cityHero", "#toolbar", "#results"].forEach(function (s) { var el = TT.$(s); if (el) el.hidden = true; });
    var picker = TT.$("#cityPicker");
    picker.hidden = false;
    document.title = "Choose your city | TasteTango";
    if (cityParam) {
      TT.$("#pickerTitle").textContent = "We couldn't find “" + cityParam + "”";
    }
    TT.$("#pickerGrid").innerHTML = D.cities.map(function (c, i) {
      return '<a class="city-card reveal' + (i % 4 ? " d" + (i % 4) : "") + '" href="restaurants.html?city=' + esc(c.slug) + '">' +
        '<img src="' + TT.src(c.cover) + '" alt="" loading="lazy">' +
        '<div class="city-body"><h3>' + esc(c.name) + '</h3><div class="city-meta"><span>' + c.restaurants.length +
        ' restaurants</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i></div></div></a>';
    }).join("");
  }

  /* ---------- Hero ---------- */
  function setupHero() {
    var n = city.restaurants.length;
    var eta = Math.round(city.restaurants.reduce(function (a, r) { return a + r.eta; }, 0) / n);
    var rating = (city.restaurants.reduce(function (a, r) { return a + r.rating; }, 0) / n).toFixed(1);

    document.title = "Restaurants in " + city.name + " — Order Online | TasteTango";
    TT.$("#cityHeroBg").style.backgroundImage = "url('" + TT.src(city.cover) + "')";
    TT.$$("[data-city-name]").forEach(function (el) { el.textContent = city.name; });
    TT.$$("[data-city-state]").forEach(function (el) { el.textContent = city.name + ", " + city.state; });
    TT.$("#cityTitle").textContent = "Restaurants in " + city.name;
    TT.$("#cityDesc").textContent = city.desc;
    TT.$("#cityPills").innerHTML =
      '<span class="pill"><i class="bi bi-shop" aria-hidden="true"></i>' + n + ' restaurants</span>' +
      '<span class="pill"><i class="bi bi-clock" aria-hidden="true"></i>~' + eta + ' min delivery</span>' +
      '<span class="pill"><i class="bi bi-star-fill" aria-hidden="true"></i>' + rating + ' avg rating</span>' +
      '<span class="pill"><i class="bi bi-truck" aria-hidden="true"></i>Free delivery above ₹' + D.freeDeliveryAbove + '</span>';
  }

  /* ---------- Toolbar ---------- */
  function setupToolbar() {
    var input = TT.$("#searchInput");
    var sort = TT.$("#sortSelect");
    var sw = TT.$("#citySwitch");

    input.value = state.q;
    var t;
    input.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () { state.q = input.value.trim(); syncUrl(); renderGrid(); }, 140);
    });
    sort.addEventListener("change", function () { state.sort = sort.value; renderGrid(); });

    sw.innerHTML = D.cities.map(function (c) {
      return '<option value="' + esc(c.slug) + '"' + (c.slug === city.slug ? " selected" : "") + '>' +
        esc(c.name) + '</option>';
    }).join("");
    TT.bindNavSelect(sw, function (slug) { return "restaurants.html?city=" + encodeURIComponent(slug); });

    function clear() { input.value = ""; state.q = ""; syncUrl(); renderGrid(); input.focus(); }
    TT.$("#clearSearch").addEventListener("click", clear);
    TT.$$("[data-clear-search]").forEach(function (b) { b.addEventListener("click", clear); });
  }

  function syncUrl() {
    if (!window.history || !history.replaceState) return;
    var url = new URL(window.location.href);
    url.searchParams.set("city", city.slug);
    if (state.q) url.searchParams.set("q", state.q); else url.searchParams.delete("q");
    history.replaceState(null, "", url.pathname + url.search);
  }

  /* ---------- Search & sort ---------- */
  var index = {};
  function buildIndex() {
    city.restaurants.forEach(function (r) {
      index[r.id] = [r.name, r.outlet, r.cuisine, r.area, r.desc, D.menuLabels[r.menu] || ""]
        .concat(D.menuFor(r).map(function (i) { return i.name; }))
        .join(" ").toLowerCase();
    });
  }

  function matches(r, q) {
    if (!q) return true;
    var hay = index[r.id];
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) {
      if (hay.indexOf(w) !== -1) return true;
      return w.length > 3 && w.charAt(w.length - 1) === "s" && hay.indexOf(w.slice(0, -1)) !== -1;
    });
  }

  var costCache = {};
  function cost(r) { return costCache[r.id] || (costCache[r.id] = D.costForTwo(r)); }

  function sorted(list) {
    var l = list.slice();
    var by = {
      recommended: function (a, b) {
        var t = (b.tier === "signature") - (a.tier === "signature");
        return t || b.rating - a.rating || a.eta - b.eta;
      },
      rating: function (a, b) { return b.rating - a.rating || a.eta - b.eta; },
      eta: function (a, b) { return a.eta - b.eta || b.rating - a.rating; },
      cost: function (a, b) { return cost(a) - cost(b); },
      "cost-desc": function (a, b) { return cost(b) - cost(a); }
    }[state.sort];
    return by ? l.sort(by) : l;
  }

  /* ---------- Grid ---------- */
  function cardHtml(r, i) {
    var where = r.outlet === r.area ? r.outlet : r.outlet + " · " + r.area;
    var reveal = state.firstRender ? " reveal" + (i % 3 ? " d" + (i % 3) : "") : "";
    return '' +
      '<article class="rest-card' + reveal + '" data-rid="' + esc(r.id) + '">' +
        '<div class="rest-media">' +
          '<img src="' + TT.src(r.img) + '" alt="' + esc(r.name) + '" loading="lazy">' +
          (r.tier === "signature" ? '<span class="badge-tier"><i class="bi bi-gem" aria-hidden="true"></i> Signature</span>' : "") +
          '<span class="badge-rating" aria-label="Rated ' + r.rating + ' out of 5"><i class="bi bi-star-fill" aria-hidden="true"></i> ' + r.rating.toFixed(1) + '</span>' +
        '</div>' +
        '<div class="rest-body">' +
          '<h3>' + esc(r.name) + '</h3>' +
          '<p class="rest-outlet">' + esc(where) + '</p>' +
          '<p class="rest-cuisine">' + esc(r.cuisine) + '</p>' +
          '<p class="rest-desc">' + esc(r.desc) + '</p>' +
        '</div>' +
        '<div class="rest-foot">' +
          '<div class="rest-facts">' +
            '<span><i class="bi bi-clock" aria-hidden="true"></i>' + r.eta + ' min</span>' +
            '<span><i class="bi bi-wallet2" aria-hidden="true"></i>' + TT.inr(cost(r)) + ' for two</span>' +
          '</div>' +
          '<button class="btn btn-primary btn-sm" type="button" data-open-menu="' + esc(r.id) + '" aria-label="View menu of ' + esc(r.name) + '">View Menu</button>' +
        '</div>' +
      '</article>';
  }

  function renderGrid() {
    var grid = TT.$("#restGrid");
    var list = sorted(city.restaurants.filter(function (r) { return matches(r, state.q); }));
    var n = list.length;

    TT.$("#resultsTitle").textContent = state.q
      ? n + " result" + (n === 1 ? "" : "s") + " for “" + state.q + "” in " + city.name
      : n + " restaurants in " + city.name;
    TT.$("#clearSearch").hidden = !state.q;
    TT.$("#restEmpty").hidden = n > 0;
    if (!n) TT.$("#emptyTitle").textContent = "No matches for “" + state.q + "” in " + city.name;

    grid.innerHTML = list.map(cardHtml).join("");
    if (!state.firstRender && TT.observeReveal) TT.observeReveal(grid);
    state.firstRender = false;
  }

  function setupGrid() {
    TT.$("#restGrid").addEventListener("click", function (e) {
      var card = e.target.closest("[data-rid]");
      if (card) openDrawer(card.getAttribute("data-rid"), e.target.closest("button") || card.querySelector("[data-open-menu]"));
    });
  }

  /* ---------- Drawer ---------- */
  var drawer = TT.$("#menuDrawer");
  var overlay = TT.$("#drawerOverlay");

  function findInCity(id) {
    return city.restaurants.filter(function (r) { return r.id === id; })[0] || null;
  }

  function openDrawer(id, opener) {
    var r = findInCity(id);
    if (!r) return;
    state.current = r;
    state.lastFocus = opener || document.activeElement;

    var img = TT.$("#drawerImg");
    img.src = TT.src(r.img);
    img.alt = r.name;
    TT.$("#drawerTitle").textContent = r.name;
    TT.$("#drawerSub").textContent = (r.outlet === r.area ? r.outlet : r.outlet + " · " + r.area) + ", " + city.name;
    TT.$("#drawerFacts").innerHTML =
      '<span><i class="bi bi-star-fill" aria-hidden="true"></i>' + r.rating.toFixed(1) + '</span>' +
      '<span><i class="bi bi-clock" aria-hidden="true"></i>' + r.eta + ' min</span>' +
      '<span><i class="bi bi-wallet2" aria-hidden="true"></i>' + TT.inr(cost(r)) + ' for two</span>' +
      '<span><i class="bi bi-tag" aria-hidden="true"></i>' + esc(r.cuisine) + '</span>';

    renderMenu();
    TT.$("#drawerMenu").scrollTop = 0;

    overlay.classList.add("show");
    drawer.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
    drawer.removeAttribute("inert");
    document.body.style.overflow = "hidden";
    setTimeout(function () { TT.$("[data-drawer-close]").focus(); }, 60);
  }

  function closeDrawer() {
    if (!drawer.classList.contains("show")) return;
    overlay.classList.remove("show");
    drawer.classList.remove("show");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");
    document.body.style.overflow = "";
    state.current = null;
    if (state.lastFocus && document.contains(state.lastFocus)) state.lastFocus.focus();
  }

  function controlHtml(item) {
    var q = TT.cart.qtyOf(item.id);
    if (!q) {
      return '<button class="btn-add" type="button" data-add="' + esc(item.id) + '" aria-label="Add ' + esc(item.name) + ' to cart">ADD</button>';
    }
    return '<div class="qty" role="group" aria-label="Quantity of ' + esc(item.name) + '">' +
      '<button type="button" data-dec="' + esc(item.id) + '" aria-label="Remove one ' + esc(item.name) + '">−</button>' +
      '<output aria-live="polite">' + q + '</output>' +
      '<button type="button" data-inc="' + esc(item.id) + '" aria-label="Add one more ' + esc(item.name) + '">+</button>' +
    '</div>';
  }

  function renderMenu() {
    var r = state.current;
    if (!r) return;
    var items = D.menuFor(r).filter(function (i) { return !state.vegOnly || i.veg; });
    var menu = TT.$("#drawerMenu");
    menu.innerHTML = items.length ? items.map(function (i) {
      return '<div class="menu-item">' +
        '<div class="menu-info">' +
          '<span class="vmark' + (i.veg ? "" : " nv") + '" role="img" aria-label="' + (i.veg ? "Vegetarian" : "Non-vegetarian") + '"></span>' +
          '<h4>' + esc(i.name) + '</h4>' +
          '<p>' + esc(i.desc) + '</p>' +
          '<span class="menu-price">' + TT.inr(i.price) + '</span>' +
        '</div>' + controlHtml(i) +
      '</div>';
    }).join("") : '<div class="empty mt-2"><i class="bi bi-flower1" aria-hidden="true"></i><h3>No vegetarian dishes here</h3><p class="muted mb-0">Turn off “Veg only” to see the full menu.</p></div>';

    // drawer footer
    var c = TT.cart.get();
    var foot = TT.$("#drawerFoot");
    if (c.restaurant && c.restaurant.id === r.id && c.items.length) {
      var n = TT.cart.count();
      foot.innerHTML = '<a href="checkout.html" class="btn btn-primary btn-lg btn-block" style="justify-content:space-between">' +
        '<span>' + n + ' item' + (n > 1 ? "s" : "") + ' · ' + TT.inr(TT.cart.subtotal()) + '</span>' +
        '<span>Checkout <i class="bi bi-arrow-right" aria-hidden="true"></i></span></a>';
    } else if (c.restaurant && c.items.length) {
      foot.innerHTML = '<p class="muted mb-0" style="font-size:14px"><i class="bi bi-info-circle" aria-hidden="true"></i> Your cart has dishes from <strong>' +
        esc(c.restaurant.name) + '</strong>. Adding from here will start a new order.</p>';
    } else {
      foot.innerHTML = '<p class="muted mb-0" style="font-size:14px"><i class="bi bi-truck" aria-hidden="true"></i> Add dishes to start your order — free delivery above ₹' + D.freeDeliveryAbove + '.</p>';
    }

    if (state.focusAfter) {
      var f = state.focusAfter;
      state.focusAfter = null;
      var el = TT.$("[data-" + f.type + '="' + f.id + '"]', menu) ||
               TT.$('[data-add="' + f.id + '"]', menu) ||
               TT.$('[data-inc="' + f.id + '"]', menu);
      if (el) el.focus();
    }
  }

  function itemById(id) {
    return D.menuFor(state.current).filter(function (i) { return i.id === id; })[0];
  }

  function doAdd(item) {
    var first = TT.cart.qtyOf(item.id) === 0;
    state.focusAfter = { type: "inc", id: item.id };
    TT.cart.add(state.current, city, item);
    if (first) TT.toast(item.name + " added to your cart");
  }

  function setupDrawer() {
    overlay.addEventListener("click", closeDrawer);
    TT.$("[data-drawer-close]").addEventListener("click", closeDrawer);

    var veg = TT.$("#vegOnly");
    veg.addEventListener("change", function () { state.vegOnly = veg.checked; renderMenu(); });

    TT.$("#drawerMenu").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || !state.current) return;
      var id;
      if ((id = b.getAttribute("data-add"))) {
        var item = itemById(id);
        if (!item) return;
        if (!TT.cart.sameRestaurant(state.current.id)) {
          askReplace(function () { TT.cart.clear(); doAdd(item); }, b);
        } else {
          doAdd(item);
        }
      } else if ((id = b.getAttribute("data-inc"))) {
        state.focusAfter = { type: "inc", id: id };
        TT.cart.change(id, 1);
      } else if ((id = b.getAttribute("data-dec"))) {
        state.focusAfter = { type: TT.cart.qtyOf(id) > 1 ? "dec" : "add", id: id };
        TT.cart.change(id, -1);
      }
    });

    // keep focus inside the open drawer
    drawer.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = TT.$$('a[href], button:not([disabled]), input:not([disabled])', drawer).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Replace-cart modal ---------- */
  var modal = TT.$("#replaceModal");
  var modalOverlay = TT.$("#modalOverlay");
  var pendingConfirm = null, modalReturn = null;

  function askReplace(onConfirm, returnFocus) {
    var c = TT.cart.get();
    pendingConfirm = onConfirm;
    modalReturn = returnFocus;
    TT.$("#replaceText").innerHTML = "Your cart has dishes from <strong>" + esc(c.restaurant.name) +
      "</strong>. Adding this dish will clear your current cart and start a new order from <strong>" +
      esc(state.current.name) + "</strong>.";
    modalOverlay.classList.add("show");
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    modal.removeAttribute("inert");
    setTimeout(function () { TT.$("[data-modal-confirm]").focus(); }, 30);
  }

  function closeModal(confirmed) {
    if (!modal.classList.contains("show")) return;
    modalOverlay.classList.remove("show");
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("inert", "");
    var cb = pendingConfirm;
    pendingConfirm = null;
    if (confirmed && cb) cb();
    else if (modalReturn && document.contains(modalReturn)) modalReturn.focus();
  }

  function setupModal() {
    TT.$("[data-modal-cancel]").addEventListener("click", function () { closeModal(false); });
    TT.$("[data-modal-confirm]").addEventListener("click", function () { closeModal(true); });
    modalOverlay.addEventListener("click", function () { closeModal(false); });
    modal.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var b = TT.$$("button", modal);
      if (e.shiftKey && document.activeElement === b[0]) { e.preventDefault(); b[b.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === b[b.length - 1]) { e.preventDefault(); b[0].focus(); }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (modal && modal.classList.contains("show")) closeModal(false);
    else closeDrawer();
  });

  /* ---------- Boot ---------- */
  document.addEventListener("cart:change", function () {
    updateCartBar();
    if (state.current) renderMenu();
  });
  updateCartBar();

  if (!city) { showPicker(); return; }

  setupHero();
  buildIndex();
  setupToolbar();
  setupGrid();
  setupDrawer();
  setupModal();
  renderGrid();

  // Deep link: restaurants.html?city=agra&open=agr-esphahan opens that menu
  var openId = TT.param("open");
  if (openId && findInCity(openId)) openDrawer(openId);
})();
