// Use the same terrain generator as the opening experiment.
const script = document.createElement("script");
script.src = new URL("world.js", document.currentScript.src);
script.onload = () => {
  const canvas = document.querySelector("#minecraft canvas");
  iso(canvas.getContext("2d"), canvas.width, canvas.height, good(),
    { rivers: true, paint: true, trees: true, village: true });
};
document.head.append(script);
