#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const cdpPort = Number(process.env.PERTIER_CDP_PORT ?? 9339);
const appPort = Number(process.env.PERTIER_APP_PORT ?? 5199);
const viewport = process.env.PERTIER_VIEWPORT;
const [command, ...args] = process.argv.slice(2);

const usage = `drive.mjs <command>
  open [path]                 navigate to http://localhost:${appPort}<path> and wait for load
  wait <selector> [ms]        wait until a visible element matches
  click <selector>            real mouse click at the element's center
  type <selector> <text>      click the element, then replace its text
  press <key>                 press a key such as Escape or Enter
  text <selector>             print the element's innerText
  count <selector>            print how many visible elements match
  eval <js expression>        print the JSON result of an expression
  shot <file.png>             screenshot the viewport
  close                       close the browser

A selector may end in " :: <text>" to match only visible elements with a line of text equal to <text>.
Set PERTIER_VIEWPORT=390x844 on every command of a mobile run.`;

const http = (path) => fetch(`http://127.0.0.1:${cdpPort}${path}`).then((r) => r.json());

const relayUrl = (url) => url.replace(/127\.0\.0\.1:\d+|localhost:\d+/, `127.0.0.1:${cdpPort}`);

const connect = async (url) => {
  const socket = new WebSocket(relayUrl(url));
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(message.error.message));
    else waiter.resolve(message.result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  return { send, close: () => socket.close() };
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const evaluate = async (cdp, expression) => {
  const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
};

const matches = (selector) => {
  const [css, text] = selector.split(" :: ");
  const textMatch =
    text === undefined
      ? ""
      : ` && e.innerText.split("\\n").some((line) => line.trim() === ${JSON.stringify(text)})`;
  return `[...document.querySelectorAll(${JSON.stringify(css)})].filter((e) => e.getClientRects().length > 0${textMatch})`;
};

const find = (selector) => `${matches(selector)}[0]`;

const box = (selector) => `(() => {
  const el = ${find(selector)};
  if (!el) return null;
  el.scrollIntoView({ block: "center", inline: "center" });
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
})()`;

const waitFor = async (cdp, selector, ms = 10000) => {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    const point = await evaluate(cdp, box(selector));
    if (point) return point;
    await sleep(150);
  }
  throw new Error(`No visible element matches ${selector} after ${ms}ms`);
};

const click = async (cdp, selector) => {
  const { x, y } = await waitFor(cdp, selector);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await cdp.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  }
};

const keys = {
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Escape: { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
  Tab: { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 },
  ArrowDown: { key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40 },
  ArrowUp: { key: "ArrowUp", code: "ArrowUp", windowsVirtualKeyCode: 38 },
  "/": { key: "/", code: "Slash", windowsVirtualKeyCode: 191, text: "/" },
};

const run = async () => {
  if (command === "close") {
    const { webSocketDebuggerUrl } = await http("/json/version");
    const browser = await connect(webSocketDebuggerUrl);
    await browser.send("Browser.close").catch(() => {});
    return;
  }
  const page = (await http("/json/list")).find((target) => target.type === "page");
  if (!page) throw new Error("No page target. Run doctor.sh.");
  const cdp = await connect(page.webSocketDebuggerUrl);
  if (viewport) {
    const [width, height] = viewport.split("x").map(Number);
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
  }
  try {
    switch (command) {
      case "open": {
        await cdp.send("Page.navigate", { url: `http://localhost:${appPort}${args[0] ?? "/"}` });
        await sleep(200);
        const deadline = Date.now() + 15000;
        while ((await evaluate(cdp, "document.readyState")) !== "complete") {
          if (Date.now() > deadline) throw new Error("Page did not finish loading");
          await sleep(150);
        }
        console.log(await evaluate(cdp, "location.href"));
        return;
      }
      case "wait":
        await waitFor(cdp, args[0], Number(args[1] ?? 10000));
        console.log("found", args[0]);
        return;
      case "click":
        await click(cdp, args[0]);
        await sleep(150);
        console.log("clicked", args[0]);
        return;
      case "type":
        await click(cdp, args[0]);
        await evaluate(cdp, "document.activeElement.select?.()");
        if (args[1]) await cdp.send("Input.insertText", { text: args[1] });
        else
          await cdp.send("Input.dispatchKeyEvent", {
            type: "keyDown",
            key: "Backspace",
            code: "Backspace",
            windowsVirtualKeyCode: 8,
          });
        await sleep(150);
        console.log("typed into", args[0]);
        return;
      case "press": {
        const key = keys[args[0]];
        if (!key) throw new Error(`Unknown key ${args[0]}. Known: ${Object.keys(keys).join(", ")}`);
        await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", ...key });
        await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
        await sleep(150);
        console.log("pressed", args[0]);
        return;
      }
      case "text":
        await waitFor(cdp, args[0]);
        console.log(await evaluate(cdp, `${find(args[0])}.innerText`));
        return;
      case "count":
        console.log(await evaluate(cdp, `${matches(args[0])}.length`));
        return;
      case "eval":
        console.log(JSON.stringify(await evaluate(cdp, args.join(" ")), null, 2));
        return;
      case "shot": {
        const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
        mkdirSync(dirname(args[0]), { recursive: true });
        writeFileSync(args[0], Buffer.from(data, "base64"));
        console.log("saved", args[0]);
        return;
      }
      default:
        console.error(usage);
        process.exitCode = 2;
    }
  } finally {
    cdp.close();
  }
};

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
