/* =========================================================================
   TasteTango — shared site behaviour
   Header/nav, cart store, toasts, accordion, hero video, forms, animations.
   ========================================================================= */
(function () {
  "use strict";

  var TT = (window.TT = window.TT || {});
  var D = window.TT_DATA;

  /* ---------- Helpers ---------- */
  TT.$ = function (sel, root) { return (root || document).querySelector(sel); };
  TT.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  TT.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* Encode file names with spaces / brackets so they work as URLs everywhere. */
  TT.src = function (file) { return encodeURI(file).replace(/\(/g, "%28").replace(/\)/g, "%29"); };

  TT.inr = function (n) {
    var v = Number(n) || 0;
    var hasPaise = Math.round(v * 100) % 100 !== 0;
    return "₹" + v.toLocaleString("en-IN", {
      minimumFractionDigits: hasPaise ? 2 : 0,
      maximumFractionDigits: 2
    });
  };

  TT.param = function (name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  };

  var store = {
    get: function (k, fb) {
      try { var v = window.localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
    },
    set: function (k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage disabled */ } },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  TT.store = store;

  /* A <select> that navigates as soon as a value is picked with mouse/touch.
     Keyboard users browse options with arrow keys, so for them Enter navigates. */
  TT.bindNavSelect = function (sel, urlFor) {
    if (!sel) return;
    var viaKeyboard = false;
    function go() { if (sel.value) window.location.href = urlFor(sel.value); }
    sel.addEventListener("pointerdown", function () { viaKeyboard = false; });
    sel.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); go(); return; }
      viaKeyboard = true;
    });
    sel.addEventListener("change", function () { if (!viaKeyboard) go(); });
  };

  /* ---------- Toasts ---------- */
  TT.toast = function (msg, type) {
    var wrap = TT.$(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      wrap.setAttribute("role", "status");
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    var t = document.createElement("div");
    t.className = "toast" + (type === "error" ? " error" : "");
    t.innerHTML = '<i class="bi ' + (type === "error" ? "bi-exclamation-circle-fill" : "bi-check-circle-fill") + '" aria-hidden="true"></i><span></span>';
    t.querySelector("span").textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () {
      t.classList.add("hide");
      setTimeout(function () { t.remove(); }, 320);
    }, 2600);
  };

  /* ---------- Cart store ---------- */
  var CART_KEY = "tt_cart_v1";
  function emptyCart() { return { restaurant: null, items: [] }; }

  TT.cart = {
    get: function () {
      var c = store.get(CART_KEY, null);
      return c && Array.isArray(c.items) && c.restaurant ? c : emptyCart();
    },
    save: function (c) {
      if (!c.items.length) store.del(CART_KEY); else store.set(CART_KEY, c);
      TT.cart.emit();
    },
    count: function () {
      return TT.cart.get().items.reduce(function (n, i) { return n + i.qty; }, 0);
    },
    subtotal: function () {
      return TT.cart.get().items.reduce(function (n, i) { return n + i.qty * i.price; }, 0);
    },
    qtyOf: function (id) {
      var it = TT.cart.get().items.filter(function (i) { return i.id === id; })[0];
      return it ? it.qty : 0;
    },
    /* true when adding from this restaurant would NOT replace an existing cart */
    sameRestaurant: function (restaurantId) {
      var c = TT.cart.get();
      return !c.restaurant || !c.items.length || c.restaurant.id === restaurantId;
    },
    add: function (restaurant, city, item) {
      var c = TT.cart.get();
      if (c.restaurant && c.restaurant.id !== restaurant.id) c = emptyCart();
      c.restaurant = {
        id: restaurant.id, name: restaurant.name, outlet: restaurant.outlet, img: restaurant.img,
        eta: restaurant.eta, city: city.name, citySlug: city.slug
      };
      var found = c.items.filter(function (i) { return i.id === item.id; })[0];
      if (found) found.qty += 1;
      else c.items.push({ id: item.id, name: item.name, price: item.price, veg: item.veg, qty: 1 });
      TT.cart.save(c);
    },
    change: function (id, delta) {
      var c = TT.cart.get();
      c.items = c.items
        .map(function (i) { if (i.id === id) i.qty += delta; return i; })
        .filter(function (i) { return i.qty > 0; });
      if (!c.items.length) c = emptyCart();
      TT.cart.save(c);
    },
    clear: function () { store.del(CART_KEY); TT.cart.emit(); },
    emit: function () {
      updateCartBadges(true);
      document.dispatchEvent(new CustomEvent("cart:change"));
    }
  };

  function updateCartBadges(bump) {
    var n = TT.cart.count();
    TT.$$("[data-cart-count]").forEach(function (el) {
      el.textContent = n > 99 ? "99+" : String(n);
      el.hidden = n === 0;
      if (bump && n) {
        el.classList.remove("bump");
        void el.offsetWidth;
        el.classList.add("bump");
      }
    });
    TT.$$("[data-cart-link]").forEach(function (el) {
      el.setAttribute("aria-label", n ? "Cart, " + n + " item" + (n > 1 ? "s" : "") : "Cart is empty");
    });
  }

  /* keep tabs in sync */
  window.addEventListener("storage", function (e) {
    if (e.key === CART_KEY) {
      updateCartBadges(false);
      document.dispatchEvent(new CustomEvent("cart:change"));
    }
  });

  /* ---------- Header & navigation ---------- */
  function initHeader() {
    var header = TT.$(".site-header");
    var toTop = TT.$(".to-top");
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (toTop) toTop.classList.toggle("show", y > 700);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

    var toggle = TT.$(".nav-toggle");
    var nav = TT.$("#mainNav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    toggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("nav-open"));
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) setOpen(false); });
  }

  /* ---------- Accordion (event delegation, works for JS-rendered items) ---------- */
  function setAccOpen(item, open) {
    item.classList.toggle("is-open", open);
    var trigger = TT.$(".acc-trigger", item);
    var panel = TT.$(".acc-panel", item);
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
    if (panel) {
      panel.setAttribute("aria-hidden", String(!open));
      if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", "");
    }
  }
  TT.setAccOpen = setAccOpen;

  function initAccordion() {
    document.addEventListener("click", function (e) {
      var head = e.target.closest(".acc-head");
      if (!head || e.target.closest("a")) return;
      var item = head.closest(".acc-item");
      var group = item.closest("[data-accordion]");
      var willOpen = !item.classList.contains("is-open");
      if (group && !group.hasAttribute("data-multi")) {
        TT.$$(".acc-item.is-open", group).forEach(function (other) {
          if (other !== item) setAccOpen(other, false);
        });
      }
      setAccOpen(item, willOpen);
    });
    TT.$$(".acc-item").forEach(function (item) { setAccOpen(item, item.classList.contains("is-open")); });
  }

  /* ---------- Hero video ---------- */
  function initHeroVideo() {
    var v = TT.$("[data-hero-video]");
    if (!v) return;
    var btnPlay = TT.$("[data-video-toggle]");
    var btnMute = TT.$("[data-video-mute]");
    var userPaused = false;

    v.muted = true;            // required by browsers for autoplay
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");

    function sync() {
      if (btnPlay) {
        btnPlay.innerHTML = '<i class="bi ' + (v.paused ? "bi-play-fill" : "bi-pause-fill") + '" aria-hidden="true"></i>';
        btnPlay.setAttribute("aria-label", v.paused ? "Play background video" : "Pause background video");
      }
      if (btnMute) {
        btnMute.innerHTML = '<i class="bi ' + (v.muted ? "bi-volume-mute-fill" : "bi-volume-up-fill") + '" aria-hidden="true"></i>';
        btnMute.setAttribute("aria-label", v.muted ? "Unmute video" : "Mute video");
      }
    }

    function tryPlay() {
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () { sync(); });
    }

    v.addEventListener("play", sync);
    v.addEventListener("pause", sync);
    v.addEventListener("volumechange", sync);
    v.addEventListener("error", function () {
      // Fall back to the poster image if the file is missing/unsupported
      var hero = v.closest(".hero");
      if (hero && v.getAttribute("poster")) {
        hero.style.background = "#0b0b0c url('" + v.getAttribute("poster") + "') center/cover no-repeat";
      }
      v.style.display = "none";
      if (btnPlay) btnPlay.hidden = true;
      if (btnMute) btnMute.hidden = true;
    });

    if (btnPlay) btnPlay.addEventListener("click", function () {
      if (v.paused) { userPaused = false; tryPlay(); } else { userPaused = true; v.pause(); }
    });
    if (btnMute) btnMute.addEventListener("click", function () {
      v.muted = !v.muted;
      if (!v.muted && v.paused) tryPlay();
    });

    // Save CPU/battery: pause while the hero is off-screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!userPaused) tryPlay(); }
          else if (!v.paused) v.pause();
        });
      }, { threshold: 0.15 }).observe(v);
    }

    if (v.readyState >= 2) tryPlay();
    else v.addEventListener("canplay", tryPlay, { once: true });
    tryPlay();
    sync();
  }

  /* ---------- Stats (filled from data so numbers are always accurate) ---------- */
  function initStats() {
    if (D) {
      TT.$$("[data-city-count]").forEach(function (el) {
        var c = D.findCity(el.getAttribute("data-city-count"));
        if (c) el.textContent = c.restaurants.length + " restaurants";
      });
    }
    var els = TT.$$("[data-stat]");
    if (!els.length || !D) return;
    var s = D.stats();
    els.forEach(function (el) {
      var key = el.getAttribute("data-stat");
      if (s[key] == null) return;
      var target = s[key];
      el.setAttribute("data-target", target);
      el.textContent = target;
    });

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target;
        var raw = el.getAttribute("data-target");
        var target = parseFloat(raw);
        if (isNaN(target)) return;
        var decimals = raw.indexOf(".") !== -1 ? raw.split(".")[1].length : 0;
        var start = performance.now(), dur = 1400;
        (function frame(now) {
          var p = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(decimals);
          if (p < 1) requestAnimationFrame(frame); else el.textContent = raw;
        })(start);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = TT.$$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }
  TT.observeReveal = function (root) {
    var els = TT.$$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  };

  /* ---------- Horizontal strips ---------- */
  function initStrips() {
    TT.$$("[data-strip-prev], [data-strip-next]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var strip = TT.$(btn.getAttribute("data-target"));
        if (!strip) return;
        var dir = btn.hasAttribute("data-strip-next") ? 1 : -1;
        strip.scrollBy({ left: dir * Math.max(240, strip.clientWidth * 0.8), behavior: "smooth" });
      });
    });
  }

  /* ---------- Form validation ---------- */
  function fieldOf(input) { return input.closest(".field") || input.parentElement; }

  TT.validateInput = function (input) {
    var ok = input.checkValidity();
    var f = fieldOf(input);
    if (f) f.classList.toggle("invalid", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  };

  TT.validateForm = function (form) {
    var firstBad = null;
    TT.$$("input, select, textarea", form).forEach(function (input) {
      if (input.disabled || input.type === "hidden" || input.closest("[hidden]")) return;
      if (!input.willValidate) return;
      if (!TT.validateInput(input) && !firstBad) firstBad = input;
    });
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return !firstBad;
  };

  function initLiveValidation() {
    document.addEventListener("input", function (e) {
      var f = e.target.closest && e.target.closest(".field.invalid");
      if (f) TT.validateInput(e.target);
    });
    document.addEventListener("change", function (e) {
      var f = e.target.closest && e.target.closest(".field.invalid");
      if (f) TT.validateInput(e.target);
    });
  }

  /* ---------- Newsletter ---------- */
  function initNewsletter() {
    TT.$$("[data-newsletter]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = TT.$("input[type=email]", form);
        if (!input.value.trim() || !input.checkValidity()) {
          TT.toast("Please enter a valid email address.", "error");
          input.focus();
          return;
        }
        form.reset();
        TT.toast("Thanks for subscribing! Watch your inbox for offers.");
      });
    });
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    var form = TT.$("[data-contact-form]");
    if (!form) return;

    var topic = TT.param("topic");
    var sel = TT.$("select[name=topic]", form);
    if (topic && sel) {
      TT.$$("option", sel).forEach(function (o) { if (o.value === topic) sel.value = topic; });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!TT.validateForm(form)) return;
      var name = (TT.$("[name=name]", form).value || "").trim().split(" ")[0];
      var ok = TT.$("[data-contact-success]");
      if (ok) {
        TT.$("[data-success-name]", ok).textContent = name || "there";
        form.hidden = true;
        ok.hidden = false;
        ok.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
    var again = TT.$("[data-contact-reset]");
    if (again) again.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      TT.$("[data-contact-success]").hidden = true;
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    TT.$$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initHeader();
    initAccordion();
    initHeroVideo();
    initStats();
    initReveal();
    initStrips();
    initLiveValidation();
    initNewsletter();
    initContactForm();
    initYear();
    updateCartBadges(false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
