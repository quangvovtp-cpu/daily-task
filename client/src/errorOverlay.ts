function show(m: string) {
  let d = document.getElementById("__err") as HTMLPreElement | null;
  if (!d) {
    d = document.createElement("pre");
    d.id = "__err";
    d.style.cssText = "position:fixed;inset:0;z-index:99999;background:#1a0000;color:#ffdddd;padding:12px;font:11px monospace;white-space:pre-wrap;overflow:auto;margin:0";
    document.documentElement.appendChild(d);
  }
  d.textContent += m + "\n";
}
window.addEventListener("error", (e) =>
  show("ERROR: " + (e.message || e.type) + " @ " + (e.filename || "") + ":" + (e.lineno || ""))
);
window.addEventListener("unhandledrejection", (e: any) =>
  show("REJECTION: " + ((e.reason && e.reason.message) || e.reason))
);
export {};
