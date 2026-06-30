import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const repoCdnBase =
  process.env.LOWCODE_CDN_BASE ||
  "https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main";

function toCdnPath(relativePath) {
  const normalized = relativePath.replace(/^\.\//, "").replace(/\\/g, "/");
  return `${repoCdnBase}/${normalized}`;
}

function rewriteHtml(html) {
  return html
    .replace(/(href|src)="\.\/(tailwind\.css|styles\.css|deck\.js)"/g, (_, attr, file) => {
      return `${attr}="${toCdnPath(file)}"`;
    })
    .replace(/(<img\b[^>]*\bsrc=")\.\/(assets\/[^"]+)(")/g, (_, start, assetPath, end) => {
      return `${start}${toCdnPath(assetPath)}${end}`;
    })
    .replace(/\s+crossorigin(="[^"]*")?/g, "");
}

function buildOnMountScript(base64Html) {
  return `// xft-ai-launch-deck lowcode iframe injection
var currentWindow = env.getCurrentWindow();
var screenWidth = currentWindow.screen.width;
var screenHeight = currentWindow.screen.height;
var container =
  document.getElementsByClassName("xcode-pc-page")[0] ||
  document.getElementsByClassName("xcode-mobile-page")[0] ||
  document.body;

container.setAttribute(
  "style",
  "width: " + screenWidth + "px; height: " + screenHeight + "px; padding: 0; overflow: hidden;"
);

var oldFrame = document.getElementById("xft-ai-launch-deck-frame");
if (oldFrame) {
  oldFrame.remove();
}

var iframe = document.createElement("iframe");
iframe.setAttribute("id", "xft-ai-launch-deck-frame");
iframe.frameBorder = "0";
iframe.setAttribute(
  "style",
  "width: 100%; height: 100%; border: 0; display: block; position: relative;"
);

iframe.srcdoc = base64Decode("${base64Html}");
container.appendChild(iframe);
`;
}

await mkdir(distDir, { recursive: true });

const sourceHtml = await readFile(path.join(rootDir, "index.html"), "utf8");
const srcdocHtml = rewriteHtml(sourceHtml);
const base64Html = Buffer.from(srcdocHtml, "utf8").toString("base64");
const onMountScript = buildOnMountScript(base64Html);

await writeFile(path.join(distDir, "index.srcdoc.html"), srcdocHtml, "utf8");
await writeFile(path.join(distDir, "xft-onmount.js"), onMountScript, "utf8");

console.log(`LOWCODE_CDN_BASE=${repoCdnBase}`);
console.log("Generated dist/index.srcdoc.html");
console.log("Generated dist/xft-onmount.js");
