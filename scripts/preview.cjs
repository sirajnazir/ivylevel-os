// Create the public, disconnected version from the same sources as the production build.
// Run after npm run build. No operator configuration or server credentials enter the file.
const fs = require("node:fs");
const path = require("node:path");
const target = [process.platform, process.arch];
if (process.platform === "linux") target.push(process.report.getReport().header.glibcVersionRuntime ? "gnu" : "musl");
if (process.platform === "win32") target.push("msvc");
const swc = require("@next/swc-" + target.join("-"));
const modules = new Map();
for (const [id, file] of Object.entries({
  react: "react/cjs/react.production.js",
  "react/jsx-runtime": "react/cjs/react-jsx-runtime.production.js",
  "react-dom": "react-dom/cjs/react-dom.production.js",
  "react-dom/client": "react-dom/cjs/react-dom-client.production.js",
  scheduler: "scheduler/cjs/scheduler.production.js",
})) modules.set(id, fs.readFileSync(path.join("node_modules", file), "utf8"));

const options = Buffer.from(JSON.stringify({
  jsc: {
    target: "es2022",
    parser: { syntax: "ecmascript", jsx: true },
    transform: { react: { runtime: "automatic" } },
  },
  module: { type: "commonjs" },
}));

// Only include modules reachable from the client component. Fail if a new external import appears.
function include(id) {
  if (modules.has(id)) return;
  if (!/^\.\/[a-z0-9-]+$/.test(id)) throw Error("Unexpected module in offline view: " + id);
  const file = [".jsx", ".js"].map(ext => path.join("app", id + ext)).find(name => fs.existsSync(name));
  const compiled = swc.transformSync(fs.readFileSync(file, "utf8"), false, options).code;
  modules.set(id, compiled);
  for (const match of compiled.matchAll(/require\(["']([^"']+)["']\)/g)) include(match[1]);
}
include("./executive-os");

const { illustrative_scenario, recorded_snapshot } = JSON.parse(fs.readFileSync("data/os-state.json", "utf8"));
const data = JSON.stringify({illustrative_scenario, recorded_snapshot, connected_live: null});
const factories = [...modules].map(([id, content]) =>
  JSON.stringify(id) + ":function(module,exports,require){\n" + content + "\n}"
).join(",\n");
const script = "(function(){const entries={" + factories + "},cache={};\n" +
  "function require(id){if(!cache[id]){const mod=cache[id]={exports:{}};entries[id](mod,mod.exports,require)}return cache[id].exports}\n" +
  "const ui=require('./executive-os').default, React=require('react');\n" +
  "require('react-dom/client').createRoot(document.getElementById('app')).render(React.createElement(ui,{gatewayEnabled:false,modes:" + data + "}));})();";
new Function(script); // Check syntax without starting the UI.
const css = fs.readdirSync(".next/static/css").filter(name => name.endsWith(".css")).sort()
  .map(name => fs.readFileSync(path.join(".next/static/css", name), "utf8")).join("\n");
if (!css || /<\/style/i.test(css)) throw Error("Missing or invalid styles");
const html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Ivylevel OS · Local preview</title><style>' + css + '</style></head>' +
  '<body><div id="app"></div><script>' + script.replace(/<\/script/gi, "<\\/script") + '</script></body></html>';
fs.mkdirSync("dist", {recursive:true});
fs.writeFileSync("dist/Ivylevel-OS.html", html);
console.log("Built dist/Ivylevel-OS.html", Buffer.byteLength(html), "bytes");
