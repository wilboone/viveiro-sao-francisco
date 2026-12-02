// =========================================================
// Viveiro São Francisco — interações
// =========================================================

// ----- WhatsApp: configure AQUI (vale para todos os botões do site) -----
const WHATSAPP = {
  // DDI 55 + DDD + número, só dígitos.
  numero: "5573998337373",
  // Mensagem que já aparece escrita quando a pessoa abre a conversa.
  mensagemPadrao: "Olá! Vim pelo site do Viveiro São Francisco e gostaria de informações sobre mudas de café conilon.",
};

const linkWhatsApp = (texto) =>
  `https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(texto)}`;

// "5527999998888" -> "(27) 99999-8888"
const formatarTelefone = (n) => {
  const local = n.replace(/^55/, "");
  const ddd = local.slice(0, 2);
  const resto = local.slice(2);
  return `(${ddd}) ${resto.slice(0, resto.length - 4)}-${resto.slice(-4)}`;
};

// Links com data-whatsapp recebem o número e a mensagem
// (data-whatsapp="texto" usa uma mensagem própria; vazio usa a padrão).
document.querySelectorAll("[data-whatsapp]").forEach((el) => {
  el.href = linkWhatsApp(el.dataset.whatsapp || WHATSAPP.mensagemPadrao);
  el.target = "_blank";
  el.rel = "noopener";
});
document.querySelectorAll("[data-whatsapp-numero]").forEach((el) => {
  el.textContent = formatarTelefone(WHATSAPP.numero);
});

// ----- Menu mobile -----
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!open));
  toggle.setAttribute("aria-label", open ? "Abrir menu" : "Fechar menu");
  nav.classList.toggle("is-open", !open);
});

nav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  })
);

// ----- Sombra no cabeçalho ao rolar -----
const header = document.querySelector(".header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ----- Animação de entrada -----
const revealTargets = document.querySelectorAll(
  ".section__head, .card, .steps li, .split__text, .split__media, .faq details, .form, .cta-band"
);
revealTargets.forEach((el) => el.classList.add("reveal"));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
revealTargets.forEach((el) => revealObserver.observe(el));

// ----- Contador dos números -----
// data-since="2000" vira "anos desde 2000", atualizando sozinho a cada ano
document.querySelectorAll("[data-since]").forEach((el) => {
  el.dataset.count = new Date().getFullYear() - Number(el.dataset.since);
});
const counters = document.querySelectorAll("[data-count]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(Math.max((now - start) / duration, 0), 1);
    const eased = 1 - Math.pow(1 - p, 3);
    // data-decimals="1": conta com casa decimal (0,3 … 0,7 milhão) e termina no número exato
    const casas = p < 1 ? Number(el.dataset.decimals || 0) : 0;
    const valor = p < 1 ? target * eased : target;
    el.textContent = valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);
counters.forEach((el) => countObserver.observe(el));

// ----- Carrossel de fotos (seção Sobre) -----
document.querySelectorAll(".carousel").forEach((carousel) => {
  const track = carousel.querySelector(".carousel__track");
  const slides = [...track.children];
  const dotsBox = carousel.querySelector(".carousel__dots");
  if (slides.length < 2) {
    carousel.querySelectorAll(".carousel__btn, .carousel__dots").forEach((el) => (el.hidden = true));
    return;
  }

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Foto ${i + 1} de ${slides.length}`);
    dot.addEventListener("click", () => irPara(i));
    dotsBox.appendChild(dot);
    return dot;
  });

  let atual = 0;
  let ultimoToque = 0; // momento da última navegação manual
  const marcarPontos = (idx) =>
    dots.forEach((d, i) => d.setAttribute("aria-current", String(i === idx)));
  const irPara = (i, manual = true) => {
    atual = (i + slides.length) % slides.length;
    if (manual) ultimoToque = Date.now();
    marcarPontos(atual);
    track.scrollTo({ left: atual * track.clientWidth });
  };
  // Arrastar com o dedo/trackpad: só atualiza a posição quando a rolagem para
  let parou;
  track.addEventListener("scroll", () => {
    clearTimeout(parou);
    parou = setTimeout(() => {
      const idx = Math.round(track.scrollLeft / track.clientWidth);
      if (idx !== atual) { atual = idx; ultimoToque = Date.now(); marcarPontos(atual); }
    }, 150);
  }, { passive: true });
  marcarPontos(0);

  carousel.querySelector(".carousel__btn--prev").addEventListener("click", () => irPara(atual - 1));
  carousel.querySelector(".carousel__btn--next").addEventListener("click", () => irPara(atual + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); irPara(atual - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(atual + 1); }
  });

  // Passa sozinho a cada 5 s; pausa com o mouse em cima, com foco ou fora da tela
  if (reduceMotion) return;
  let pausado = false;
  let visivel = false;
  setInterval(() => {
    if (visivel && !pausado && !document.hidden && Date.now() - ultimoToque > 5000) irPara(atual + 1, false);
  }, 5000);
  ["mouseenter", "focusin", "touchstart"].forEach((ev) =>
    carousel.addEventListener(ev, () => (pausado = true), { passive: true }));
  ["mouseleave", "focusout"].forEach((ev) =>
    carousel.addEventListener(ev, () => (pausado = false)));
  new IntersectionObserver(([e]) => (visivel = e.isIntersecting), { threshold: 0.5 }).observe(carousel);
});

// ----- Mapa: carrega só quando chega perto da tela -----
const mapFrame = document.querySelector(".map__frame[data-src]");
if (mapFrame) {
  const carregarMapa = () => { mapFrame.src = mapFrame.dataset.src; };
  if ("IntersectionObserver" in window) {
    const mapObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          carregarMapa();
          mapObserver.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );
    mapObserver.observe(mapFrame);
  } else {
    carregarMapa();
  }
}

// ----- Formulário -> WhatsApp -----
const form = document.getElementById("form-orcamento");
const errorMsg = form.querySelector(".form__error");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const required = ["nome", "cidade", "quantidade"].map((id) => form.elements[id]);
  let valid = true;
  required.forEach((field) => {
    const ok = field.value.trim() !== "" && field.checkValidity();
    field.classList.toggle("is-invalid", !ok);
    if (!ok) valid = false;
  });
  errorMsg.hidden = valid;
  if (!valid) return;

  const data = Object.fromEntries(new FormData(form));
  let plantio = "";
  if (data.plantio) {
    const [ano, mes] = data.plantio.split("-");
    plantio = `${mes}/${ano}`;
  }

  const campos = [
    `*Nome:* ${data.nome}`,
    `*Cidade/UF:* ${data.cidade}`,
    `*Quantidade:* ${data.quantidade} mudas`,
    plantio && `*Previsão de plantio:* ${plantio}`,
    data.mensagem.trim() && `*Mensagem:* ${data.mensagem.trim()}`,
  ].filter(Boolean);

  const texto = ["Olá! Gostaria de um orçamento de mudas de café conilon.", "", ...campos].join("\n");
  window.open(linkWhatsApp(texto), "_blank", "noopener");
});

form.querySelectorAll("input").forEach((input) =>
  input.addEventListener("input", () => input.classList.remove("is-invalid"))
);

// ----- Ano no rodapé -----
document.getElementById("ano").textContent = new Date().getFullYear();
