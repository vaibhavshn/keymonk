// Keymonk's site. The page listens for its own shortcuts the way Keymonk does, and everything
// that can be pressed can also be clicked. Nothing you type leaves this page.
{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)]
const root = document.documentElement
const svg = n => `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${n}"/></svg>`
const WORDS = { ctrl: "Control", alt: "Option", shift: "Shift", cmd: "Command" }
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const cap = k => WORDS[k] ? svg(k) : esc(k.length === 1 ? k.toUpperCase() : k)
const words = ks => ks.map(k => WORDS[k] || k[0].toUpperCase() + k.slice(1)).join(" ")
const combo = ks => `<span class="combo" role="img" aria-label="${esc(words(ks))}">${ks.map(k => `<kbd>${cap(k)}</kbd>`).join("")}</span>`
for (const el of $$(".combo[data-k]")) el.outerHTML = combo(el.dataset.k.split(" "))

// ---- the keyboard ----
const ACTS = { KeyD: ["night", "moon"], KeyT: ["terminal", "terminal"], KeyW: ["work", "app-window"], KeyK: ["leader", "keyboard"], KeyC: ["again", "folder"] }
// The leader key is Option K. The others are Control Option and a letter.
const heldFor = code => code === "KeyK" ? ["alt"] : ["ctrl", "alt"]
const letters = s => [...s].map(c => ["Key" + c, c])
const ROWS = [
  [["Backquote", "`"], ..."1234567890".split("").map(n => ["Digit" + n, n]), ["Minus", "-"], ["Equal", "="], ["Backspace", "delete", 8, "r"]],
  [["Tab", "tab", 6], ...letters("QWERTYUIOP"), ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 6]],
  [["CapsLock", "caps lock", 7], ...letters("ASDFGHJKL"), ["Semicolon", ";"], ["Quote", "'"], ["Enter", "return", 9, "r"]],
  [["ShiftLeft", "shift", 9], ...letters("ZXCVBNM"), ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "shift", 11, "r"]],
  [["Fn", "fn", 4], ["ControlLeft", "ctrl", 4], ["AltLeft", "alt", 4], ["MetaLeft", "cmd", 5], ["Space", "", 22], ["MetaRight", "cmd", 5], ["AltRight", "alt", 4], ["ArrowLeft", "‹", 4], ["ArrowDown", "⌄", 4], ["ArrowRight", "›", 4]],
]
const board = $("#keyboard")
board.innerHTML = ROWS.flat().map(([code, label, w = 4, side]) => {
  const act = ACTS[code], hold = code === "ControlLeft" || code === "AltLeft", sym = WORDS[label]
  const cls = ["key", act && "act", hold && "mod", label.length > 1 && (!sym || label === "shift") && "word", side].filter(Boolean).join(" ")
  const inner = act ? svg(act[1]) + `<span>${label}</span>` : sym && label !== "shift" ? svg(label) : esc(label)
  return act
    ? `<button class="${cls}" style="grid-column:span ${w}" data-code="${code}" data-do="${act[0]}" tabindex="-1" aria-hidden="true">${inner}</button>`
    : `<div class="${cls}" style="grid-column:span ${w}" data-code="${code}" aria-hidden="true">${inner}</div>`
}).join("")
const keyOf = code => $(`[data-code="${code}"]`, board)
const MOD = { ControlLeft: "ctrl", ControlRight: "ctrl", AltLeft: "alt", AltRight: "alt", MetaLeft: "cmd", MetaRight: "cmd" }
function show(code, down) {
  keyOf(code === "ControlRight" ? "ControlLeft" : code)?.classList.toggle("down", down)
  if (MOD[code]) {
    for (const s of $$(`.stone[data-mod=${MOD[code]}]`)) s.classList.toggle("down", down)
    for (const s of $$(`[data-press=${MOD[code]}]`)) s.classList.toggle("down", down)
  }
}
const release = () => { for (const el of $$(".key.down,.stone.down,.shelf .down,.job .down")) el.classList.remove("down") }

/** Presses a shortcut's keys on the page's keyboard, for someone who clicked instead. */
function tap(code) {
  const held = heldFor(code)
  hear([...held, name(code)])
  for (const c of [...held.map(m => m === "ctrl" ? "ControlLeft" : "AltLeft"), code]) show(c, true)
  setTimeout(release, 190)
}

