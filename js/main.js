/* WOXEL DEV — interações do site */
(function () {
  "use strict";

  /* ---------- Contatos configuráveis ---------- */
  var cfg = window.WOXEL_CONTATOS || {};

  function formatarTelefone(n) {
    // 55 + DDD + número → +55 (65) 99999-9999
    var m = n.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
    return m ? "+" + m[1] + " (" + m[2] + ") " + m[3] + "-" + m[4] : "+" + n;
  }

  var canais = {
    whatsapp: function () {
      var num = String(cfg.whatsapp || "").replace(/\D/g, "");
      if (!num) return null;
      var texto = cfg.mensagemWhatsApp ? "?text=" + encodeURIComponent(cfg.mensagemWhatsApp) : "";
      return { href: "https://wa.me/" + num + texto, valor: formatarTelefone(num), externo: true };
    },
    instagram: function () {
      var user = String(cfg.instagram || "").replace(/^@/, "").trim();
      if (!user) return null;
      return { href: "https://www.instagram.com/" + encodeURIComponent(user) + "/", valor: "@" + user, externo: true };
    },
    email: function () {
      var mail = String(cfg.email || "").trim();
      if (!mail) return null;
      return { href: "mailto:" + mail, valor: mail, externo: false };
    }
  };

  document.querySelectorAll("[data-contato]").forEach(function (el) {
    var gerar = canais[el.getAttribute("data-contato")];
    var dados = gerar && gerar();
    var valorEl = el.querySelector("[data-valor]");

    if (dados) {
      el.href = dados.href;
      if (dados.externo) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
      if (valorEl) valorEl.textContent = dados.valor;
    } else {
      el.setAttribute("aria-disabled", "true");
      el.removeAttribute("href");
      if (valorEl) valorEl.textContent = "Em breve";
    }
  });

  /* ---------- Header ao rolar ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu-principal");

  function setMenu(aberto) {
    toggle.setAttribute("aria-expanded", String(aberto));
    toggle.querySelector(".sr-only").textContent = aberto ? "Fechar menu" : "Abrir menu";
    nav.classList.toggle("is-open", aberto);
    header.classList.toggle("menu-open", aberto);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Link ativo no menu ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.main-nav ul a[href^="#"]'));
  var secoes = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);

  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secoes.forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Rolagem suave sem "#secao" na URL ---------- */
  function limparHash() {
    if (window.location.hash && window.history && history.replaceState) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    if (!id) return;
    var alvo = document.getElementById(id);
    if (!alvo) return;

    e.preventDefault();
    if (id === "inicio" || id === "topo") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      alvo.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // leva o foco do teclado para a seção, sem pular a rolagem
    if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
    alvo.focus({ preventScroll: true });
    limparHash();
  });

  // se alguém chegar com um link do tipo site.com/#contato (por exemplo,
  // vindo da página "Veja na prática"), vai até a seção e limpa o endereço
  var hashInicial = window.location.hash.slice(1);
  var alvoInicial = hashInicial && document.getElementById(decodeURIComponent(hashInicial));
  if (alvoInicial) {
    window.addEventListener("load", function () {
      alvoInicial.scrollIntoView({ behavior: "auto", block: "start" });
      limparHash();
    });
  } else {
    limparHash();
  }

  /* ---------- Ano no rodapé ---------- */
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

})();
