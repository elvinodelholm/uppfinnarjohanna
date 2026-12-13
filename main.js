(function () {
  const btn = document.getElementById("hamburgerBtn");
  const overlay = document.getElementById("mobileOverlay");
  if (!btn || !overlay) return;

  const closeEls = overlay.querySelectorAll("[data-close]");
  const links = overlay.querySelectorAll("a[href^='#']");

  function isOpen() {
    return overlay.getAttribute("data-open") === "true";
  }

  function setOpen(open, moveFocus = true) {
    overlay.setAttribute("data-open", open ? "true" : "false");
    overlay.setAttribute("aria-hidden", open ? "false" : "true");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);

    if (open) {
      // Fokus första länken
      const first = overlay.querySelector("a");
      if (first) first.focus();
    } else if (moveFocus) {
      btn.focus({ preventScroll: true });
    }
  }

  // Öppna/stäng
  btn.addEventListener("click", () => setOpen(!isOpen()));
  closeEls.forEach(el => el.addEventListener("click", () => setOpen(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) setOpen(false);
  });

  // Säker navigering: stäng overlay, scrolla till rätt sektion
  links.forEach(a => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("#")) return;

      e.preventDefault();

      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) {
        // Fallback: uppdatera hash om element saknas
        setOpen(false);
        location.hash = href;
        return;
      }

      // 1) stäng meny + lås upp body
      setOpen(false);

      // 2) scrolla efter att layout hunnit uppdateras
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.pushState(null, "", "#" + id);
      });
    });
  });

  // Kommer man från en annan sida med t.ex. index.html#bockerna:
  // scrolla till rätt del när sidan och bilderna har laddats klart.
  if (location.hash.length > 1) {
    window.addEventListener("load", () => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && Math.abs(target.getBoundingClientRect().top) > 120) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
  }

  // Starta stängt (utan att flytta fokus, annars hoppar sidan till toppen
  // när man kommer från en annan sida med t.ex. index.html#bockerna)
  setOpen(false, false);
})();