// ---- what the shortcuts do ----
const status = $("#status"), tell = t => { status.textContent = t }
const dark = () => root.dataset.theme === "dark"
function look() { for (const el of $$("[data-word=night]")) el.textContent = dark() ? "Light mode" : "Dark mode" }
if (!root.dataset.theme) root.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
look()

function windowToggle(name, say) {
  const w = $(`.desk [data-win=${name}]`), open = w.classList.toggle("open")
  tell(`${say} ${open ? "opened" : "hidden"}`)
  if (open) for (const o of $$(".desk .win")) o.style.zIndex = o === w ? 5 : 4
}
const editor = $("#editor"), againKey = $("#again")
const DO = {
  night() { root.dataset.theme = dark() ? "light" : "dark"; try { localStorage.setItem("look", root.dataset.theme) } catch {} look(); tell(dark() ? "Dark mode on" : "Dark mode off") },
  // On this page too, the same keys do something else where another app is in front.
  terminal() { if (over.hidden && inView($(".here"))) { doJob(); return } windowToggle("terminal", "Terminal") },
  work() { windowToggle("work", "Work browser") },
  again() { const away = editor.classList.toggle("away"); againKey.setAttribute("aria-pressed", String(away)); tell(away ? "Editor hidden" : "Editor opened") },
  leader() { if (over.hidden && inView($(".sets"))) { startSets(); return } over.hidden ? openPanel() : closePanel() },
  install() { $("#install").scrollIntoView() },
  file() { $(".file").scrollIntoView() },
}
const CODE = Object.fromEntries(Object.entries(ACTS).map(([c, [d]]) => [d, c]))
document.addEventListener("click", e => {
  const b = e.target.closest("[data-do]")
  if (!b) return
  if (CODE[b.dataset.do]) tap(CODE[b.dataset.do])
  DO[b.dataset.do]()
})
againKey.addEventListener("click", () => { tap("KeyC"); DO.again() })

// ---- the leader panel ----
const over = $("#over")
const LETTERS = [
  ["t", "terminal", "Open the terminal", "terminal"], ["w", "copy-plus", "New Work window", "work"], ["c", "folder", "Open the shop project", "again"],
  ["d", "moon", "Toggle dark mode", "night"], ["f", "clipboard", "See the shortcuts file", "file"], ["i", "download", "Install Keymonk", "install"],
]
const panelHTML = head => `<header>${head}</header>` + LETTERS.map(([k, ic, name]) => `<button data-letter="${k}">${svg(ic)}<span>${name}</span><span class="k" aria-hidden="true">${k.toUpperCase()}</span></button>`).join("")
$("#inline").innerHTML = panelHTML(`Press a letter ${combo(["alt", "k"])}`)
$("#leader").innerHTML = panelHTML(`Press a letter <span class="combo"><kbd>esc</kbd></span>`)
let before = null
function openPanel() { before = document.activeElement; over.hidden = false; $("#leader").focus({ preventScroll: true }); tell("Leader key. Press a letter.") }
function closePanel() { over.hidden = true; before?.focus?.({ preventScroll: true }) }
function letter(k, panel) {
  const row = LETTERS.find(l => l[0] === k)
  if (!row) return false
  const b = $(`[data-letter=${k}]`, panel)
  b.classList.add("hit")
  setTimeout(() => {
    b.classList.remove("hit")
    if (!over.hidden) closePanel()
    // The windows live at the top of the page, so go where the change can be seen.
    if (row[3] === "terminal" || row[3] === "work") $("#top").scrollIntoView()
    if (row[3] === "again") $(".again").scrollIntoView()
    DO[row[3]]()
  }, 170)
  return true
}
for (const p of $$(".panel")) p.addEventListener("click", e => { const b = e.target.closest("[data-letter]"); if (b) letter(b.dataset.letter, p) })
over.addEventListener("click", e => { if (e.target === over) closePanel() })

// ---- what Keymonk hears ----
const heard = $("#heard")
function hear(ks) {
  if ($("p:not(.hit)", heard)) heard.innerHTML = ""
  heard.insertAdjacentHTML("beforeend", `<p class="hit">${combo(ks)}</p>`)
  while (heard.children.length > 4) heard.firstElementChild.remove()
}

