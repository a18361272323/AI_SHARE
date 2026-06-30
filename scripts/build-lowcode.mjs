import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const gitRef = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
  cwd: rootDir,
  encoding: "utf8",
}).trim();
const repoCdnBase =
  process.env.LOWCODE_CDN_BASE ||
  `https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@${gitRef}`;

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
  return `const events = {

  onMount: (params, data, env) => {
    function decodeBase64Utf8(base64) {
      var binary = atob(base64);
      var bytes = new Uint8Array(binary.length);

      for (var i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      return new TextDecoder('utf-8').decode(bytes);
    }

    var currentWindow = env.getCurrentWindow();
    var screenWidth = currentWindow.screen.width;
    var screenHeight = currentWindow.screen.height;

    var container = document.getElementsByClassName('xcode-pc-page')[0];

    var workbench = document.getElementsByClassName('xcode-layout-content procode-render-workbench-content')[0];
    workbench.style.padding = '0';
    container.setAttribute(
        'style',
        'width: '  + '100%; height: '  + '100%;'
    );
    container.style.padding = '0px 0px';
    container.innerHTML = '';

    var iframe = document.createElement('iframe');
    iframe.setAttribute('id', 'lottery-frame');
    iframe.frameBorder = '0';
    iframe.setAttribute(
        'style',
        'width: 100%; height: 100%; position: relative; border: 0; display: block;'
    );

    var htmlContent = decodeBase64Utf8("${base64Html}");
    iframe.srcdoc = htmlContent;
    container.appendChild(iframe);
  },

  onSuccess: (params, data, env) => {

  },

}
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
