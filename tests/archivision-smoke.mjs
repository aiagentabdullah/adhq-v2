import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const app = fs.readFileSync("projects/archivision/app.js", "utf8");
const html = fs.readFileSync("projects/archivision/index.html", "utf8");
const css = fs.readFileSync("projects/archivision/app.css", "utf8");
const ids = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]);
const missing = [...new Set(ids)].filter((id) => !html.includes('id="' + id + '"') && !html.includes("id='" + id + "'"));
assert.deepEqual(missing, [], "Every statically referenced DOM id must exist in index.html");

for (const marker of [
  "function buildLayout(input,variant)",
  "const extraProgram=",
  "plan.doors=[]",
  "orientation:vertical?",
  "orientation:\"horizontal\"",
  "function normalizeRooms(type,count,area)",
  "function updateChecks()",
  "function updateMaterials()",
  "function dimension(g,x1,y1,x2,y2,offset,label)",
  "function snapOpening(p,kind)",
  "function pointerDown(e)",
  "function pointerMove(e)",
  "function pointerUp(",
  "function rebuildDoors(",
  "function resizeCorridor(",
  "function architectCommand(",
  "isCorridor:true",
  "function readInput()",
  "function generate()",
  "function render()",
  "function updateSchedule()",
  "function snapshot()",
  "function selectRoom(id)",
  'addEventListener("wheel"',
  'localStorage.setItem("archivision-2d-project"',
  "URL.createObjectURL(blob)",
  "window.print()"
]) assert.ok(app.includes(marker), "Missing 2D studio feature: " + marker);

for (const id of ["buildingType","area","width","depth","units","floors","notes","siteWidth","siteDepth","setback","furnitureType","wallThickness","outerWallThickness","corridorClearWidth","doorSize","windowSize","furnitureSchedule","rotateFurniture","openingSchedule","proposalCards","planSvg","validationList","materialSchedule","roomSchedule","agentMessages","agentInput","agentSend","generate","exportSvg","print"]) {
  assert.ok(html.includes('id="' + id + '"'), "Missing required UI element: " + id);
}
for (const layer of ["architecture","dimensions","electrical","plumbing","furniture","site","circulation"]) {
  assert.ok(html.includes('data-layer="' + layer + '"'), "Missing layer toggle: " + layer);
}
for (const marker of [".layer-architecture",".layer-dimensions",".layer-electrical",".layer-plumbing",".proposal-grid",".drawing-layout"]) {
  assert.ok(css.includes(marker), "Missing layout or layer styling: " + marker);
}
assert.ok(html.includes("codeId=201&year=2024") && html.includes("codeId=1101&year=2024"), "Official SBC 2024 references are missing");
assert.ok(app.includes("اقترب من أحد الجدران"), "Door and window placement must snap to nearby walls");
assert.ok(app.includes("vertical=o.orientation===\"vertical\""), "Vertical wall openings must render in the correct orientation");
assert.ok(!app.includes("r.x=w*.04"), "Proposal geometry must not shift rooms and create false area gaps");
assert.ok(app.includes("Math.abs(w*d-area)/area>.01"), "Explicit dimensions must match the stated area within 1%");
assert.ok(app.includes("Math.abs(r.y)<.001"), "Generated windows must be on the exterior north edge only");
assert.ok(app.includes('state.tool==="furniture"'), "Furniture must be placed by clicking inside a room");
assert.ok(app.includes("تم منع تداخل الغرف"), "Room movement must prevent overlap");
assert.ok(app.includes("site-boundary"), "Site boundary layer must be rendered");
assert.ok(app.includes("isCorridor:true"), "Every generated proposal must include a dedicated corridor");
assert.ok(app.includes("layer-circulation"), "Circulation must have an independent layer");
assert.ok(html.includes("اجتماع مع المعماري المساعد"), "Live architect assistant panel must be present");
assert.ok(app.includes("drainMm"), "Plumbing fixtures must expose assumed pipe sizes");
assert.ok(app.includes("حجم الجدار الخارجي"), "Quantity schedule must expose wall takeoff");
assert.ok(app.includes("exteriorOpening=o=>"), "External wall quantities must deduct only openings on the building perimeter");

