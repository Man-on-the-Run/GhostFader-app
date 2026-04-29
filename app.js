let midi = null;
let outputs = [];
let selectedOutput = null;
let selectedControllers = new Set();
navigator.requestMIDIAccess().then(onMIDIAccessGranted, onMIDIAccessDenied);

function onMIDIAccessGranted(midiAccess) {
  midi = midiAccess;
  console.log("MIDI: ", midi);
  console.log("MIDI Outputs: ", midi.outputs);

  for (let entry of midi.outputs) {
    const output = entry[1];
    console.log(output.name);
    outputs.push(output);
  }
  createOuputsList(outputs);
}

function setSelectedOutput(outputID) {
  selectedOutput = midi.outputs.get(outputID);
  console.log("SELECTED OUTPUT: ", selectedOutput);
}

function setSelectedControllers(controller) {
  if (selectedControllers.has(controller)) {
    selectedControllers.delete(controller);
  } else {
    selectedControllers.add(controller);
  }
  console.log(selectedControllers);
}

function sendMIDIControlChange(output, controller, value) {
  output.send([176, controller, value]);
}

function onMIDIAccessDenied() {
  console.log("Access Denied !!!");
}
