/* =========================================================
   WOXEL DEV — Moldura comum das demonstrações
   - Barra no topo com "Ver todos os modelos" e "Quero um site assim"
   - WoxelDemo.aviso(): janela que explica que é só demonstração
   Uso: <html data-demo="Cardápio digital"> e carregar
        ../../js/config.js antes deste arquivo.
   ========================================================= */
(function () {
  "use strict";

  var html = document.documentElement;
  var nome = html.getAttribute("data-demo") || "Demonstração";
  var raiz = "../../";
  var LOGO = raiz + "assets/logo.png";

  // Dentro do visualizador da página "Veja na prática" a barra some
  var emMoldura = false;
  try { emMoldura = window.self !== window.top; } catch (e) { emMoldura = true; }
  if (emMoldura) html.classList.add("demo-framed");

  function linkContato() {
    var cfg = window.WOXEL_CONTATOS || {};
    var num = String(cfg.whatsapp || "").replace(/\D/g, "");
    var msg = "Olá! Vi o modelo " + nome + " no site da WOXEL DEV e quero um site assim para o meu negócio.";
    if (num) return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
    if (cfg.email) return "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Quero um site assim: " + nome);
    return raiz + "index.html#contato";
  }

  function abrirFora(a) {
    if (/^https?:/.test(a.href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    // dentro do visualizador, leva o visitante para fora da moldura
    if (emMoldura && !/^https?:|^mailto:/.test(a.getAttribute("href"))) a.target = "_top";
  }

  /* ---------- Barra ---------- */
  function montarBarra() {
    var bar = document.createElement("div");
    bar.className = "wx-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Demonstração WOXEL DEV");
    bar.innerHTML =
      '<a class="wx-bar-brand" href="' + raiz + 'index.html"><img src="' + LOGO + '" alt="" width="26" height="28"><span>WOXEL <b>DEV</b></span></a>' +
      '<span class="wx-bar-label"></span>' +
      '<span class="wx-bar-spacer"></span>' +
      '<a class="wx-bar-back" href="../index.html">Ver todos os modelos</a>' +
      '<a class="wx-bar-cta" href="#">Quero um site assim</a>';
    bar.querySelector(".wx-bar-label").textContent = "Demonstração: " + nome;
    var cta = bar.querySelector(".wx-bar-cta");
    cta.href = linkContato();
    abrirFora(cta);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  /* ---------- Aviso ---------- */
  var modal, ultimoFoco;
  function montarModal() {
    modal = document.createElement("div");
    modal.className = "wx-modal";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="wx-modal-box" role="dialog" aria-modal="true" aria-labelledby="wx-modal-t">' +
      '<img src="' + LOGO + '" alt="WOXEL DEV" width="37" height="40">' +
      '<h2 id="wx-modal-t"></h2><p id="wx-modal-p"></p>' +
      '<div class="wx-modal-actions"><a href="#">Quero um site assim</a><button type="button">Continuar explorando</button></div>' +
      '</div>';
    var a = modal.querySelector("a");
    a.href = linkContato();
    abrirFora(a);
    modal.querySelector("button").addEventListener("click", fechar);
    modal.addEventListener("click", function (e) { if (e.target === modal) fechar(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) fechar(); });
    document.body.appendChild(modal);
  }
  function fechar() {
    modal.hidden = true;
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  window.WoxelDemo = {
    aviso: function (titulo, texto) {
      ultimoFoco = document.activeElement;
      modal.querySelector("h2").textContent = titulo || "Esta é uma demonstração";
      modal.querySelector("p").textContent = texto ||
        "Neste modelo, pagamentos, envios e cadastros não funcionam de verdade. No site da sua empresa, essa etapa funciona por completo.";
      modal.hidden = false;
      modal.querySelector("button").focus();
    }
  };

  // Formulários das demos nunca enviam dados
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.hasAttribute("data-livre")) return;
    e.preventDefault();
    window.WoxelDemo.aviso(f.getAttribute("data-aviso-titulo") || "Formulário de demonstração",
      f.getAttribute("data-aviso") || "Nenhum dado foi enviado. No site da sua empresa, este formulário chega direto no seu e-mail ou WhatsApp.");
  });

  if (!emMoldura) montarBarra();
  montarModal();
})();
