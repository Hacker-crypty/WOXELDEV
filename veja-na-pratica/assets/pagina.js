/* =========================================================
   WOXEL DEV — Página "Veja na prática"
   Visualizador de modelos com troca de tamanho de tela.
   Para adicionar um modelo: crie a pasta da demo e inclua
   um item na lista MODELOS abaixo.
   ========================================================= */
(function () {
  "use strict";

  var MODELOS = [
    {
      id: "landing-page", nome: "Landing page", marca: "Luz Natural", endereco: "luznatural.com.br",
      desc: "Uma página única, pensada para levar o visitante a uma ação: comprar, se inscrever ou pedir contato.",
      ideal: "Cursos, lançamentos, eventos, profissionais liberais e campanhas de anúncio.",
      recursos: ["Menu que leva a cada parte da página", "Botão de inscrição com etapa de pagamento simulada",
                 "Perguntas frequentes que abrem e fecham", "Cadastro de e-mail para a próxima turma"]
    },
    {
      id: "catalogo-digital", nome: "Catálogo digital", marca: "Ramo Cerâmica", endereco: "ramoceramica.com.br",
      desc: "Vitrine de produtos com busca e filtros, em que o cliente monta uma lista e envia o pedido pelo WhatsApp.",
      ideal: "Lojas, artesãos, revendedoras, confecções e quem vende pelo WhatsApp.",
      recursos: ["Busca por nome e filtro por categoria", "Ordenar por preço",
                 "Detalhe do produto com troca de cor", "Lista de pedido com total estimado"]
    },
    {
      id: "cardapio-digital", nome: "Cardápio digital", marca: "Brasa Alta", endereco: "brasaalta.com.br",
      desc: "Cardápio online organizado por categorias, com carrinho, quantidades e total do pedido.",
      ideal: "Restaurantes, lanchonetes, hamburguerias, pizzarias, docerias e food trucks.",
      recursos: ["Abas que acompanham a rolagem", "Adicionar e remover itens do pedido",
                 "Total calculado na hora", "Finalização com envio simulado"]
    },
    {
      id: "site-institucional", nome: "Site institucional", marca: "Vale Moura Advocacia", endereco: "valemoura.adv.br",
      desc: "Apresentação completa de uma empresa: o que ela faz, como trabalha, quem faz parte e como entrar em contato.",
      ideal: "Escritórios, clínicas, consultorias, construtoras e empresas de serviços.",
      recursos: ["Áreas de atuação e etapas de atendimento", "Apresentação da equipe",
                 "Formulário de contato com escolha de assunto", "Visual sóbrio, focado em credibilidade"]
    }
  ];

  var TELAS = {
    computador: { w: 1280, h: 800 },
    tablet: { w: 820, h: 1100 },
    celular: { w: 390, h: 800 }
  };

  var elModelos = document.getElementById("vp-modelos");
  var elTelas = document.getElementById("vp-telas");
  var palco = document.getElementById("vp-palco");
  var aparelho = document.getElementById("vp-aparelho");
  var tela = document.getElementById("vp-tela");
  var iframe = document.getElementById("vp-iframe");
  var atual = MODELOS[0], telaAtual = "computador";

  function linkContato(nome) {
    var cfg = window.WOXEL_CONTATOS || {};
    var num = String(cfg.whatsapp || "").replace(/\D/g, "");
    if (!num) return "../index.html#contato";
    var msg = "Olá! Vi o modelo " + nome + " no site da WOXEL DEV e quero um site assim para o meu negócio.";
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  /* ---------- Abas de modelo ---------- */
  elModelos.innerHTML = MODELOS.map(function (m) {
    return '<button type="button" role="tab" id="aba-' + m.id + '" aria-controls="vp-info" data-modelo="' + m.id + '" aria-selected="false">' +
      '<img src="assets/miniaturas/' + m.id + '.webp" alt="" width="80" height="50">' +
      '<span><strong>' + m.nome + '</strong><small>' + m.marca + '</small></span></button>';
  }).join("");

  function escolher(id, focar) {
    atual = MODELOS.filter(function (m) { return m.id === id; })[0] || MODELOS[0];
    elModelos.querySelectorAll("[role=tab]").forEach(function (b) {
      var sel = b.getAttribute("data-modelo") === atual.id;
      b.setAttribute("aria-selected", String(sel));
      b.tabIndex = sel ? 0 : -1;
      if (sel && focar) b.focus();
    });
    document.getElementById("vp-info").setAttribute("aria-labelledby", "aba-" + atual.id);
    var src = atual.id + "/index.html";
    if (iframe.getAttribute("src") !== src) {
      palco.classList.add("is-carregando");
      iframe.setAttribute("src", src);
    }
    iframe.title = "Pré-visualização: " + atual.nome + " (" + atual.marca + ")";
    document.getElementById("vp-endereco").textContent = atual.endereco;
    document.getElementById("vp-nome").textContent = atual.nome;
    document.getElementById("vp-desc").textContent = atual.desc;
    document.getElementById("vp-ideal").textContent = atual.ideal;
    document.getElementById("vp-recursos").innerHTML = atual.recursos.map(function (r) { return "<li>" + r + "</li>"; }).join("");
    document.getElementById("vp-abrir").href = src;
    var cta = document.getElementById("vp-cta");
    cta.href = linkContato(atual.nome);
    if (/^https?:/.test(cta.href)) { cta.target = "_blank"; cta.rel = "noopener noreferrer"; }
  }

  elModelos.addEventListener("click", function (e) {
    var b = e.target.closest("[data-modelo]");
    if (b) escolher(b.getAttribute("data-modelo"));
  });
  // setas do teclado entre as abas
  elModelos.addEventListener("keydown", function (e) {
    var i = MODELOS.indexOf(atual);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") i = (i + 1) % MODELOS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") i = (i - 1 + MODELOS.length) % MODELOS.length;
    else return;
    e.preventDefault();
    escolher(MODELOS[i].id, true);
  });

  iframe.addEventListener("load", function () { palco.classList.remove("is-carregando"); });

  /* ---------- Tamanho da tela ---------- */
  function encaixar() {
    var t = TELAS[telaAtual];
    var larguraMax = palco.clientWidth - (telaAtual === "computador" ? 0 : 28);
    var alturaMax = telaAtual === "computador" ? 760 : 700;
    if (window.innerWidth < 600) alturaMax = Math.min(alturaMax, window.innerHeight * 0.72);
    var escala = Math.min(1, larguraMax / t.w, alturaMax / t.h);
    iframe.style.width = t.w + "px";
    iframe.style.height = t.h + "px";
    iframe.style.transform = "scale(" + escala + ")";
    tela.style.width = Math.round(t.w * escala) + "px";
    tela.style.height = Math.round(t.h * escala) + "px";
  }

  elTelas.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tela]");
    if (!b) return;
    telaAtual = b.getAttribute("data-tela");
    aparelho.setAttribute("data-tela", telaAtual);
    elTelas.querySelectorAll("[data-tela]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    encaixar();
  });

  if ("ResizeObserver" in window) new ResizeObserver(encaixar).observe(palco);
  else window.addEventListener("resize", encaixar);

  /* ---------- Início ---------- */
  var pedido = null;
  try { pedido = new URLSearchParams(window.location.search).get("modelo"); } catch (e) {}
  // no celular, começa mostrando a versão de celular
  if (window.innerWidth < 700) {
    telaAtual = "celular";
    aparelho.setAttribute("data-tela", telaAtual);
    elTelas.querySelectorAll("[data-tela]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-tela") === "celular")); });
  }
  escolher(pedido || MODELOS[0].id);
  encaixar();
})();
