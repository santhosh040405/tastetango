/* =========================================================================
   TasteTango — Order hub (have.html)
   Meal tabs, one-step city picker, dish "cravings" and the city accordion.
   ========================================================================= */
(function () {
  "use strict";

  var D = window.TT_DATA, TT = window.TT;
  if (!D || !TT) return;

  var MEALS = {
    breakfast: "Breakfast deals picked for you",
    lunch: "Lunch deals picked for you",
    dinner: "Dinner deals picked for you",
    specials: "Chef's specials picked for you"
  };

  var craving = null;       // search term passed on to the restaurants page
  var cravingLabel = null;  // what the user tapped (e.g. "Momos")

  function cityUrl(slug) {
    return "restaurants.html?city=" + encodeURIComponent(slug) +
      (craving ? "&q=" + encodeURIComponent(craving) : "");
  }

  function cityStats(c) {
    var n = c.restaurants.length;
    var eta = Math.round(c.restaurants.reduce(function (a, r) { return a + r.eta; }, 0) / n);
    var rating = (c.restaurants.reduce(function (a, r) { return a + r.rating; }, 0) / n).toFixed(1);
    return { n: n, eta: eta, rating: rating };
  }

  /* ---------- Meal tabs ---------- */
  function defaultMeal() {
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return "breakfast";
    if (h >= 11 && h < 16) return "lunch";
    if (h >= 16 && h < 23) return "dinner";
    return "specials";
  }

  function selectMeal(key, updateUrl) {
    if (!MEALS[key]) key = defaultMeal();
    TT.$$("[data-meal]").forEach(function (t) {
      var on = t.getAttribute("data-meal") === key;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    TT.$$("[data-offer]").forEach(function (o) {
      o.classList.toggle("is-active", o.getAttribute("data-offer") === key);
    });
    var h = TT.$("[data-meal-heading]");
    if (h) h.textContent = MEALS[key];
    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set("meal", key);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }

  function initMeals() {
    var tabs = TT.$$("[data-meal]");
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectMeal(t.getAttribute("data-meal"), true); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        next.click();
      });
    });
    selectMeal(TT.param("meal"), false);
  }

  /* ---------- One-step city picker ---------- */
  function initQuickCity() {
    var form = TT.$("#quickCity");
    var sel = TT.$("#quickCitySelect");
    if (!form || !sel) return;
    D.cities.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.slug;
      o.textContent = c.name + " — " + c.restaurants.length + " restaurants";
      sel.appendChild(o);
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!sel.value) {
        TT.toast("Please select your city first.", "error");
        sel.focus();
        return;
      }
      window.location.href = cityUrl(sel.value);
    });
    // Selecting a city is enough — go straight there.
    TT.bindNavSelect(sel, cityUrl);
  }

  /* ---------- Cravings (dish strip) ---------- */
  function refreshCityLinks() {
    TT.$$("[data-city-link]").forEach(function (a) { a.href = cityUrl(a.getAttribute("data-city-link")); });
    var bar = TT.$("[data-craving-bar]");
    if (bar) {
      bar.hidden = !craving;
      var lbl = TT.$("[data-craving-label]", bar);
      if (lbl) lbl.textContent = cravingLabel || "";
    }
    var note = TT.$("[data-quick-note]");
    if (note) note.textContent = craving
      ? "Looking for " + cravingLabel + " — pick a city to see where to get it."
      : "Free delivery on orders above ₹" + D.freeDeliveryAbove + ".";
  }

  function initCravings() {
    var dishes = TT.$$("[data-craving]");
    dishes.forEach(function (d) {
      d.setAttribute("aria-pressed", "false");
      d.addEventListener("click", function () {
        var same = craving === d.getAttribute("data-craving");
        dishes.forEach(function (x) { x.classList.remove("is-active"); x.setAttribute("aria-pressed", "false"); });
        if (same) {
          craving = cravingLabel = null;
        } else {
          craving = d.getAttribute("data-craving");
          cravingLabel = d.getAttribute("data-label") || d.textContent.trim();
          d.classList.add("is-active");
          d.setAttribute("aria-pressed", "true");
          var cities = TT.$("#cities");
          if (cities) cities.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        refreshCityLinks();
      });
    });
    var clear = TT.$("[data-craving-clear]");
    if (clear) clear.addEventListener("click", function () {
      craving = cravingLabel = null;
      dishes.forEach(function (x) { x.classList.remove("is-active"); x.setAttribute("aria-pressed", "false"); });
      refreshCityLinks();
    });
  }

  /* ---------- City accordion ---------- */
  function renderCities() {
    var root = TT.$("#cityAccordion");
    if (!root) return;
    var esc = TT.esc;
    root.innerHTML = D.cities.map(function (c, i) {
      var s = cityStats(c);
      var id = "acc-" + c.slug;
      var open = i === 0;
      return '' +
        '<div class="acc-item reveal' + (open ? " is-open" : "") + '" id="city-' + esc(c.slug) + '">' +
          '<div class="acc-head">' +
            '<button class="acc-trigger" type="button" id="' + id + '-btn" aria-controls="' + id + '" aria-expanded="' + open + '">' +
              '<span class="acc-thumb"><img src="' + TT.src(c.cover) + '" alt="" loading="lazy"></span>' +
              '<span>' +
                '<span class="acc-title">' + esc(c.name) + ' Restaurants</span>' +
                '<span class="acc-sub">' +
                  '<span><i class="bi bi-shop" aria-hidden="true"></i>' + s.n + ' restaurants</span>' +
                  '<span><i class="bi bi-clock" aria-hidden="true"></i>~' + s.eta + ' min</span>' +
                  '<span><i class="bi bi-star-fill" aria-hidden="true"></i>' + s.rating + ' avg rating</span>' +
                '</span>' +
              '</span>' +
            '</button>' +
            '<a class="btn btn-primary btn-sm acc-quick" data-city-link="' + esc(c.slug) + '" href="' + cityUrl(c.slug) + '">Order <i class="bi bi-arrow-right" aria-hidden="true"></i></a>' +
            '<span class="acc-chevron" aria-hidden="true"><i class="bi bi-chevron-down"></i></span>' +
          '</div>' +
          '<div class="acc-panel" id="' + id + '" role="region" aria-labelledby="' + id + '-btn">' +
            '<div class="acc-panel-inner">' +
              '<div class="acc-body">' +
                '<div>' +
                  '<p>' + esc(c.desc) + '</p>' +
                  '<div class="acc-tags">' +
                    '<span class="tag"><i class="bi bi-fire" aria-hidden="true"></i>Must try</span>' +
                    c.mustTry.map(function (m) { return '<span class="tag">' + esc(m) + '</span>'; }).join("") +
                  '</div>' +
                '</div>' +
                '<div class="acc-cta">' +
                  '<a class="btn btn-primary btn-lg" data-city-link="' + esc(c.slug) + '" href="' + cityUrl(c.slug) + '">' +
                    '<i class="bi bi-bag-check" aria-hidden="true"></i> Click to Order <i class="bi bi-arrow-right" aria-hidden="true"></i>' +
                  '</a>' +
                  '<small>' + s.n + ' restaurants in ' + esc(c.name) + ' · Free delivery above ₹' + D.freeDeliveryAbove + '</small>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }).join("");

    // Deep link like have.html#city-chennai opens that city
    var hash = window.location.hash.replace("#", "");
    if (hash.indexOf("city-") === 0) {
      var target = document.getElementById(hash);
      if (target) {
        TT.$$(".acc-item", root).forEach(function (it) { it.classList.toggle("is-open", it === target); });
      }
    }
  }

  renderCities();
  initMeals();
  initQuickCity();
  initCravings();
  refreshCityLinks();
})();