// ---- the recorder ----
const recBox = $("#record"), recCaps = $("#reccaps"), recSays = $("#recsays")
let recording = false
const EVERY = { c: "Copy", v: "Paste", x: "Cut", z: "Undo", a: "Select All", s: "Save", w: "Close", q: "Quit", t: "New Tab", n: "New", f: "Find", p: "Print", o: "Open", h: "Hide", m: "Minimise", ",": "Settings", r: "Reload", l: "the address bar" }
const EVERY_SHIFT = { z: "Redo", t: "Reopen Tab", n: "New Private Window", s: "Save As" }
const MAC = ["cmd space", "alt cmd space", "shift cmd 3", "shift cmd 4", "shift cmd 5", "ctrl ↑", "ctrl ↓", "ctrl ←", "ctrl →"]
const MINE = { "ctrl alt t": "Open Ghostty", "ctrl alt w": "New Work window", "ctrl alt d": "Toggle dark mode", "ctrl alt c": "Open the shop project" }
function judge(ks) {
  const id = ks.join(" "), key = ks.at(-1), mods = ks.slice(0, -1).join(" ")
  if (!mods && !/^F\d+$/.test(key)) return ["warn", "Add Command, Option or Control, so normal typing isn't affected."]
  if (mods === "shift") return ["warn", "Add Command, Option or Control, so normal typing isn't affected."]
  if (MINE[id]) return ["warn", `Already used by "${MINE[id]}".`]
  if (id === "alt k") return ["warn", "Already used as the leader key."]
  if (MAC.includes(id)) return ["warn", `macOS uses ${words(ks)} too. Change it there, or pick another.`]
  const every = mods === "cmd" ? EVERY[key] : mods === "shift cmd" ? EVERY_SHIFT[key] : ""
  if (every) return ["warn", `${words(ks)} is ${every} in most apps. It would stop working there.`]
  return ["good", `${words(ks)} is free. Nothing else uses it.`]
}
function record(on) { recording = on; recBox.classList.toggle("live", on); if (on) { recCaps.textContent = "Press the keys"; recSays.textContent = ""; recSays.className = "" } }
function set(ks) {
  record(false)
  const [kind, text] = judge(ks)
  recCaps.innerHTML = ks.map(k => `<span class="k">${cap(k)}</span>`).join("")
  recBox.setAttribute("aria-label", `${words(ks)}. Press to record another shortcut.`)
  recSays.className = kind; recSays.textContent = text
}
const SAMPLES = [["cmd", "c"], ["cmd", "space"], ["ctrl", "alt", "t"], ["ctrl", "alt", "j"]]
$("#samples").innerHTML = SAMPLES.map((s, i) => `<button data-s="${i}">${combo(s)}</button>`).join("")
$("#samples").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (b) set(SAMPLES[b.dataset.s]) })
recBox.addEventListener("click", () => record(!recording))
recBox.addEventListener("blur", () => { if (recording) set(SAMPLES[0]) })
set(SAMPLES[0])
const NAMES = { Space: "space", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Comma: ",", Period: ".", Slash: "/", Semicolon: ";", Quote: "'", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Minus: "-", Equal: "=", Backquote: "`", Enter: "return", Backspace: "delete", Tab: "tab" }
const name = code => NAMES[code] || (/^Key/.test(code) ? code.slice(3).toLowerCase() : /^Digit/.test(code) ? code.slice(5) : /^F\d+$/.test(code) ? code : "")
const mods = e => [e.ctrlKey && "ctrl", e.altKey && "alt", e.shiftKey && "shift", e.metaKey && "cmd"].filter(Boolean)

