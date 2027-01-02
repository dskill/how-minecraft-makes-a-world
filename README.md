# What if? · An interactive science book

What if you had to build a planet while someone was already walking across it? What if you took a six-year trip and came home ten years later?

This illustrated book is for curious kids and adults. Each chapter starts with a question, gives you a prediction to make, then hands you the controls. Change one letter in a world seed. Speed up a spaceship. See which parts of your prediction survive.

Inspired by Randall Munroe’s *What If?*, this is an independent educational project with original explanations and interactive experiments.

**[Read the interactive book](https://dskill.github.io/interactive-book-inspired-by-what-if/)**

## Inside the book

| Chapter | Try it |
| --- | --- |
| [01 · How Minecraft makes a world](https://dskill.github.io/interactive-book-inspired-by-what-if/chapters/minecraft/) | Turn a row of random spikes into rolling hills, carve a river and grow a village one building at a time. |
| [02 · How to come home younger than your twin](https://dskill.github.io/interactive-book-inspired-by-what-if/chapters/time/) | Follow a pulse of light between mirrors, compare two clocks and plan a round trip to the stars. |

Each chapter has 17 illustrated slides. Swipe, use the arrow keys or tap **Next**. Tap a red footnote number for the maths, a caveat or an update on the birthday cake.

## Run locally

The book uses plain HTML, CSS and JavaScript. From the repository root, run `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). GitHub Pages can serve the same files directly. There’s no build step.

## Write a chapter

Start with a question a reader can picture. Give them something to change, show what happens and come back to the question at the end. Explain where the model simplifies the real world.

1. Copy [the starter](chapters/starter/) into a new folder such as `chapters/long-seconds/`. The starter stays off the contents page.
2. Edit its `index.html`. Give each slide a stable, unique section ID and an `h1` or `h2`. Put the story in `.t` and the experiment in `.p`. Keep chapter-specific scripts and assets in the same folder.
3. Add an entry to [chapters.js](chapters.js) in reading order. The slug must match the folder name.

```js
{
  slug: "long-seconds",
  title: "How long is a minute?",
  question: "What if every second lasted twice as long?",
  color: "#ffe27a"
}
```

For a custom illustration, add `image: "cover.svg"` or use `cover: "cover.js"` to draw the cover with JavaScript.

The [reader](reader.js) handles navigation, progress, footnotes and slide links. Test the contents page, the transition from the preceding chapter and a direct link such as `chapters/long-seconds/#lunch` on a phone and a desktop. Keep the original Minecraft bookmark redirects in [index.html](index.html).
