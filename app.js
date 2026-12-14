import * as app from "https://cdn.jsdelivr.net/gh/vdunbar/research-network-test@ebdf9f5/01_top-level-categories.js";
import * as d3 from "https://cdn.skypack.dev/d3@7";
//import * as app from "./01_top-level-categories.js";

// Load data
//const dat = await d3.csv("../data/data.csv");
const dat = await d3.csv(
  "https://cdn.jsdelivr.net/gh/vdunbar/research-network-test@latest/data.csv",
);
//const updatedDat = topLevel.updateDat(dat);

function initServiceMap() {
  app.runApp(dat, "service-map");
}

if (document.readyState === "complete") {
  initServiceMap();
} else {
  window.addEventListener("load", initServiceMap);
}