// ---- keys, for the whole page ----
addEventListener("keydown", e => {
  if (!e.code) return
  show(e.code, true)
  if (recording) {
    if (e.key === "Escape") { record(false); set(SAMPLES[0]); return }
    if (e.code === "Tab" && !mods(e).some(m => m !== "shift")) return
    e.preventDefault()
    const k = name(e.code)
    if (k) set([...mods(e), k])
    else { const m = mods(e); if (m.length) recCaps.innerHTML = m.map(x => `<span class="k">${cap(x)}</span>`).join("") }
    return
  }
  if (ACTS[e.code] && mods(e).join() === heldFor(e.code).join()) {
    e.preventDefault()
    if (e.repeat) return
    hear([...mods(e), name(e.code)])
    if (!over.hidden && e.code !== "KeyK") closePanel()
    DO[ACTS[e.code][0]]()
    return
  }
  if (inView($(".moves")) && moveKey(e)) { e.preventDefault(); return }
  if (over.hidden && setsKey(e)) { e.preventDefault(); return }
  if (over.hidden) return
  if (e.key === "Escape") { closePanel(); return }
  if (e.key === "Tab") {
    const all = $$("button", over), i = all.indexOf(document.activeElement)
    e.preventDefault(); all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus(); return
  }
  if (!mods(e).length && letter(name(e.code), $("#leader"))) e.preventDefault()
})
// macOS doesn't report other keys going up while Command is held, so letting go of it clears them all.
addEventListener("keyup", e => { show(e.code, false); if (e.key === "Meta") release() })
addEventListener("blur", release)

const inView = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4 }

// ---- groups ----
const sets = $("#sets"), did = $("#did"), pathBox = $("#path")
const DISPLAY = p => `<span class="mini"><i style="inset:${p[1] * 100}% ${100 - (p[0] + p[2]) * 100}% ${100 - (p[1] + p[3]) * 100}% ${p[0] * 100}%"></i></span>`
const GROUPS = {
  "": { rows: [["t", "terminal", "Open the terminal", () => ["terminal", "The terminal opens"]], ["m", "volume-x", "Mute or unmute", () => { mute = !mute; return meter() }]] },
  w: { name: "Windows", ic: "app-window", rows: [["h", 0, "Left half", [0, 0, .5, 1]], ["l", 0, "Right half", [.5, 0, .5, 1]], ["k", 0, "Top half", [0, 0, 1, .5]], ["f", 0, "Fill the screen", [0, 0, 1, 1]], ["c", 0, "Centre", [.22, .2, .56, .6]]] },
  g: { name: "Git", ic: "git-branch", rows: [["p", "terminal", "Pull the latest changes", () => ["terminal", "git pull --rebase", "code"]], ["s", "terminal", "Show what changed", () => ["terminal", "git status", "code"]], ["o", "link", "Open your pull requests", () => ["link", "github.com/pulls opens"]]] },
  s: { name: "Sound", ic: "volume-2", stay: true, rows: [["k", "volume-2", "Volume up", () => { level = Math.min(16, level + 1); mute = false; return meter() }], ["j", "volume-1", "Volume down", () => { level = Math.max(0, level - 1); mute = false; return meter() }], ["m", "volume-x", "Mute or unmute", () => { mute = !mute; return meter() }]] },
}
let level = 6, mute = false, group = "", pressed = [], closing = 0
const meter = () => { const n = mute ? 0 : level; return [n ? "volume-2" : "volume-x", `<span class="meter" role="img" aria-label="Volume ${n} of 16">${Array.from({ length: 16 }, (_, i) => `<i${i < n ? ' class="on"' : ""}></i>`).join("")}</span>`, "raw"] }
function drawPath() {
  const first = `<div class="cap3 long${pressed.length ? " down" : ""}">${svg("alt")}<span>K</span></div>`
  pathBox.innerHTML = first + [1, 2].map(i => pressed[i] ? `<div class="cap3 blue down">${pressed[i].toUpperCase()}</div>` : `<div class="cap3 empty"></div>`).join("")
}
function drawSets() {
  const g = GROUPS[group], row = ([k, ic, name, what]) => `<button data-set="${k}">${Array.isArray(what) ? DISPLAY(what) : svg(ic)}<span>${name}</span><span class="k" aria-hidden="true">${k.toUpperCase()}</span></button>`
  sets.innerHTML = (group
    ? `<header><button class="back" data-back aria-label="Back">${svg("chevron-left")}</button><b>${g.name}</b><span class="combo"><kbd>delete</kbd></span></header>`
    : `<header>Press a letter ${combo(["alt", "k"])}</header>`) + g.rows.map(row).join("")
    + (group ? "" : `<hr>` + ["w", "g", "s"].map(k => `<button data-set="${k}" class="more">${svg(GROUPS[k].ic)}<span>${GROUPS[k].name}</span>${svg("chevron-right")}<span class="k" aria-hidden="true">${k.toUpperCase()}</span></button>`).join(""))
}
function result(r) { did.innerHTML = r ? `${r[2] === "mini" ? r[0] : svg(r[0])}${r[2] === "code" ? `<code>${esc(r[1])}</code>` : r[2] === "raw" ? r[1] : `<span>${r[1]}</span>`}` : `<span class="idle">Nothing pressed yet</span>` }
function openSet(k) { clearTimeout(closing); group = k; const had = sets.contains(document.activeElement); drawSets(); if (had) sets.focus({ preventScroll: true }) }
function startSets() { pressed = ["k"]; openSet(""); drawPath(); sets.focus({ preventScroll: true }); tell("Leader key. Press a letter.") }
function setLetter(k) {
  clearTimeout(closing)
  if (!group && GROUPS[k] && k) { pressed = ["k", k]; openSet(k); drawPath(); tell(`${GROUPS[k].name} opened`); return true }
  const g = GROUPS[group], row = g.rows.find(r => r[0] === k)
  if (!row) return false
  pressed = group ? ["k", group, k] : ["k", k]
  drawPath()
  result(Array.isArray(row[3]) ? [DISPLAY(row[3]), row[2], "mini"] : row[3]())
  for (const b of $$("button", sets)) b.classList.toggle("hit", b.dataset.set === k)
  // Like the real one: it closes after a key, unless the group stays open.
  if (!g.stay) closing = setTimeout(() => openSet(""), 1100); else closing = setTimeout(() => $(`[data-set=${k}]`, sets)?.classList.remove("hit"), 500)
  return true
}
function setsKey(e) {
  if (!sets.contains(document.activeElement) || mods(e).length) return false
  if (e.key === "Backspace" || e.key === "Escape") { if (!group) return false; pressed = ["k"]; openSet(""); drawPath(); return true }
  return setLetter(name(e.code))
}
sets.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if ("back" in b.dataset) { pressed = ["k"]; openSet(""); drawPath() } else setLetter(b.dataset.set) })
drawSets(); drawPath(); result()

