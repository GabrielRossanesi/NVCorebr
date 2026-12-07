const scale = 4.05;

export function coreLayerPosition(layer: number) {
  return { x: 98 + layer * 9, y: 169 + layer * 12 };
}

export function coreLayerTransform(layer: number) {
  const { x, y } = coreLayerPosition(layer);
  return `translate(${x} ${y}) scale(${scale})`;
}

const leftEdge = [0, 42.4, 22.1, 4.8] as const;
const rightEdge = [100, 0.2, 77.9, 38] as const;

function contact(
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  y: number,
  layer = 0,
) {
  // Mount the contact on the outer diagonal of the selected monogram layer.
  const position = coreLayerPosition(layer);
  const x = x1 + ((x2 - x1) * (y - y1)) / (y2 - y1);
  return { x: position.x + x * scale, y: position.y + y * scale };
}

export const coreConnections = [
  {
    name: "hub",
    edge: "bottom",
    origin: { x: 48, y: 105 },
    entry: contact(leftEdge, 11),
  },
  {
    name: "med",
    edge: "bottom",
    origin: { x: 590, y: 127 },
    entry: contact(rightEdge, 2.5),
  },
  {
    name: "solutions",
    edge: "top",
    origin: { x: 570, y: 465 },
    entry: contact(rightEdge, 32, 6),
  },
] as const;

export function coreConnectionPath(
  origin: { x: number; y: number },
  entry: { x: number; y: number },
) {
  return `M${origin.x} ${origin.y}V${entry.y}H${entry.x}`;
}

export function observeCoreConnections(diagram: Element) {
  const drawing = diagram.querySelector<SVGSVGElement>(".core-drawing");
  if (!drawing) return;
  const connections = coreConnections.flatMap(({ name, edge }) => {
    const node = diagram.querySelector(`.node-${name}`);
    const anchor = drawing.querySelector<SVGCircleElement>(
      `[data-core-anchor="${name}"]`,
    );
    const signal = drawing.querySelector(`[data-core-signal="${name}"]`);
    const arrival = signal?.querySelector("[data-signal-arrival]");
    if (!node || !anchor || !signal || !arrival) return [];
    return [
      {
        node,
        anchor,
        edge,
        arrival,
        paths: signal.querySelectorAll("[data-connection-path]"),
      },
    ];
  });

  let frame = 0;
  const update = () => {
    frame = 0;
    const screen = drawing.getScreenCTM();
    if (!screen) return;
    const toDrawing = screen.inverse();
    const positions = connections.map(({ node, anchor, edge }) => {
      const matrix = anchor.getScreenCTM();
      if (!matrix) return;
      const bounds = node.getBoundingClientRect();
      const origin = new DOMPoint(
        bounds.left + bounds.width / 2,
        edge === "bottom" ? bounds.bottom - 0.5 : bounds.top + 0.5,
      ).matrixTransform(toDrawing);
      const entry = new DOMPoint(
        anchor.cx.baseVal.value,
        anchor.cy.baseVal.value,
      )
        .matrixTransform(matrix)
        .matrixTransform(toDrawing);
      return { origin, entry };
    });
    connections.forEach(({ paths, arrival }, index) => {
      const position = positions[index];
      if (!position) return;
      const { origin, entry } = position;
      const path = coreConnectionPath(origin, entry);
      paths.forEach((element) => element.setAttribute("d", path));
      arrival.setAttribute("cx", String(entry.x));
      arrival.setAttribute("cy", String(entry.y));
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(drawing);
  connections.forEach(({ node }) => observer.observe(node));
  update();
  return {
    schedule,
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
