import * as d3 from "https://cdn.skypack.dev/d3@7";
import * as topLevel from "https://cdn.jsdelivr.net/gh/vdunbar/research-network-test@337513d/01_top-level-categories.js";
//import * as topLevel from "./01_top-level-categories.js";
//import * as topLevel from "https://cdn.jsdelivr.net/gh/vdunbar/research-network-test@e3afc30/01_top-level-categories.js";


// Load data
//const dat = await d3.csv("../data/data.csv");
const dat = await d3.csv("https://cdn.jsdelivr.net/gh/vdunbar/research-network-test@latest/data.csv");

function initServiceMap() {
// Get dimensions of the hard coded div in the html
const dims = document.getElementById("service-map").getBoundingClientRect();
// Define layout geometry once so everything stays aligned
const centerX = dims.width / 2;
const centerY = dims.height / 2;
const categoryRadius = 60;
const padding = 10;
const anchorRadius = Math.min(centerX, centerY) - categoryRadius - padding;

// Create top level categories
topLevel.generateTopLevelCategories(dat);
// Animcate top level categories
topLevel.animateTopLevelCategoris(dat);
}

if (document.readyState === "complete") {
  initServiceMap();
} else {
  window.addEventListener("load", initServiceMap);
}