// ---- the same key in each app ----
const scene = $("#scene"), switcher = $("#switch"), does = $("#does")
const APPS = {
  web: ["Browser", "globe", "Open the local site", "Only in your browser"],
  code: ["Editor", "code", "Start the dev server", "Only in your editor"],
  notes: ["Notes", "notebook-pen", "Open the terminal", "Everywhere else"],
}
let order = ["web", "code", "notes"]
switcher.innerHTML = Object.entries(APPS).map(([id, [n, ic]]) => `<button data-app="${id}"><i>${svg(ic)}</i>${n}</button>`).join("")
function drawApps() {
  for (const w of $$("[data-in]", scene)) w.dataset.at = order.indexOf(w.dataset.in)
  for (const b of $$("button", switcher)) b.setAttribute("aria-pressed", String(b.dataset.app === order[0]))
  does.innerHTML = `<b>${APPS[order[0]][2]}</b><span>${APPS[order[0]][3]}</span>`
}
const toFront = id => { order = [id, ...order.filter(x => x !== id)]; drawApps() }
switcher.addEventListener("click", e => { const b = e.target.closest("button"); if (b) toFront(b.dataset.app) })
scene.addEventListener("pointerdown", e => { const w = e.target.closest("[data-in]"); if (w && w.dataset.in !== order[0]) toFront(w.dataset.in) })
function doJob() {
  $(`[data-in=${order[0]}]`, scene).classList.toggle("ran")
  const t = $("[data-press=t]"); t.classList.add("down"); setTimeout(() => t.classList.remove("down"), 170)
}
$("#job").addEventListener("click", () => { hear(["ctrl", "alt", "t"]); doJob() })
drawApps()

