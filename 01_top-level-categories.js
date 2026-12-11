import * as d3 from "https://cdn.skypack.dev/d3@7";

// Get dimensions of the hard coded div in the html
const dims = document.getElementById("service-map").getBoundingClientRect();
// Define layout geometry once so everything stays aligned
const centerX = dims.width / 2;
const centerY = dims.height / 2;
const categoryRadius = 60;
const padding = 10;
const anchorRadius = Math.min(centerX, centerY) - categoryRadius - padding;

export function generateTopLevelCategories(dat) {
  // Create SVG container with matching coordinate space
  const svgContainer = d3
    .select("#service-map")
    .append("svg")
    .attr("id", "svg-container")
    .attr("width", dims.width)
    .attr("height", dims.height)
    .attr("viewBox", `0 0 ${dims.width} ${dims.height}`);

  // Create parent anchor circle
  svgContainer
    .append("circle")
    .attr("cx", centerX)
    .attr("cy", centerY)
    .attr("r", anchorRadius)
    .attr("id", "top-level-anchor");

  // Calculate coordinates and attach them directly to `dat`
  const angleStep = (2 * Math.PI) / dat.length;
  const startAngle = -Math.PI / 2; // Optional: starts the first circle at 12 o'clock instead of 3 o'clock

  dat.forEach((d, i) => {
    const angle = startAngle + i * angleStep;
    d.x = centerX + anchorRadius * Math.cos(angle);
    d.y = centerY + anchorRadius * Math.sin(angle);
  });

  // Create category groups bound directly to `dat`
  const svgTopLevelCategories = svgContainer
    .selectAll(".top-level-category")
    .data(dat)
    .join("g")
    .attr("class", "top-level-category")
    .attr("transform", (d) => `translate(${d.x}, ${d.y})`);

  // Append circles
  svgTopLevelCategories.append("circle").attr("r", categoryRadius);

  // Append wrapped HTML text via foreignObject (styled in style.css)
  const boxSize = categoryRadius * 1.6;

  svgTopLevelCategories
    .append("foreignObject")
    .attr("x", -boxSize / 2)
    .attr("y", -boxSize / 2)
    .attr("width", boxSize)
    .attr("height", boxSize)
    .append("xhtml:div")
    .attr("class", "top-level-category-label")
    .text((d) => d.researchLifeCycle);
}

export function animateTopLevelCategoris(dat) {
  const circleAnchorDims = document.getElementById("top-level-anchor").getBoundingClientRect();
  const svgContainerDims = document.getElementById("svg-container").getBoundingClientRect();
  const svgContainer = d3.select("#svg-container");
  console.log("circleAnchorDims", circleAnchorDims);
  console.log("svgContainerDims", svgContainerDims);
  svgContainer
    .append("line")
    .attr("id", "non-active-anchor")
    .attr("x1", circleAnchorDims.left - circleAnchorDims.width - padding)
    .attr("x2", circleAnchorDims.left - circleAnchorDims.width - padding)
    .attr("y1", circleAnchorDims.bottom - svgContainerDims.bottom)
    .attr("y2", circleAnchorDims.top - svgContainerDims.top)
    //.attr("stroke", "none")
    //.attr("opacity", 0)
    .attr("stroke-width", 2);
  // Get the lines coordinates to set position points when the 
  // animation happens
  const lineAnchor = document.getElementById("non-active-anchor").getBoundingClientRect();
  // Get equally spaced points along the line based on the length of the
  // dataset
    const lineAnchorScale = d3.scalePoint()
    .domain(d3.range(dat.length))
    .range([lineAnchor.bottom, lineAnchor.top])
    .padding(0);
  
    // ANIMATIONS
  
      // THIS WAS COPIED FROM 01 FILE IT SHOULD NOT NEED TO BE DUPLICATED!
    const angleStep = (2 * Math.PI) / dat.length;
    const startAngle = -Math.PI / 2; // Optional: starts the first circle at 12 o'clock instead of 3 o'clock
  
    dat.forEach((d, i) => {
      const angle = startAngle + i * angleStep;
      d.x = centerX + anchorRadius * Math.cos(angle);
      d.y = centerY + anchorRadius * Math.sin(angle);
    });
  
    // THIS IS NEW CONTENT
    // Set an active node
  let activeNode = null;
  // Get the top level categories
  const svgTopLevelCategories = d3.selectAll(".top-level-category");
  // Define on click behaviour
    svgTopLevelCategories.on("click", function (event) {
      event.stopPropagation();
  // If you click on the active node, run the reset function
      if (activeNode === this) {
        activeNode = null;
        resetAllGroups();
        return;
      }
  // define the active node
      activeNode = this;
      const x = +this.getAttribute("data-x");
      const y = +this.getAttribute("data-y");
  // reposition the active node to the centre
      d3.select(this)
        .transition()
        .duration("50")
        .attr("transform", `translate(${centerX}, ${centerY})`);
  // for anything not an active node in this class, move it to the left
  // and make it smaller
  
      svgTopLevelCategories
        .filter(function () {
          return this != activeNode;
        })
        .transition()
        .duration(250)
        .attr("transform", (d,i) => `translate(${lineAnchor.x - circleAnchorDims.width - padding}, ${lineAnchorScale(i)}) scale(0.5)`);
    });
  // function to reset the visual when the active node is selected
    function resetAllGroups() {
      svgTopLevelCategories
      .data(dat)
      .transition()
      .duration(250)
      .attr("transform", d => `translate(${d.x}, ${d.y}) scale(1)`)
    }
    d3.select("svg").on("click", function(){
      if(activeNode !== null){
        activeNode = null;
        resetAllGroups();
      }
    });
}