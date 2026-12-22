const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("Missing #app element");

const title = document.createElement("h1");
title.textContent = "algoarena";

const tagline = document.createElement("p");
tagline.textContent = "Algorithms enter, one wins.";

app.append(title, tagline);
