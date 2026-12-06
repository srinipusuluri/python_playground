// Runs Python (Pyodide) off the main thread so the page never freezes and a stuck program can be stopped.
import { loadPyodide } from "./pyodide/pyodide.mjs";

let py = null, runCode = null, curId = 0;

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      py = await loadPyodide({ indexURL: new URL("./pyodide/", import.meta.url).href });
      py.globals.set("_emit", (kind, text) => self.postMessage({ type: "out", id: curId, kind, text }));
      const src = await (await fetch(new URL("./runner.py", import.meta.url))).text();
      py.runPython(src);
      runCode = py.globals.get("run_code");
      self.postMessage({ type: "ready", version: py.version });
    } else if (m.type === "run") {
      curId = m.id;
      const result = runCode(m.code, m.stdin || "", !!m.trace, m.check == null ? undefined : m.check);
      self.postMessage({ type: "done", id: m.id, result });
    }
  } catch (err) {
    self.postMessage({ type: m.type === "init" ? "initerror" : "crash", id: m.id, message: String(err && err.message || err) });
  }
};