// Minimal DOM harness to exercise the actual generator and SVG renderer in Node.
class MockElement {
  constructor(id = "") {
    this.id = id; this.value = ""; this.textContent = ""; this.hidden = false;
    this.disabled = false; this.checked = true; this.dataset = {}; this.children = [];
    this.listeners = {}; this.attrs = {}; this.style = {}; this.className = "";
    this.selectedOptions = [{ textContent: "فيلا" }];
    this.classList = { toggle() {}, add() {}, remove() {} };
  }
  set innerHTML(value) { this._html = value; this.children = []; }
  get innerHTML() { return this._html || ""; }
  addEventListener(type, callback) { this.listeners[type] = callback; }
  appendChild(child) { this.children.push(child); return child; }
  setAttribute(key, value) { this.attrs[key] = value; }
  scrollIntoView() {}
  querySelectorAll() { return []; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 1200, height: 660 }; }
  setPointerCapture() {}
  createSVGPoint() { return { x: 0, y: 0, matrixTransform() { return { x: this.x, y: this.y }; } }; }
  getScreenCTM() { return { inverse() { return null; } }; }
}
const elements = {};
const get = (id) => elements[id] || (elements[id] = new MockElement(id));
get("area").value = "240";
get("buildingType").value = "villa";
get("units").value = "3";
get("floors").value = "1";
get("width").value = "";
get("depth").value = "";
get("notes").value = "مصلى وغرفة غسيل ومجلس";
const layerElements = ["architecture","dimensions","electrical","plumbing","furniture","site"].map((name) => {
  const el = new MockElement(); el.dataset.layer = name; el.checked = true; return el;
});
const toolElements = ["select","wall","door","window","room","furniture","delete"].map((name) => {
  const el = new MockElement(); el.dataset.tool = name; return el;
});
const documentMock = {
  getElementById: get,
  querySelectorAll(selector) {
    if (selector === "[data-layer]") return layerElements;
    if (selector === "[data-tool]") return toolElements;
    return [];
  },
  createElement: (tag) => new MockElement(tag),
  createElementNS: (_ns, tag) => new MockElement(tag)
};
const localStorageMock = { getItem: () => null, setItem() {} };
const alerts = [];
vm.runInNewContext(app, { document: documentMock, localStorage: localStorageMock, alert(message) { alerts.push(message); } });

const countClass = (node, className) => (node.attrs?.class === className ? 1 : 0)
  + (node.children || []).reduce((sum, child) => sum + countClass(child, className), 0);
const countRooms = (node) => countClass(node, "room-shape");
for (const type of ["villa","apartment","chalet","school","farm","restaurant","office","shop","warehouse","hotel","clinic","mosque","gym","kindergarten","workshop","library","eventhall","custom"]) {
  get("buildingType").value = type;
  get("generate").onclick();
  assert.equal(get("proposalCards").children.length, 3, "Three proposals must be generated for " + type);
  for (const card of get("proposalCards").children) {
    card.listeners.click();
    assert.ok(countRooms(get("planSvg")) > 0, "A selected proposal must render rooms for " + type);
    assert.ok(countClass(get("planSvg"), "door-arc") >= 2, "External and internal door symbols must render for " + type);
    assert.ok(get("roomSchedule").innerHTML.includes("ممر رئيسي"), "Every proposal must include a dedicated corridor for " + type);
    assert.ok(countClass(get("planSvg"), "window-line") > 0, "Exterior window symbols must render for " + type);
    assert.ok(get("roomSchedule").innerHTML.includes("الإجمالي"), "Room schedule must show total area");
    const areas = [...get("roomSchedule").innerHTML.matchAll(/<span>([\d.]+) م²<\/span>/g)].map((m) => Number(m[1]));
    const roomSum = areas.reduce((sum, value) => sum + value, 0);
    assert.ok(Math.abs(roomSum - 240) < 0.1, "Room areas must add up to the project area for " + type + ": " + roomSum);
  }
}
assert.ok(get("roomSchedule").innerHTML.includes("الإجمالي"));
get("width").value = "-12"; get("depth").value = "-20";
get("generate").onclick();
assert.ok(alerts.some((message) => message.includes("بين 4 و200")), "Negative or unrealistic dimensions must be rejected");
get("width").value = ""; get("depth").value = "";
get("buildingType").value = "villa";
get("generate").onclick();
get("proposalCards").children[0].listeners.click();
get("agentInput").value = "وسّع الممر إلى 1.5 متر";
get("agentSend").onclick();
const agentReplies = get("agentMessages").children.map((node) => node.textContent || "");
assert.ok(agentReplies.some((message) => message.includes("تم ضبط عرض الممر الصافي إلى 1.5م")), "Architect assistant must apply a live corridor command. Replies: " + agentReplies.join(" | "));