// ---- windows ----
const room = $("#room"), placed = $("#placed"), T = 1 / 3
const PLACES = [
  ["Left half", [0, 0, .5, 1], ["ctrl", "alt", "←"]], ["Right half", [.5, 0, .5, 1], ["ctrl", "alt", "→"]], ["Top half", [0, 0, 1, .5], ["ctrl", "alt", "↑"]], ["Bottom half", [0, .5, 1, .5], ["ctrl", "alt", "↓"]],
  ["Top left", [0, 0, .5, .5], ["ctrl", "alt", "shift", "u"]], ["Top right", [.5, 0, .5, .5], ["ctrl", "alt", "shift", "i"]], ["Bottom left", [0, .5, .5, .5], ["ctrl", "alt", "shift", "j"]], ["Bottom right", [.5, .5, .5, .5], ["ctrl", "alt", "shift", "k"]],
  ["Left third", [0, 0, T, 1], ["ctrl", "alt", "shift", "1"]], ["Middle third", [T, 0, T, 1], ["ctrl", "alt", "shift", "2"]], ["Right third", [2 * T, 0, T, 1], ["ctrl", "alt", "shift", "3"]],
  ["Fill the screen", [0, 0, 1, 1], ["ctrl", "alt", "return"]], ["Centre", 0, ["ctrl", "alt", "shift", "return"]], ["Restore last size", 1, ["ctrl", "alt", "delete"]],
]
const spots = { shop: { at: [.05, .07, .56, .74] }, note: { at: [.43, .24, .46, .62] } }
let front = "note"
function drawRoom() {
  for (const w of $$("[data-w]", room)) {
    const [x, y, ww, h] = spots[w.dataset.w].at
    Object.assign(w.style, { left: x * 100 + "%", top: y * 100 + "%", width: ww * 100 + "%", height: h * 100 + "%" })
    w.classList.toggle("front", w.dataset.w === front)
  }
}
function put(i) {
  const [title, to, keys] = PLACES[i], s = spots[front]
  if (to === 1) { if (s.was) { s.at = s.was; s.was = null } }
  else { s.was ??= s.at; s.at = to || [(1 - s.at[2]) / 2, (1 - s.at[3]) / 2, s.at[2], s.at[3]] }
  drawRoom(); said(i)
  for (const b of $$("button", places)) b.setAttribute("aria-pressed", String(+b.dataset.p === i && to !== 1))
}
const said = i => { placed.innerHTML = `<b>${PLACES[i][0]}</b>${combo(PLACES[i][2])}` }
const places = $("#places")
places.innerHTML = PLACES.map(([title, to], i) => `<button data-p="${i}" aria-label="${title}" aria-pressed="false">${to === 1 ? svg("undo-2") : DISPLAY(to || [.22, .2, .56, .6])}</button>`).join("")
places.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { put(+b.dataset.p); hear(PLACES[b.dataset.p][2]) } })
places.addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b) said(+b.dataset.p) })
room.addEventListener("pointerdown", e => { const w = e.target.closest("[data-w]"); if (w) { front = w.dataset.w; drawRoom() } })
function moveKey(e) {
  const id = [...mods(e), name(e.code)].join(" "), i = PLACES.findIndex(p => p[2].join(" ") === id)
  if (i < 0) return false
  if (!e.repeat) { put(i); hear(PLACES[i][2]) }
  return true
}
drawRoom(); said(0)

// ---- profiles ----
const pair = $(".pair")
for (const b of $$("[data-who]")) b.addEventListener("click", () => { pair.dataset.front = b.dataset.who; for (const o of $$("[data-who]")) o.setAttribute("aria-pressed", String(o === b)) })

