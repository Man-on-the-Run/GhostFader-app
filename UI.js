const MIDIOutputsList = document.getElementById("MIDIOutputsList");

// BUTTONS //
const modulationButton = document.getElementById("modulationButton");
const expressionButton = document.getElementById("expressionButton");

const ccSelectButtons = [modulationButton, expressionButton];

ccSelectButtons.forEach(function (button) {
  button.addEventListener("click", function (e) {
    this.classList.toggle("selected");
    const parent = this.closest(".button");
    const led = parent.querySelector(".button-led");
    led.classList.toggle("selected");
    const controller = parseInt(this.dataset.controller);
    setSelectedControllers(controller);
  });
});

// PAD //
const pad = document.getElementById("pad");
let padHeight;
padHeight = pad.getBoundingClientRect().height;
let ccValueZone;
ccValueZone = padHeight / 127;
const ccValuesBar = document.getElementById("ccValuesBar");

// CANVAS //
const canvasContainer = document.getElementById("canvasContainer");
const canvasDisplay = document.getElementById("canvasDisplay");
const canvasDisplayHeight = canvasDisplay.getBoundingClientRect().height;
const canvasDisplayInitialWidth = canvasDisplay.getBoundingClientRect().width;
const canvasDisplayZones = canvasDisplayHeight / 127;
console.log("cnavasDisplayZones; ", canvasDisplayZones);
// const ctx = canvasDisplay.getContext("2d");
const ctx = canvasDisplay.getContext("2d", { willReadFrequently: true });
let canvasX = 0;

// SIDEBAR LOOP //
for (let i = 127; i >= 0; i--) {
  if (i === 0) {
    break;
  }
  const ccvalueSpan = document.createElement("span");
  ccvalueSpan.dataset.value = i; // Store the "hidden" value here
  ccvalueSpan.classList.add("cc-value-span");

  // Use display: block or flex so height is actually applied
  ccvalueSpan.style.display = "block";
  ccvalueSpan.style.height = `${ccValueZone}px`;
  ccvalueSpan.style.fontSize = "10px";
  ccvalueSpan.style.fontFamily = "monospace";

  // Label every 16th value (0, 16, 32... 112, 127)
  // Or use (i % 10 === 0) for decimals
  if (i % 16 === 0 || i === 127) {
    ccvalueSpan.textContent = i;
    ccvalueSpan.style.borderTop = "1px solid grey"; // Visual tick mark
  }

  ccValuesBar.appendChild(ccvalueSpan);
}

const ccValueSpans = document.querySelectorAll(".cc-value-span");

function createOuputsList(outputs) {
  console.log(outputs);
  outputs.forEach(function (output) {
    console.log(output);
    const li = document.createElement("li");
    li.classList.add("list-element");
    li.id = output.id;
    const nameSpan = document.createElement("span");
    nameSpan.textContent = output.name;
    const manufacturerSpan = document.createElement("span");
    manufacturerSpan.textContent = output.manufacturer || "-";
    li.append(nameSpan, manufacturerSpan);
    MIDIOutputsList.appendChild(li);
    li.addEventListener("click", function (e) {
      const currentSelectedElement = MIDIOutputsList.querySelector(".selected");
      if (currentSelectedElement) {
        currentSelectedElement.classList.remove("selected");
      }
      this.classList.add("selected");
      setSelectedOutput(this.id);
    });
  });
}

// MAIN //
let listWidth;
let bar;
let barInitialBottomYPosition;
let barInitialTopYPosition;
let initialCursorYPosition;
pad.addEventListener("pointerdown", (e) => {
  padHeight = pad.getBoundingClientRect().height;
  console.log(padHeight);
  ccValueZone = padHeight / 127;
  console.log(ccValueZone);
  // This "locks" the pointer to the element
  pad.setPointerCapture(e.pointerId);
  pad.addEventListener("pointermove", logPointerCoords);
  pad.addEventListener("pointerup", (e) => {
    let bars = Array.from(document.getElementsByClassName("bar"));
    bars.forEach(function (bar) {
      bar.remove();
    });
    pad.releasePointerCapture(e.pointerId);
    pad.removeEventListener("pointermove", logPointerCoords);
    ctx.clearRect(0, 0, canvasDisplay.width, canvasDisplay.height);
    canvasContainer.scrollLeft = 0;
    canvasX = 0;
    // pad.addEventListener("pointercancel", (e) => {});
    ccValueSpans.forEach(function (span) {
      span.style.color = "#eee";
      span.style.borderColor = "grey";
    });
    canvasDisplay.width = canvasDisplayInitialWidth; // ...
  });
  listWidth = MIDIOutputsList.getBoundingClientRect().width;
  bar = document.createElement("div");
  bar.classList.add("bar");
  // bar.style.bottom = padHeight - e.pageY + "px";
  initialCursorYPosition = padHeight - e.pageY;
  bar.style.bottom = initialCursorYPosition + "px";
  bar.style.left = e.pageX - listWidth + "px";
  // bar.style.width = 10 + "px";
  // bar.style.height = 10 + "px";
  pad.appendChild(bar);
  barInitialBottomYPosition = padHeight - bar.getBoundingClientRect().bottom;
  barInitialTopYPosition = padHeight - bar.getBoundingClientRect().top;
  console.log("barInitialBottomYPosition", barInitialBottomYPosition);
  console.log("barInitialTopYPosition", barInitialTopYPosition);
  console.log("INITIAL CURSOR Y POSITION: ", initialCursorYPosition);
});

