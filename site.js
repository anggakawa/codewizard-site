/* Draws the products from products.js, then runs the page: which product is on
   the stage, the Manusia/Agen switch, and the copy buttons. Without this script
   index.html still shows every product as a plain list. */
(function () {
  "use strict";

  var root = document.documentElement;
  var section = document.getElementById("daftar");
  var holder = document.getElementById("daftar-isi");
  var products = window.CODEWIZARD_PRODUCTS;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text) {
      node.textContent = text;
    }
    return node;
  }

  function filled(value) {
    return typeof value === "string" && value !== "";
  }

  /* Products -------------------------------------------------------------- */

  var shown = [];

  function card(product) {
    var isSoon = product.status === "segera";
    var article = make("article", "produk");
    var body = make("div", "produk-isi");
    body.appendChild(make("h3", "", product.name));

    if (filled(product.summary)) {
      body.appendChild(make("p", "untuk-manusia", product.summary));
    }
    if (product.agent && filled(product.agent.text)) {
      var forAgents = make("div", "untuk-agen");
      forAgents.appendChild(make("p", "", product.agent.text));
      if (filled(product.agent.command)) {
        var command = make("div", "perintah");
        command.appendChild(make("code", "", product.agent.command));
        var copy = make("button", "", "Salin");
        copy.type = "button";
        copy.dataset.salin = product.agent.command;
        copy.setAttribute("aria-label", "Salin perintah untuk " + product.name);
        command.appendChild(copy);
        forAgents.appendChild(command);
      }
      body.appendChild(forAgents);
    }
    if (isSoon) {
      body.appendChild(make("p", "kosong", product.note || "Segera hadir."));
    }
    article.appendChild(body);

    var side = make("div", "produk-sisi");
    if (!isSoon && Array.isArray(product.specs)) {
      var list = make("dl", "spesifikasi");
      product.specs.forEach(function (spec) {
        if (spec && filled(spec.label) && filled(spec.value)) {
          var row = make("div");
          row.appendChild(make("dt", "", spec.label));
          row.appendChild(make("dd", "", spec.value));
          list.appendChild(row);
        }
      });
      side.appendChild(list);
    }
    if (!isSoon && filled(product.href) && product.href.indexOf("https://") === 0) {
      var link = make("a", "buka");
      link.href = product.href;
      link.appendChild(make("span", "buka-aksi garis", product.cta || product.name));
      if (filled(product.domain)) {
        link.appendChild(make("span", "buka-domain", product.domain));
      }
      side.appendChild(link);
    }
    article.appendChild(side);
    return article;
  }

  if (!section || !holder || !Array.isArray(products)) {
    return;
  }

  var index = make("ul", "indeks");
  var cards = document.createDocumentFragment();
  products.forEach(function (product) {
    if (!product || !filled(product.name)) {
      return;
    }
    var at = shown.length;
    var item = make("li");
    var button = make("button", "", product.name);
    button.type = "button";
    item.appendChild(button);
    index.appendChild(item);

    button.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "mouse") {
        pick(at);
      }
    });
    button.addEventListener("focus", function () {
      if (button.matches(":focus-visible")) {
        goTo(at);
      }
    });
    button.addEventListener("click", function () {
      goTo(at);
    });

    var article = card(product);
    cards.appendChild(article);
    shown.push({ button: button, article: article, visual: filled(product.visual) ? product.visual : "emblem-kecil" });
  });
  holder.replaceChildren(cards);
  if (!shown.length) {
    return;
  }
  var picture = make("div", "gambar");
  holder.parentNode.insertBefore(index, holder);
  holder.parentNode.insertBefore(picture, holder);
  section.style.setProperty("--jumlah", String(shown.length));

  /* The stage: one screen that stays put while scrolling changes the product. */

  var swarm = window.CODEWIZARD_SWARM
    ? window.CODEWIZARD_SWARM(document.getElementById("kawanan"), {
        emblem: document.getElementById("lambang"),
        picture: picture,
        words: document.querySelector(".hero-isi"),
        bar: document.querySelector(".kepala"),
      })
    : null;
  var stage = holder.parentNode;
  var staged = false;
  var current = -1;
  var step = -1;
  var heading = -1; // the product a click is scrolling to
  var headingTimer = 0;

  function pick(at) {
    if (at !== current) {
      current = at;
      shown.forEach(function (entry, i) {
        entry.article.classList.toggle("tampil", i === at);
        if (i === at) {
          entry.button.setAttribute("aria-current", "true");
        } else {
          entry.button.removeAttribute("aria-current");
        }
      });
    }
    scene();
  }

  function scene() {
    if (!swarm) {
      return;
    }
    var inHero = section.getBoundingClientRect().top > window.innerHeight * 0.55;
    swarm.show(staged && !inHero ? shown[current].visual : "emblem");
  }

  function track() {
    return section.offsetHeight - stage.offsetHeight;
  }

  function goTo(at) {
    pick(at);
    if (!staged) {
      return;
    }
    heading = at;
    window.clearTimeout(headingTimer);
    headingTimer = window.setTimeout(function () {
      heading = -1;
    }, 1200);
    var top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (track() * (at + 0.5)) / shown.length });
  }

  function follow() {
    if (staged) {
      var passed = -section.getBoundingClientRect().top / track();
      var next = Math.max(0, Math.min(shown.length - 1, Math.floor(passed * shown.length)));
      if (heading !== -1) {
        // Skip the products a click scrolls past.
        step = next;
        if (next === heading) {
          heading = -1;
        }
      } else if (next !== step) {
        step = next;
        pick(next);
      }
    }
    scene();
  }

  // Use the stage only when everything fits on it. Short or zoomed-in screens
  // keep the plain list, where nothing can be cut off.
  function fit() {
    section.classList.add("panggung");
    staged = picture.offsetHeight >= 80 && stage.scrollHeight <= stage.clientHeight + 1;
    section.classList.toggle("panggung", staged);
    step = -1;
    follow();
  }

  pick(0);
  fit();
  var fitted = window.innerWidth + "x" + window.innerHeight;
  window.addEventListener("resize", function () {
    var now = window.innerWidth + "x" + window.innerHeight;
    if (now !== fitted) {
      fitted = now;
      fit();
    }
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fit);
  }
  window.addEventListener("scroll", follow, { passive: true });

  /* Manusia / Agen ---------------------------------------------------------- */

  var choices = document.querySelectorAll("#tampilan button");
  var themeColor = document.querySelector('meta[name="theme-color"]');

  function dress(forAgents) {
    root.classList.toggle("agen", forAgents);
    Array.prototype.forEach.call(choices, function (choice) {
      choice.setAttribute("aria-pressed", String((choice.value === "agen") === forAgents));
    });
    if (themeColor) {
      themeColor.content = window.getComputedStyle(document.body).backgroundColor;
    }
    if (swarm) {
      swarm.dress(forAgents);
    }
    fit();
  }

  Array.prototype.forEach.call(choices, function (choice) {
    choice.addEventListener("click", function () {
      var forAgents = choice.value === "agen";
      if (root.classList.contains("agen") === forAgents) {
        return;
      }
      if (typeof document.startViewTransition !== "function" || calm.matches) {
        dress(forAgents);
        return;
      }
      // The other colour opens as a circle from the button.
      var b = choice.getBoundingClientRect();
      var cx = b.left + b.width / 2;
      var cy = b.top + b.height / 2;
      var reach = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      var at = "px at " + cx + "px " + cy + "px)";
      document
        .startViewTransition(function () {
          dress(forAgents);
        })
        .ready.then(function () {
          root.animate(
            { clipPath: ["circle(0" + at, "circle(" + reach + at] },
            { duration: 760, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        })
        .catch(function () {});
    });
  });
  if (swarm) {
    swarm.dress(false);
  }

  /* Three taps on the emblem wake the fish it is named for. -------------- */

  var taps = 0;
  var tapTimer = 0;
  var fishTimer = 0;

  document.getElementById("lambang").addEventListener("click", function () {
    taps += 1;
    window.clearTimeout(tapTimer);
    tapTimer = window.setTimeout(function () {
      taps = 0;
    }, 700);
    if (taps === 3 && swarm) {
      taps = 0;
      swarm.wake(true);
      window.clearTimeout(fishTimer);
      fishTimer = window.setTimeout(function () {
        swarm.wake(false);
      }, 22500);
    }
  });

  /* Copy ------------------------------------------------------------------ */

  var status = document.getElementById("kabar");

  function report(button, text, spoken) {
    if (!button.dataset.asal) {
      button.dataset.asal = button.textContent;
      button.style.minWidth = button.offsetWidth + "px";
    }
    button.textContent = text;
    if (status) {
      status.textContent = spoken;
    }
    window.clearTimeout(Number(button.dataset.jeda));
    button.dataset.jeda = String(
      window.setTimeout(function () {
        button.textContent = button.dataset.asal;
        if (status) {
          status.textContent = "";
        }
      }, 1800)
    );
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("[data-salin]") : null;
    if (!button) {
      return;
    }
    var write = navigator.clipboard ? navigator.clipboard.writeText(button.dataset.salin) : Promise.reject();
    write.then(
      function () {
        report(button, "Tersalin", "Tersalin ke papan klip.");
      },
      function () {
        report(button, "Gagal", "Browser menolak menyalin.");
      }
    );
  });
})();
