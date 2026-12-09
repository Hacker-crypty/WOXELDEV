/* =========================================================
   WOXEL DEV — Logo em 3D (somente CSS 3D, sem bibliotecas)
   Peças baseadas no desenho da logo: duas paredes em "L",
   pilar frontal, núcleo laranja e placa laranja no topo.
   Arraste (mouse ou dedo) ou use as setas para girar.
   ========================================================= */
(function () {
  "use strict";

  var stage = document.getElementById("logo3d");
  var obj = document.getElementById("logo3d-obj");
  if (!stage || !obj) return;

  /* Cores das faces: topo (claro), frente, lateral (mais escura) */
  var CINZA = { top: "#6b6b6b", front: "#343434", side: "#262626", back: "#2d2d2d", bottom: "#151515" };
  var LARANJA = { top: "#FFA126", front: "#FF7A00", side: "#E05F00", back: "#F06C00", bottom: "#B84A00" };
  var BRILHO = "#FF8A1F"; // topo das partes baixas, que "acende" na logo

  /* Peças: [x, y, z, largura(x), profundidade(y), altura(z), cores, extra]
     Grade 3 × 3 × 3. y cresce para a frente-esquerda, x para a frente-direita, z para cima. */
  var pecas = [
    // piso traseiro (fecha a peça quando ela gira)
    [0, 0, 0, 2, 1, 1, CINZA],
    [0, 1, 0, 1, 1, 1, CINZA],
    // parede esquerda: alta atrás, baixa à frente (topo baixo brilha)
    [0, 2, 0, 1, 1, 3, CINZA],
    [1, 2, 0, 1, 1, 1, CINZA, { top: BRILHO, glow: true }],
    // parede direita: espelhada
    [2, 0, 0, 1, 1, 3, CINZA],
    [2, 1, 0, 1, 1, 1, CINZA, { top: BRILHO, glow: true }],
    // piso central iluminado
    [1, 1, 0, 1, 1, 1, CINZA, { top: BRILHO, glow: true }],
    // pilar frontal
    [2.08, 2.08, 0, 0.84, 0.84, 2, CINZA],
    // núcleo laranja
    [1.1, 1.1, 1, 0.8, 0.8, 2.08, LARANJA, { glow: true }],
    // placa laranja no topo
    [0.62, 0.62, 3.08, 1.76, 1.76, 0.36, LARANJA, { glow: true }]
  ];

  var U = 60;          // tamanho da unidade em px (a cena é escalada via CSS)
  var C = 1.5;         // centro da grade

  function face(w, h, transform, cor, cls) {
    var f = document.createElement("div");
    f.className = "lf" + (cls ? " " + cls : "");
    f.style.width = w + "px";
    f.style.height = h + "px";
    f.style.marginLeft = (-w / 2) + "px";
    f.style.marginTop = (-h / 2) + "px";
    f.style.background = cor;
    f.style.transform = transform;
    return f;
  }

  pecas.forEach(function (p, i) {
    var x = p[0], y = p[1], z = p[2], w = p[3] * U, d = p[4] * U, h = p[5] * U;
    var cor = p[6], extra = p[7] || {};
    var laranja = cor === LARANJA;

    // centro da peça no espaço CSS: X = x, Y = -z (para cima), Z = y (para a frente)
    var cx = (x + p[3] / 2 - C) * U;
    var cy = -(z + p[5] / 2 - C) * U;
    var cz = (y + p[4] / 2 - C) * U;

    var drop = document.createElement("div");
    drop.className = "ldrop";
    drop.style.setProperty("--i", i);

    var box = document.createElement("div");
    box.className = "lbox";
    box.style.transform = "translate3d(" + cx + "px," + cy + "px," + cz + "px)";

    var cls = laranja ? "is-orange" : "";
    box.appendChild(face(w, h, "translateZ(" + d / 2 + "px)", cor.front, cls));
    box.appendChild(face(w, h, "rotateY(180deg) translateZ(" + d / 2 + "px)", cor.back, cls));
    box.appendChild(face(d, h, "rotateY(90deg) translateZ(" + w / 2 + "px)", cor.side, cls));
    box.appendChild(face(d, h, "rotateY(-90deg) translateZ(" + w / 2 + "px)", cor.back, cls));
    box.appendChild(face(w, d, "rotateX(90deg) translateZ(" + h / 2 + "px)", extra.top || cor.top,
      (extra.top ? "is-lit" : cls) + " is-top"));
    box.appendChild(face(w, d, "rotateX(-90deg) translateZ(" + h / 2 + "px)", cor.bottom, cls));

    drop.appendChild(box);
    obj.appendChild(drop);
  });

  /* ---------- Rotação ---------- */
  var reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rotX = -30, rotY = -45;          // vista isométrica igual à logo
  var velY = 0, velX = 0;
  var arrastando = false, ultX = 0, ultY = 0, ultMov = 0;
  var autoGiro = reduz ? 0 : 0.12;     // graus por quadro quando ninguém mexe
  var pausaAte = 0;

  function aplicar() {
    obj.style.transform = "rotateX(" + rotX + "deg) rotateY(" + rotY + "deg)";
  }
  aplicar();

  stage.addEventListener("pointerdown", function (e) {
    arrastando = true;
    ultX = e.clientX; ultY = e.clientY; ultMov = performance.now();
    velX = velY = 0;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("is-dragging");
  });

  stage.addEventListener("pointermove", function (e) {
    if (!arrastando) return;
    var dx = e.clientX - ultX, dy = e.clientY - ultY;
    ultX = e.clientX; ultY = e.clientY; ultMov = performance.now();
    rotY += dx * 0.45;
    rotX = Math.max(-75, Math.min(15, rotX - dy * 0.35));
    velY = dx * 0.45; velX = -dy * 0.35;
    aplicar();
  });

  function soltar() {
    if (!arrastando) return;
    arrastando = false;
    stage.classList.remove("is-dragging");
    if (performance.now() - ultMov > 80) velX = velY = 0;
    pausaAte = performance.now() + 2500;
  }
  stage.addEventListener("pointerup", soltar);
  stage.addEventListener("pointercancel", soltar);

  stage.addEventListener("keydown", function (e) {
    var passo = 15, ok = true;
    if (e.key === "ArrowLeft") rotY -= passo;
    else if (e.key === "ArrowRight") rotY += passo;
    else if (e.key === "ArrowUp") rotX = Math.max(-75, rotX - passo);
    else if (e.key === "ArrowDown") rotX = Math.min(15, rotX + passo);
    else if (e.key === "Home") { rotX = -30; rotY = -45; }
    else ok = false;
    if (ok) { e.preventDefault(); velX = velY = 0; pausaAte = performance.now() + 4000; aplicar(); }
  });

  // duplo clique volta à posição da logo
  stage.addEventListener("dblclick", function () { rotX = -30; rotY = -45; velX = velY = 0; aplicar(); });

  // anima só quando o hero está visível
  var visivel = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visivel = en[0].isIntersecting; }).observe(stage);
  }

  function quadro(t) {
    if (visivel && !arrastando) {
      if (Math.abs(velY) > 0.02 || Math.abs(velX) > 0.02) {
        rotY += velY; rotX = Math.max(-75, Math.min(15, rotX + velX));
        velY *= 0.94; velX *= 0.94;
        aplicar();
      } else if (autoGiro && t > pausaAte) {
        rotY += autoGiro;
        rotX += (-30 - rotX) * 0.02;   // volta suavemente à inclinação da logo
        aplicar();
      }
    }
    requestAnimationFrame(quadro);
  }
  // começa a girar depois da animação de montagem
  pausaAte = performance.now() + (reduz ? 0 : 2200);
  requestAnimationFrame(quadro);
})();