function logPointerCoords(e) {
  const cursorYPosition = padHeight - e.pageY; // Reversed Y Position from Bottom to Top //
  if (cursorYPosition >= padHeight || cursorYPosition <= 0) {
    console.log("END !!!");
    return;
  }
  const ccValue = (cursorYPosition / ccValueZone).toFixed();
  if (cursorYPosition <= barInitialBottomYPosition) {
    console.log("%c0 POINT CROSSED", "color: red");
    console.log("CURSOR Y POSITION:", cursorYPosition);
    console.log("PAGE Y: ", e.pageY);
    console.log(
      "CURSOR POSITION RELATIVE TO BAR: ",
      Math.abs(cursorYPosition - barInitialBottomYPosition),
    );
    // TODO: //
    bar.style.top = padHeight - barInitialTopYPosition + "px";
    // bar.style.bottom = padHeight - cursorYPosition + "px";
    bar.style.height =
      Math.abs(cursorYPosition - barInitialBottomYPosition) + "px";
  } else {
    // console.log("CURSOR Y POSITION:", cursorYPosition);
    // console.log("CC VALUE ZONE: ", (cursorYPosition / ccValueZone).toFixed());
    // console.log("CC VALUE ZONE: ", ccValue);
    bar.style.top = padHeight - cursorYPosition + "px";
    bar.style.height = "";
  }
  // bar.style.width = "6ch"; // ...
  bar.style.width = "150px";
  bar.textContent = ccValue;
  // console.log("CC VALUE ZONE: ", ccValue);

  drawOnCanvas(canvasX, canvasDisplayHeight / 2 - ccValue / canvasDisplayZones);
  if (canvasX > canvasDisplay.width) {
    expandCanvas(canvasX);
    canvasContainer.scrollLeft = canvasX - canvasContainer.clientWidth;
  }

  //
  canvasX++;
  if (selectedOutput) {
    selectedControllers.forEach(function (controller) {
      console.log("CC NUMBER: ", controller);
      sendMIDIControlChange(selectedOutput, controller, ccValue);
      if (controller === 1) {
        console.log("MODULATION MESSGAE");
      } else if (controller === 11) {
        console.log("EXPRESSION MESSAGE");
      }
      console.log("MIDI MESSAGE: ", [176, controller, ccValue]);
      console.log("%c----------------", "color: red");
    });
  }

  //
  //
  const index = 127 - ccValue;
  const currentSpan = ccValueSpans[index];

  // ...just update the one at that specific index!
  if (currentSpan && currentSpan.textContent) {
    ccValueSpans.forEach(function (span) {
      span.style.color = "#eee";
      span.style.borderColor = "grey";
    });
    currentSpan.style.color = "yellow";
    currentSpan.style.borderColor = "yellow";
  }
}

// CANVAS //
function drawOnCanvas(x, y) {
  // Set the shadow "glow" effect
  ctx.shadowBlur = 15;
  ctx.shadowColor = "cyan"; // Or 'rgba(0,0,0,0.5)' for a traditional shadow
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  //
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, Math.PI * 2);
  ctx.fillStyle = "cyan"; // 3. Pick your paint color
  ctx.fill();
}

function expandCanvas(newWidth) {
  // 1. Create a temporary 'snapshot' of the current drawing
  const tempImage = ctx.getImageData(
    0,
    0,
    canvasDisplay.width,
    canvasDisplay.height,
  );

  // 2. Resize (this wipes the canvas clean)
  canvasDisplay.width = newWidth;

  // 3. Put the drawing back
  ctx.putImageData(tempImage, 0, 0);
}
