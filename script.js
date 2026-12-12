(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- Tema chiaro / scuro ---------- */
  var temaBtn = document.getElementById("tema");

  function applicaTema(tema) {
    root.setAttribute("data-theme", tema);
    temaBtn.setAttribute(
      "aria-label",
      tema === "dark" ? "Passa al tema chiaro" : "Passa al tema scuro"
    );
  }

  applicaTema(root.getAttribute("data-theme") === "light" ? "light" : "dark");

  temaBtn.addEventListener("click", function () {
    var nuovo = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applicaTema(nuovo);
    try { localStorage.setItem("tema", nuovo); } catch (e) {}
  });

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("menu");
  var icona = document.getElementById("menu-icona");
  var ICONA_MENU = "M4 7h16M4 12h16M4 17h16";
  var ICONA_CHIUDI = "M6 6l12 12M18 6L6 18";

  function impostaMenu(aperto) {
    menu.classList.toggle("open", aperto);
    menuBtn.setAttribute("aria-expanded", String(aperto));
    menuBtn.setAttribute("aria-label", aperto ? "Chiudi il menu" : "Apri il menu");
    icona.setAttribute("d", aperto ? ICONA_CHIUDI : ICONA_MENU);
  }

  menuBtn.addEventListener("click", function () {
    impostaMenu(!menu.classList.contains("open"));
  });

  menu.addEventListener("click", function (e) {
    if (e.target.tagName === "A") impostaMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      impostaMenu(false);
      menuBtn.focus();
    }
  });

  /* ---------- Progetti da GitHub ---------- */
  var UTENTE = "imredkillz";
  var MAX_PROGETTI = 6;
  var ESCLUSI = [UTENTE.toLowerCase(), UTENTE.toLowerCase() + ".github.io"];
  var COLORI = {
    JavaScript: "#f1e05a",
    Python: "#4b8bbe",
    HTML: "#e34c26",
    CSS: "#8e5bd0",
    TypeScript: "#3178c6"
  };

  var lista = document.getElementById("progetti-lista");

  function creaRiga(repo) {
    var li = document.createElement("li");
    li.setAttribute("data-repo", "");

    var main = document.createElement("div");
    main.className = "p-main";

    var h3 = document.createElement("h3");
    var a = document.createElement("a");
    a.href = repo.html_url;
    a.textContent = repo.name;
    h3.appendChild(a);

    var desc = document.createElement("p");
    desc.textContent = repo.description || "Repository su GitHub.";

    main.appendChild(h3);
    main.appendChild(desc);

    var meta = document.createElement("p");
    meta.className = "p-meta";
    if (repo.language) {
      var dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = COLORI[repo.language] || "#9a9a9a";
      meta.appendChild(dot);
      meta.appendChild(document.createTextNode(repo.language));
    }

    li.appendChild(main);
    li.appendChild(meta);
    return li;
  }

  function mostra(repos) {
    var scelti = repos
      .filter(function (r) {
        return !r.fork && ESCLUSI.indexOf(r.name.toLowerCase()) === -1;
      })
      .slice(0, MAX_PROGETTI);

    if (!scelti.length) return; /* resta l'elenco statico */

    var vecchi = lista.querySelectorAll("[data-repo]");
    for (var i = 0; i < vecchi.length; i++) lista.removeChild(vecchi[i]);
    scelti.forEach(function (r) { lista.appendChild(creaRiga(r)); });
  }

  function caricaProgetti() {
    var cache = null;
    try { cache = JSON.parse(sessionStorage.getItem("repos")); } catch (e) {}
    if (cache && cache.length) { mostra(cache); return; }

    fetch("https://api.github.com/users/" + UTENTE + "/repos?sort=pushed&per_page=30", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) {
        if (!r.ok) throw new Error("GitHub ha risposto " + r.status);
        return r.json();
      })
      .then(function (repos) {
        try { sessionStorage.setItem("repos", JSON.stringify(repos)); } catch (e) {}
        mostra(repos);
      })
      .catch(function () {
        /* In caso di errore o limite di richieste resta l'elenco scritto a mano nell'HTML */
      });
  }

  caricaProgetti();

  /* ---------- Orologio (ora di Milano) ---------- */
  var orari = document.querySelectorAll(".ora");

  function aggiornaOra() {
    var testo;
    try {
      testo = new Intl.DateTimeFormat("it-IT", {
        hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome"
      }).format(new Date()) + " a Milano";
    } catch (e) { return; }
    for (var i = 0; i < orari.length; i++) orari[i].textContent = testo;
  }

  aggiornaOra();
  setInterval(aggiornaOra, 30000);

  /* ---------- Voce attiva nel menu mentre scorri ---------- */
  var linkMenu = menu.querySelectorAll("a");
  var sezioni = document.querySelectorAll("[data-sezione]");

  function segnaAttiva(id) {
    for (var i = 0; i < linkMenu.length; i++) {
      if (linkMenu[i].getAttribute("href") === "#" + id) {
        linkMenu[i].setAttribute("aria-current", "true");
      } else {
        linkMenu[i].removeAttribute("aria-current");
      }
    }
  }

  /* ---------- Radar: parte quando arrivi alla sezione ---------- */
  var dati = document.querySelector(".radar .data");

  if ("IntersectionObserver" in window) {
    var osservaMenu = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) { if (v.isIntersecting) segnaAttiva(v.target.id); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    for (var k = 0; k < sezioni.length; k++) osservaMenu.observe(sezioni[k]);

    if (dati) {
      var osservaRadar = new IntersectionObserver(function (voci, oss) {
        if (voci[0].isIntersecting) {
          dati.classList.add("in");
          oss.disconnect();
        }
      }, { threshold: 0.4 });
      osservaRadar.observe(dati.ownerSVGElement);
    }
  } else {
    segnaAttiva("inizio");
    if (dati) dati.classList.add("in");
  }
})();
