# What if?

A static collection of illustrated, interactive chapters. Serve the repository root with GitHub Pages or run `python3 -m http.server 8000` and open http://localhost:8000/. No build step.

## Add a chapter

1. Copy `chapters/starter/` to a new folder such as `chapters/time/`. The starter stays off the homepage.
2. Edit its index.html. Give each slide a unique, stable section ID and an h1 or h2. Put prose in .t and any HTML, SVG, canvas or controls in .p. Keep custom scripts and assets alongside the chapter.
3. Add an entry to the array in chapters.js in reading order.

```js
{
  slug: "time",
  title: "How long is a minute?",
  question: "What if every second lasted twice as long?",
  color: "#ffe27a"
}
```

Optionally add `image: "cover.svg"` for a local illustration, or `cover: "cover.js"` for a script that draws on the chapter card's canvas. Use a unique lowercase, hyphenated folder name. Check the homepage, the previous chapter’s final slide, and a direct link like `chapters/time/#lunch`.

The shared reader handles slide links, swiping, keyboard navigation, progress, chapter transitions and footnotes. The root page forwards the original Minecraft fragments to their new URLs. Keep that mapping when adding chapters.
