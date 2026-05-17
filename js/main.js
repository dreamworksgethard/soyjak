(function () {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  const copyBtn = document.getElementById("copy-contract");
  const addrEl = document.getElementById("contract-addr");

  if (copyBtn && addrEl) {
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.getAttribute("data-copy") || addrEl.textContent;
      try {
        await navigator.clipboard.writeText(text.trim());
        const prev = copyBtn.textContent;
        copyBtn.textContent = "COPIED!";
        setTimeout(() => {
          copyBtn.textContent = prev;
        }, 2000);
      } catch {
        copyBtn.textContent = "FAILED";
        setTimeout(() => {
          copyBtn.textContent = "COPY";
        }, 2000);
      }
    });
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initHeaderOnScroll();
  initNavSpy();
  initScrollProgress();

  if (!prefersReducedMotion) {
    initScrollReveal();
    initHeroParallax();
  }
})();

function initHeaderOnScroll() {
  const header = document.querySelector(".header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 16);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initScrollProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  const onScroll = () => {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    const max = scrollHeight - clientHeight;
    const scale = max > 0 ? scrollTop / max : 0;
    bar.style.transform = `scaleX(${scale})`;
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initNavSpy() {
  const sections = document.querySelectorAll("#home, main > section[id]");
  const navLinks = document.querySelectorAll(".nav a[href^='#'], .footer__nav a[href^='#']");
  if (!sections.length || !navLinks.length) return;

  const linkMap = new Map();
  navLinks.forEach((link) => {
    const id = link.getAttribute("href")?.slice(1);
    if (id) linkMap.set(id, link);
  });

  const setActive = (id) => {
    navLinks.forEach((link) => link.classList.remove("is-active"));
    const active = linkMap.get(id);
    if (active) active.classList.add("is-active");
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target.id) setActive(visible[0].target.id);
    },
    { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.15, 0.35, 0.55] }
  );

  sections.forEach((section) => observer.observe(section));
}

function addReveal(el, variant, delay) {
  el.classList.add("reveal", variant);
  el.style.setProperty("--reveal-delay", `${delay}s`);
}

function initScrollReveal() {
  const heroItems = [
    { sel: "#home .hero__tag", variant: "reveal--up", base: 0 },
    { sel: "#home .hero__title", variant: "reveal--up", base: 0.08 },
    { sel: "#home .hero__lead", variant: "reveal--up", base: 0.16 },
    { sel: "#home .hero__actions", variant: "reveal--pop", base: 0.24 },
    { sel: "#home .hero__visual", variant: "reveal--right", base: 0.12 },
    { sel: "#home .hero__caption", variant: "reveal--up", base: 0.32 },
    { sel: "#home .hero__stats .stat", variant: "reveal--up", base: 0.28, stagger: 0.08 },
  ];

  heroItems.forEach(({ sel, variant, base, stagger }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      addReveal(el, variant, base + (stagger || 0) * i);
      requestAnimationFrame(() => el.classList.add("is-visible"));
    });
  });

  const pageTargets = [
    { sel: "main > section:not(#home) .section__header", variant: "reveal--up" },
    { sel: "main > section:not(#home) .section__intro", variant: "reveal--up" },
    { sel: "main > section:not(#home) .chain-badge", variant: "reveal--scale" },
    { sel: "#about .about__text > p", variant: "reveal--left" },
    { sel: "#about .about__list", variant: "reveal--left" },
    { sel: "#about .about__aside", variant: "reveal--right" },
    { sel: "#wiktionary .wiki", variant: "reveal--scale" },
    { sel: "#tokenomics .tok-tile", variant: "reveal--up" },
    { sel: "#how-to-buy .step", variant: "reveal--up" },
    { sel: "#how-to-buy .contract-box", variant: "reveal--pop" },
    { sel: ".footer__inner > *", variant: "reveal--up" },
  ];

  const seen = new Set();

  pageTargets.forEach(({ sel, variant }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (seen.has(el)) return;
      seen.add(el);
      addReveal(el, variant, (i % 5) * 0.09);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
  );

  document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => observer.observe(el));
}

function initHeroParallax() {
  const frame = document.querySelector(".hero__frame");
  if (!frame) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const scrollY = window.scrollY;
    const limit = window.innerHeight * 0.9;
    if (scrollY > limit) return;
    const offset = scrollY * 0.055;
    frame.style.transform = `rotate(-2deg) translateY(${offset}px)`;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
}
