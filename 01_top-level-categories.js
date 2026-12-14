import * as d3 from "https://cdn.skypack.dev/d3@7";

export function runApp(data, div) {
  function getDimsSvg(obj) {
    const objDims = d3.select(obj).node().getBBox();
    return objDims;
  }

  function getDimsHtml(obj) {
    const objDims = document.getElementById(obj).getBoundingClientRect();
    return objDims;
  }

  const serviceMapDims = getDimsHtml(div); // Get dimensions of the hard coded div in the html
  const serviceMapSquare = Math.min(serviceMapDims.width, serviceMapDims.width);
  const serviceMapCentre = serviceMapSquare / 2; // Find the centre point
  const topLevelCategoryRadius = (serviceMapCentre * 2) / data.length; // Calculate the radius for topLevelCategory radius
  const padding = 5; // Add some breathing room between top level categories
  const topLevelAnchorRadius =
    serviceMapCentre - topLevelCategoryRadius - padding; // Radius for the anchor so that the top level categories don't go beyond the 'walls' of the service map

  const coordsList = {
    serviceMapDims,
    serviceMapCentre,
    topLevelCategoryRadius,
    topLevelAnchorRadius,
  };

  const angleStep = (2 * Math.PI) / data.length; // number of radians
  const startAngle = -Math.PI / 2; // Starts the first circle at 12 instead of 3

  // Do the math for each point and store the centre point of each top level category in our data
  data.forEach((d, i) => {
    const angle = startAngle + i * angleStep;
    d.topLevelx =
      coordsList.serviceMapCentre +
      coordsList.topLevelAnchorRadius * Math.cos(angle);
    d.topLevely =
      coordsList.serviceMapCentre +
      coordsList.topLevelAnchorRadius * Math.sin(angle);
  });
  ////////////////
  const svgContainer = d3
    .select("#service-map")
    .append("svg")
    .attr("id", "svg-container")
    .attr("width", coordsList.serviceMapCentre)
    .attr("height", coordsList.serviceMapCentre)
    .attr(
      "viewBox",
      `0 0 ${coordsList.serviceMapDims.width} ${coordsList.serviceMapDims.height}`,
    );

  // Attach the top level anchoring cirlce
  svgContainer
    .append("circle")
    .attr("cx", coordsList.serviceMapCentre)
    .attr("cy", coordsList.serviceMapCentre)
    .attr("r", coordsList.topLevelAnchorRadius)
    .attr("id", "top-level-anchor");

  // Create category groups bound directly to `dat`
  const svgTopLevelCategories = svgContainer
    .selectAll(".top-level-category")
    .data(data)
    .join("g")
    .attr("class", "top-level-category")
    .attr("transform", (d) => `translate(${d.topLevelx}, ${d.topLevely})`);

  // Append circles
  svgTopLevelCategories
    .append("circle")
    .attr("r", coordsList.topLevelCategoryRadius)
    .attr("class", "top-level-circle");

  // Append wrapped HTML text via foreignObject
  const boxSize = coordsList.topLevelCategoryRadius * 1.6;

  svgTopLevelCategories
    .append("foreignObject")
    .attr("x", -boxSize / 2)
    .attr("y", -boxSize / 2)
    .attr("width", boxSize)
    .attr("height", boxSize)
    .append("xhtml:div")
    .attr("class", "top-level-category-label")
    .text((d) => d.researchLifeCycle);

  const topLevelAnchorDims = getDimsSvg("#top-level-anchor");
  const svgContainerDims = getDimsSvg("#svg-container");
  const lineAnchorScale = d3
    .scalePoint()
    .domain(d3.range(data.length - 1))
    .range([
      svgContainerDims.height - topLevelAnchorDims.height,
      topLevelAnchorDims.height,
    ])
    .padding(0);
  ////////////////////////

  let activeNode = null;
  // Get the top level categories
  //const svgTopLevelCategories = d3.selectAll(".top-level-category");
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
      .duration("200")
      .attr(
        "transform",
        `translate(${coordsList.serviceMapCentre - coordsList.topLevelCategoryRadius * 0.7}, ${coordsList.serviceMapCentre})`,
      );
    // for anything not an active node in this class, move it to the left
    // and make it smaller
    svgTopLevelCategories
      .filter(function () {
        return this != activeNode;
      })
      .transition()
      .delay((d, i) => i * 25) // Stagger each transition by 100ms
      .duration(600)
      .ease(d3.easeCubicInOut)
      .attr(
        "transform",
        (d, i) =>
          `translate(${topLevelAnchorDims.x}, ${lineAnchorScale(i)}) scale(0.4)`,
      );

    // BUILD SIDE BOX
    // 1. Define your existing box dimensions
    const boxX =
      coordsList.serviceMapCentre + coordsList.topLevelCategoryRadius;
    const boxY = coordsList.serviceMapCentre - coordsList.topLevelAnchorRadius;
    const boxW = serviceMapSquare / 2 - coordsList.topLevelAnchorRadius / 2;
    const boxH = coordsList.topLevelAnchorRadius * 2;

    // 2. Define the speech bubble arrow dimensions (adjust to taste)
    const arrowWidth = 16; // How far left the tip sticks out
    const arrowHeight = 22; // Total vertical height of the triangle base
    const midY = boxY + boxH / 2;

    // 3. Build the SVG path string (starts top-left, goes clockwise, adds pointer on left edge)
    const bubblePath = `
            M ${boxX},${boxY}
            H ${boxX + boxW}
            V ${boxY + boxH}
            H ${boxX}
            V ${midY + arrowHeight / 2}
            L ${boxX - arrowWidth},${midY}
            L ${boxX},${midY - arrowHeight / 2}
            Z
          `;
    // IF STATEMENT HERE. IF ID (CHANGE TO ID) EXISTS, DO NOTHING, ELSE
    // CREATE THE SVG PATH. AT THE END, UPDATE THE REMOVE TO REMOVE THE ID
    // 4. Append the path instead of a rect

    if (d3.select("#sub-topic-container").empty()) {
      svgContainer
        .append("path")
        .attr("id", "sub-topic-container")
        .attr("d", bubblePath)
        .attr("fill", "none")
        .attr("stroke", "#3498db")
        .attr("stroke-width", 2)

        // Hide the path immediately
        .each(function () {
          const length = this.getTotalLength();

          d3.select(this)
            .attr("stroke-dasharray", length)
            .attr("stroke-dashoffset", length);
        })

        // Animate the drawing
        .transition()
        .delay(300)
        .duration(800)
        .ease(d3.easeLinear)
        .attr("stroke-dashoffset", 0);
    }

    // CONTROLS MOUSE OVER ON MINIMIZED TOP LEVEL
    svgTopLevelCategories
      .on("mouseenter", function (event, d) {
        // 1. Do nothing if this is the currently active element
        if (!activeNode || this === activeNode) return;
        const nonActiveNodes = svgTopLevelCategories
          .filter(function () {
            return this !== activeNode;
          })
          .nodes();

        const filteredIndex = nonActiveNodes.indexOf(this);
        // 2. Rescale the hovered non-active element
        d3.select(this)
          .transition()
          .duration(350)
          .attr(
            "transform",
            (d, i) =>
              `translate(${topLevelAnchorDims.x}, ${lineAnchorScale(filteredIndex)}) scale(0.6)`,
          );
      })

      .on("mouseleave", function (event, d) {
        if (!activeNode || this === activeNode) return;
        const nonActiveNodes = svgTopLevelCategories
          .filter(function () {
            return this !== activeNode;
          })
          .nodes();

        const filteredIndex = nonActiveNodes.indexOf(this);
        d3.select(this)
          .transition()
          .duration(350)
          .attr(
            "transform",
            (d, i) =>
              `translate(${topLevelAnchorDims.x}, ${lineAnchorScale(filteredIndex)}) scale(0.4)`,
          );
      });
  });

  // function to reset the visual when the active node is selected
  function resetAllGroups() {
    svgTopLevelCategories
      .data(data)
      .transition()
      .duration(1000)
      .attr(
        "transform",
        (d) => `translate(${d.topLevelx}, ${d.topLevely}) scale(1)`,
      );
    d3.selectAll("#sub-topic-container").remove();
  }

  d3.select("svg").on("click", function () {
    if (activeNode !== null) {
      activeNode = null;
      resetAllGroups();
    }
  });
}
