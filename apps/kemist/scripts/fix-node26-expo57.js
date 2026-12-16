/**
 * Node 26 + Expo 57 workaround (run after every fresh `npm install` in apps/kemist):
 * expo-linking ships no app.plugin.js, so Expo loads its main entry during config
 * resolution, which pulls expo-modules-core's TypeScript source — and Node 26
 * refuses type-stripping for files under node_modules. A no-op config plugin
 * short-circuits that: expo-linking needs no config modification.
 */
const fs = require("fs");
const path = require("path");

const target = path.join(__dirname, "..", "node_modules", "expo-linking", "app.plugin.js");
if (!fs.existsSync(path.dirname(target))) {
  console.error("expo-linking not installed yet — run npm install first.");
  process.exit(1);
}
fs.writeFileSync(target, "module.exports = function withExpoLinking(config) { return config; };\n");
console.log("wrote", target);
