const fs = require("fs");
const content = fs.readFileSync("src/app/globals.css", "utf-8");
let depth = 0;
const lines = content.split("\n");
for (let i = 0; i < lines.length; i++) {
  for (const ch of lines[i]) {
    if (ch === "{") depth++;
    if (ch === "}") depth--;
  }
  if (depth < 0) {
    console.log("Extra } at line", i + 1, ":", lines[i].trim().substring(0, 60));
    break;
  }
}
console.log("Final brace depth:", depth);
if (depth > 0) {
  let d2 = 0;
  for (let i = 0; i < lines.length; i++) {
    let opens = (lines[i].match(/{/g) || []).length;
    let closes = (lines[i].match(/}/g) || []).length;
    d2 += opens - closes;
    if (d2 > 0 && opens > closes) {
      console.log("Unclosed { at line", i + 1, "depth:", d2, ":", lines[i].trim().substring(0, 80));
    }
  }
}
