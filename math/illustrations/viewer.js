import { Board, clamp, fmt, mod, mix } from "./drawing.js?v=1";

import { solids } from "./solids.js";

const chapters = {
  logic: "foundations", sets: "foundations", systems: "foundations",
  integers: "algebra", linear: "algebra", structures: "algebra",
  geometry: "geometry", topology: "geometry", manifolds: "geometry",
  calculus: "analysis", real: "analysis", complex: "analysis",
  counting: "combinatorics", graphs: "combinatorics",
  probability: "probability", statistics: "probability",
  equations: "applied", optimization: "applied", numerical: "applied",
};
const radians = Math.PI / 180;

function element(tag, css, content) {
  const node = document.createElement(tag);
  if (css) node.className = css;
  if (content) node.textContent = content;
  return node;
}

function rangeControl(label, id, min, max, value, step) {
  const wrapper = element("div", "illustration-range");
  const name = element("label", "", label);
  name.htmlFor = id;
  const display = element("span", "illustration-value");
  display.setAttribute("aria-hidden", "true");
  const input = element("input");
  Object.assign(input, { id, type: "range", min, max, step, value });
  wrapper.append(name, display, input);
  return { wrapper, display, input };
}

function viewControls(id, canvas, controls, camera, schedule) {
  const angle = rangeControl("视角", id + "-angle", -180, 180, 0, 1);
  angle.wrapper.classList.add("illustration-angle");
  controls.append(angle.wrapper);
  function updateAngle() {
    angle.display.textContent = angle.input.value + "°";
    angle.input.setAttribute("aria-valuetext", angle.input.value + " 度");
    camera.yaw = (-37 + Number(angle.input.value)) * radians;
    schedule();
  }
  angle.input.addEventListener("input", updateAngle);
  updateAngle();

  let drag;
  canvas.addEventListener("pointerdown", event => {
    if (drag || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const value = Number(angle.input.value) + (event.clientX - drag.x) * 0.8;
    angle.input.value = Math.round(mod(value + 180, 360) - 180);
    const tilt = controls.querySelector("#solid-tilt");
    const nextTilt = camera.tilt + (event.clientY - drag.y) * 0.009;
    if (tilt) {
      tilt.value = Math.round(nextTilt/radians);
      tilt.dispatchEvent(new Event("input"));
    } else camera.tilt = clamp(nextTilt, 0.17, 1.3);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    updateAngle();
  });
  canvas.addEventListener("lostpointercapture", () => { drag = undefined; });
}

function mount(entry, model, feature=false) {
  const id = feature ? "solid" : "illustration-" + entry.querySelector("h2").id;
  const figure = element("figure", "illustration");
  const caption = element("figcaption");
  const title = element("strong", "", model.title);
  title.id = id + "-title";
  const dimension = element("span", "illustration-dimension", model.spatial ? "3D · 拖动旋转" : "2D");
  caption.append(title, dimension);

  const canvas = element("canvas", "illustration-canvas");
  if (!canvas.getContext("2d")) return;
  canvas.classList.toggle("illustration-spatial", model.spatial);
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-labelledby", title.id);
  const note = element("p", "illustration-note", model.caption);
  note.id = id + "-note";
  const result = element("p", "illustration-result");
  result.id = id + "-result";
  canvas.setAttribute("aria-describedby", note.id + " " + result.id);

  const controls = element("div", "illustration-controls");
  const play = element("button", "illustration-play", "播放");
  play.type = "button";
  const parameter = rangeControl(model.parameter, id + "-param", model.min, model.max, model.value, model.step);
  controls.append(play, parameter.wrapper);
  figure.append(caption, canvas, controls, result, note);
  if (feature) {
    figure.id = id;
    figure.classList.add("solid");
    entry.after(figure);
    const link = element("a", "solid-anchor", "三维探索");
    link.href = "#solid";
    entry.querySelector("b").after(link);
  } else entry.append(figure);

  const camera = { yaw: -37 * radians, tilt: 0.55 };
  let nextDraw = 0;
  let animation;
  let lastValue;

  function draw() {
    nextDraw = 0;
    const value = parameter.input.valueAsNumber;
    const board = new Board(canvas, model.spatial, feature ? {height:330} : {});
    result.textContent = model.draw(board, value, camera);
    parameter.display.textContent = fmt(value, 4);
    lastValue = value;
  }
  function scheduleDraw() {
    if (!nextDraw) nextDraw = requestAnimationFrame(draw);
  }

  function pause() {
    if (animation) cancelAnimationFrame(animation.frame);
    animation = undefined;
    play.textContent = "播放";
  }

  function tick(now) {
    const progress = Math.min(1, (now - animation.time) / animation.duration);
    const position = mix(animation.start, model.max, progress);
    const index = Math.round((position - model.min) / model.step);
    parameter.input.value = clamp(model.min + index * model.step, model.min, model.max);
    if (parameter.input.valueAsNumber !== lastValue) scheduleDraw();
    if (progress < 1) animation.frame = requestAnimationFrame(tick);
    else pause();
  }

  play.addEventListener("click", () => {
    if (animation) {
      pause();
      return;
    }
    const start = parameter.input.valueAsNumber >= model.max ? model.min : parameter.input.valueAsNumber;
    const duration = Math.max(1800, 7200 * (model.max - start) / (model.max - model.min));
    animation = { start, duration, time: performance.now(), frame: requestAnimationFrame(tick) };
    play.textContent = "暂停";
  });
  parameter.input.addEventListener("input", () => {
    pause();
    scheduleDraw();
  });

  const size = new ResizeObserver(scheduleDraw);
  size.observe(canvas);
  const visibility = new IntersectionObserver(([state]) => {
    if (!state.isIntersecting) pause();
  });
  visibility.observe(figure);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  if (model.spatial) viewControls(id, canvas, controls, camera, scheduleDraw);
  if (feature) {
    const reset = element("button","solid-reset","复位");
    reset.type = "button";
    const zoom = rangeControl("缩放", "solid-zoom", .7, 1.8, 1, .05);
    const tilt = rangeControl("俯仰", "solid-tilt", -80, 90, 32, 1);
    const angle = controls.querySelector("#solid-angle");
    const refresh=()=>{
      camera.zoom=zoom.input.valueAsNumber;
      camera.tilt=tilt.input.valueAsNumber*radians;
      tilt.display.textContent=tilt.input.value+"°";
      zoom.display.textContent=Math.round(camera.zoom*100)+"%";
      scheduleDraw();
    };
    zoom.wrapper.classList.add("illustration-angle");
    tilt.wrapper.classList.add("illustration-angle");
    controls.insertBefore(reset,angle.closest(".illustration-range"));
    controls.append(tilt.wrapper,zoom.wrapper);
    for(const item of [zoom,tilt]) item.input.addEventListener("input",refresh);
    reset.onclick=()=>{
      pause();
      angle.value=0; zoom.input.value=1; tilt.input.value=32;
      parameter.input.value=model.value;
      angle.dispatchEvent(new Event("input")); refresh();
    };
    refresh();
  }
  scheduleDraw();
}

const current = document.querySelector(".reading aside a[aria-current=page]");
const name = current?.getAttribute("href").replace(".html", "");
if (name && Object.hasOwn(chapters, name)) {
  const { illustrations } = await import("./" + chapters[name] + ".js?v=1");
  const requested = document.getElementById(location.hash.slice(1));
  const stickToAnchor = requested?.closest(".entry") && Math.abs(requested.getBoundingClientRect().top) < 170;
  mount(document.querySelector(".in-chapter"), solids[name], true);
  if (location.hash === "#solid") document.getElementById("solid").scrollIntoView({block:"start"});
  for (const entry of document.querySelectorAll(".entry")) {
    const id = entry.querySelector("h2").id;
    const model = illustrations[name][id];
    if (model) mount(entry, model);
  }
  if (stickToAnchor) requested.scrollIntoView({ block: "start" });
}