// ---- the pad ----
const PAD = [
  ["moon", "Toggle dark mode", "Switches between light and dark.", `do = "dark-mode"`],
  ["coffee", "Keep the Mac awake", "Press again to let it sleep.", `do = "keep-awake"`],
  ["monitor-off", "Sleep the display", "The Mac itself keeps running.", `do = "sleep-display"`],
  ["volume-x", "Mute or unmute", "Turns the sound off or back on.", `do = "mute"`],
  ["folder", "Open a file or folder", "A project, a document, a folder.", `value = "~/code/shop"`],
  ["link", "Open a link", "A dashboard, a repo, localhost.", `value = "http://localhost:3000"`],
  ["layout-grid", "Mission Control", "Shows every open window.", `do = "mission-control"`],
  ["camera", "Screenshot tools", "Opens Apple's capture bar.", `do = "screenshot"`],
  ["terminal", "Run a command", "Runs in the background with your shell.", `value = "docker compose up -d"`],
  ["workflow", "Run an Apple Shortcut", "Anything from the Shortcuts app.", `value = "Start focus"`],
  ["clipboard", "Copy saved text", "Puts a snippet on the clipboard.", `do = "copy-text"`],
  ["keyboard", "Press keys in an app", "For apps that can't be controlled otherwise.", `value = "cmd+shift+p"`],
]
const say = ([, n, about, code]) => { $("#padname").textContent = n; $("#padabout").textContent = about; $("#padcode").textContent = code }
const padkeys = $("#padkeys")
padkeys.innerHTML = PAD.map(([ic, n], i) => `<button class="cap3" data-i="${i}" aria-label="${n}" aria-pressed="${i === 0}">${svg(ic)}</button>`).join("")
padkeys.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return
  for (const o of $$("button", padkeys)) o.setAttribute("aria-pressed", String(o === b))
  say(PAD[b.dataset.i])
})
say(PAD[0])
let turn = 0
$("#knob").addEventListener("click", e => {
  turn += 40; e.currentTarget.style.rotate = turn + "deg"
  for (const o of $$("button", padkeys)) o.setAttribute("aria-pressed", "false")
  say(["", "Volume up or down", "One step at a time.", `do = "volume-up"`])
})

// ---- the file ----
const SHORT = [
  { group: "Apps and files", ic: "app-window", name: "Open Ghostty", about: "Press again to hide it", keys: ["ctrl", "alt", "t"], do: "open-app", more: [["app", "Ghostty"]], on: true },
  { group: "Browser", ic: "copy-plus", name: "New Work window in Google Chrome", about: "Browser profile", keys: ["ctrl", "alt", "w"], do: "new-window", more: [["app", "Google Chrome"], ["profile_name", "Work"]], on: true },
  { group: "System", ic: "moon", name: "Toggle dark mode", about: "Switches between light and dark", keys: ["ctrl", "alt", "d"], do: "dark-mode", more: [], on: true },
  { ic: "volume-x", name: "Mute or unmute", about: "Turns the sound off or back on", keys: ["ctrl", "alt", "m"], do: "mute", more: [], on: false },
]
const rows = $("#rows"), toml = $("#toml")
rows.innerHTML = SHORT.map((s, i) => `${s.group ? `<h3>${s.group}</h3>` : ""}<div class="srow">${svg(s.ic)}<p>${s.name}<small>${s.about}</small></p>${combo(s.keys)}<button class="sw" role="switch" data-i="${i}" aria-label="${s.name}"></button></div>`).join("")
function file(changed = -1) {
  $$(".srow", rows).forEach((r, i) => { r.classList.toggle("off", !SHORT[i].on); $(".sw", r).setAttribute("aria-checked", String(SHORT[i].on)) })
  const line = (k, v) => `<i>${k}</i> = "${esc(v)}"`
  toml.innerHTML = SHORT.map((s, i) => {
    const l = ["[[shortcut]]", line("keys", s.keys.join("+")), line("do", s.do), ...s.more.map(([k, v]) => line(k, v))]
    if (!s.on) l.push(i === changed ? `<mark><i>on</i> = false</mark>` : `<i>on</i> = false`)
    return l.join("\n")
  }).join("\n\n")
}
rows.addEventListener("click", e => { const b = e.target.closest(".sw"); if (!b) return; const s = SHORT[b.dataset.i]; s.on = !s.on; file(+b.dataset.i) })
file()

// ---- copy ----
$("#copy").addEventListener("click", async () => {
  const b = $("#copy"), t = $("#brew").textContent
  let ok = true
  try { await navigator.clipboard.writeText(t) } catch { ok = false; getSelection().selectAllChildren($("#brew")) }
  $("span", b).textContent = ok ? "Copied" : "Selected"
  $("use", b).setAttribute("href", ok ? "#i-check" : "#i-copy")
  setTimeout(() => { $("span", b).textContent = "Copy"; $("use", b).setAttribute("href", "#i-copy") }, 1800)
})
}
