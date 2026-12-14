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

const css = fs.readdirSync(".next/static/css").filter(name => name.endsWith(".css"))
  .map(name => fs.readFileSync(path.join(".next/static/css", name), "utf8"))
  .sort((a,b) => Number(a.includes(".so-header")) - Number(b.includes(".so-header"))).join("\n");
if (!css || /<\/style/i.test(css)) throw Error("Missing or invalid styles");
fs.mkdirSync("dist", {recursive:true});

// Resolve only imports reachable from this entry. Keep scenario records out of the founder's app.
function build(entry, props, file, title) {
  const included = new Map(modules);
  function include(id) {
    if (included.has(id)) return;
    if (!/^app\/(?:[a-z0-9-]+\/)*[a-z0-9-]+$/.test(id)) throw Error("Unexpected module in offline view: " + id);
    const source = [".jsx", ".js"].map(ext => id + ext).find(name => fs.existsSync(name));
    const compiled = swc.transformSync(fs.readFileSync(source, "utf8"), false, options).code;
    included.set(id,"");
    included.set(id,compiled.replace(/require\(["']([^"']+)["']\)/g, (_, spec) => {
      const dep = spec.startsWith(".") ? path.posix.join(path.posix.dirname(id),spec).replace(/\.js$/,"") : spec;
      include(dep);
      return "require(" + JSON.stringify(dep) + ")";
    }));
  }
  include(entry);
  const factories = [...included].map(([id, content]) =>
    JSON.stringify(id) + ":function(module,exports,require){\n" + content + "\n}"
  ).join(",\n");
  const script = "(function(){const entries={" + factories + "},cache={};\n" +
    "function require(id){if(!cache[id]){const mod=cache[id]={exports:{}};entries[id](mod,mod.exports,require)}return cache[id].exports}\n" +
    "const ui=require(" + JSON.stringify(entry) + ").default, React=require('react');\n" +
    "require('react-dom/client').createRoot(document.getElementById('app')).render(React.createElement(ui," + JSON.stringify(props) + "));})();";
  new Function(script);
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + title + '</title><style>' + css + '</style></head>' +
    '<body><div id="app"></div><script>' + script.replace(/<\/script/gi, "<\\/script") + '</script></body></html>';
  fs.writeFileSync(file, html);
  console.log("Built",file,Buffer.byteLength(html),"bytes");
}
const { illustrative_scenario, recorded_snapshot } = JSON.parse(fs.readFileSync("data/os-state.json", "utf8"));
build("app/executive-os", {gatewayEnabled:false, startupHref:"./Startup-OS.html",
  modes:{illustrative_scenario,recorded_snapshot,connected_live:null}}, "dist/Ivylevel-OS.html","Ivylevel OS · Local preview");
build("app/startup/startup", {}, "dist/Startup-OS.html", "Startup OS · Your business team");
