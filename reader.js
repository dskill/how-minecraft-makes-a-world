(() => {
  const deck = document.getElementById("deck");
  const slides = [...deck.children];
  const slug = location.pathname.split("/").at(-2);
  const index = chapters.findIndex(chapter => chapter.slug === slug);
  const nextChapter = index >= 0 && chapters[index + 1];
  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Chapter navigation");
  nav.innerHTML = `
    <a href="../../">Chapters</a>
    <div id="dots"></div>
    <span id="num" aria-live="polite"></span>
    <button id="prev">Back</button>
    <button id="next">Next</button>`;
  document.body.append(nav);
  const prev = nav.querySelector("#prev");
  const next = nav.querySelector("#next");
  const dots = slides.map((slide, i) => {
    const dot = document.createElement("a");
    dot.href = "#" + slide.id;
    dot.title = slide.querySelector("h1,h2").textContent;
    dot.setAttribute("aria-label", dot.title);
    dot.onclick = event => {
      event.preventDefault();
      go(i);
    };
    nav.querySelector("#dots").append(dot);
    return dot;
  });

  let current = 0;
  const last = slides.length - 1;
  function mark(i) {
    current = i;
    slides.forEach((slide, k) => {
      slide.inert = i !== k;
      dots[k].className = k === i ? "on" : k < i ? "was" : "";
      if (i === k) dots[k].setAttribute("aria-current", "step");
      else dots[k].removeAttribute("aria-current");
    });
    nav.querySelector("#num").textContent = (i+1) + " of " + slides.length;
    prev.style.visibility = i ? "" : "hidden";
    next.textContent = i < last ? "Next" : nextChapter ? "Next chapter" : "Again";
    const hash = "#" + slides[i].id;
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }

  function go(i, jump = false) {
    i = Math.max(0, Math.min(i, last));
    mark(i);
    deck.scrollTo({
      left: slides[i].offsetLeft - deck.offsetLeft,
      behavior: jump || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  }
  prev.onclick = () => go(current - 1);
  next.onclick = () => {
    if (current < last) go(current + 1);
    else if (nextChapter) location.href = "../" + nextChapter.slug + "/";
    else go(0);
  };
  addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.isContentEditable || event.target.closest("input,select,textarea")) return;
    switch (event.key) {
      case "ArrowRight": case "PageDown": go(current + 1); break;
      case "ArrowLeft": case "PageUp": go(current - 1); break;
      case "Home": go(0); break;
      case "End": go(last); break;
      default: return;
    }
    event.preventDefault();
  });
  let timer;
  deck.addEventListener("scroll", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const i = Math.round(deck.scrollLeft / deck.clientWidth);
      if (slides[i] && i !== current) mark(i);
    }, 120);
  });
  function fromHash() {
    go(slides.findIndex(slide => "#" + slide.id === location.hash), true);
  }
  addEventListener("hashchange", fromHash);
  addEventListener("resize", () => go(current, true));
  document.querySelectorAll(".fn").forEach(button => {
    button.setAttribute("aria-label", "Footnote " + button.textContent);
    button.setAttribute("aria-expanded", "false");
    button.onclick = () => {
      const note = button.nextElementSibling;
      const shown = note.classList.toggle("on");
      button.setAttribute("aria-expanded", shown);
      if (shown) note.scrollIntoView({block:"nearest", inline:"nearest"});
    };
  });
  fromHash();
})();