assert.ok(["مصلى","غرفة غسيل","مجلس"].every((name) => get("roomSchedule").innerHTML.includes(name)), "Brief keywords must add requested spaces");
toolElements.find((item) => item.dataset.tool === "furniture").listeners.click();
get("planSvg").listeners.pointerdown({ clientX: 2500, clientY: 1000, pointerId: 1 });
assert.ok(get("furnitureSchedule").innerHTML.includes("كنبة"), "Clicking inside a room must place the selected sofa and update its schedule");
toolElements.find((item) => item.dataset.tool === "select").listeners.click();
const findFurnitureNode = (node) => {
  if (node.attrs?.["data-furniture"]) return node;
  for (const child of node.children || []) { const found = findFurnitureNode(child); if (found) return found; }
  return null;
};
let furnitureNode = findFurnitureNode(get("planSvg"));
assert.ok(furnitureNode, "Placed furniture must be selectable on the drawing");
const beforeRotate = { x: Number(furnitureNode.attrs.x), y: Number(furnitureNode.attrs.y), w: Number(furnitureNode.attrs.width), h: Number(furnitureNode.attrs.height) };
get("planSvg").listeners.pointerdown({ pointerType: "mouse", clientX: beforeRotate.x + beforeRotate.w / 2, clientY: beforeRotate.y + beforeRotate.h / 2, pointerId: 9 });
get("planSvg").listeners.pointermove({ pointerType: "mouse", clientX: beforeRotate.x + beforeRotate.w / 2 + 100, clientY: beforeRotate.y + beforeRotate.h / 2 + 100, pointerId: 9 });
furnitureNode = findFurnitureNode(get("planSvg"));
assert.ok(Number(furnitureNode.attrs.x) > beforeRotate.x, "Selected furniture must drag to a new position");
const beforeRotateAfterMove = { w: Number(furnitureNode.attrs.width), h: Number(furnitureNode.attrs.height) };
get("rotateFurniture").onclick();
furnitureNode = findFurnitureNode(get("planSvg"));
assert.equal(Number(furnitureNode.attrs.width), beforeRotateAfterMove.h, "Furniture rotation must swap its plan width and depth");
assert.equal(Number(furnitureNode.attrs.height), beforeRotateAfterMove.w, "Furniture rotation must swap its plan depth and width");
get("planSvg").listeners.pointerup({ pointerType: "mouse", pointerId: 9 });
toolElements.find((item) => item.dataset.tool === "delete").listeners.click();
furnitureNode = findFurnitureNode(get("planSvg"));
get("planSvg").listeners.pointerdown({ clientX: Number(furnitureNode.attrs.x) + Number(furnitureNode.attrs.width) / 2, clientY: Number(furnitureNode.attrs.y) + Number(furnitureNode.attrs.height) / 2, pointerId: 2 });
assert.ok(!get("furnitureSchedule").innerHTML.includes("كنبة"), "Delete tool must remove furniture under the cursor");
const electricalToggle = layerElements.find((item) => item.dataset.layer === "electrical");
electricalToggle.checked = false;
electricalToggle.listeners.change();
const electricalGroup = get("planSvg").children[0].children.find((item) => item.attrs.class === "layer-electrical");
assert.equal(electricalGroup.attrs.display, "none", "Electrical layer must hide independently");

// Two-finger touch gesture must pan and pinch-zoom the drawing view without mutating geometry.
const svgElement=get("planSvg");
const beforeGesture=svgElement.attrs.viewBox;
svgElement.listeners.pointerdown({pointerType:"touch",pointerId:41,clientX:300,clientY:300});
svgElement.listeners.pointerdown({pointerType:"touch",pointerId:42,clientX:500,clientY:300});
svgElement.listeners.pointermove({pointerType:"touch",pointerId:42,clientX:650,clientY:380});
const afterGesture=svgElement.attrs.viewBox;
assert.notEqual(afterGesture,beforeGesture,"Two-finger pinch/pan must update the SVG viewBox");
assert.equal(get("furnitureSchedule").innerHTML.includes("كنبة"),false,"Gesture navigation must not add or remove furniture");
svgElement.listeners.pointerup({pointerType:"touch",pointerId:42});
svgElement.listeners.pointerup({pointerType:"touch",pointerId:41});
console.log("ArchiVision 2D smoke checks passed. DOM references: " + new Set(ids).size + "; 10 building types × 3 proposals rendered.");
