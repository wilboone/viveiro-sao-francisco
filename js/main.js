// =========================================================
// Viveiro São Francisco — interações
// =========================================================

// Número do WhatsApp (DDI + DDD + número, só dígitos). TODO: trocar pelo número real.
const WHATSAPP = "5500000000000";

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
const counters = document.querySelectorAll("[data-count]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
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
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
});

form.querySelectorAll("input").forEach((input) =>
  input.addEventListener("input", () => input.classList.remove("is-invalid"))
);

// ----- Ano no rodapé -----
document.getElementById("ano").textContent = new Date().getFullYear();
