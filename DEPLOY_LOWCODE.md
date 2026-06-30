# 薪福通低开部署说明

本项目迁移为薪福通低开 Procode 静态页面模式：无模型、无接口、无数据库，仅通过 Page `onMount` 创建 iframe，并把演示稿作为 `srcdoc` 注入。

## 1. 推送源码到 GitHub

仓库地址：

```text
https://github.com/a18361272323/AI_SHARE
```

jsDelivr 会按仓库路径读取项目内资源，默认访问前缀为：

```text
https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main
```

## 2. 生成低开产物

```bash
npm install
npm run build:lowcode
```

生成文件：

```text
dist/index.srcdoc.html
dist/xft-onmount.js
```

`index.srcdoc.html` 中的入口资源会被改写为 jsDelivr 绝对 URL，例如：

```text
https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main/styles.css
https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main/deck.js
https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main/assets/hero-launch-poster.webp
```

`deck.js` 内部仍使用相对 ESM import；浏览器会基于 jsDelivr 上的 `deck.js` URL 继续加载 `deck-core.js` 与 `assets/vendor/three.module.js`。

## 3. 粘贴到低开 Page onMount

在薪福通 CodeFriend 页面编辑器中，打开目标 Page 的 `onMount` 事件，把 `dist/xft-onmount.js` 的内容完整粘贴进去。

脚本会自动寻找页面容器：

```text
xcode-pc-page
xcode-mobile-page
document.body
```

然后创建全屏 iframe 并设置 `iframe.srcdoc`。

## 4. 发布与缓存

开发调试可使用 `@main`：

```text
https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main
```

正式发布建议打 tag 后固定版本：

```bash
git tag v1.0.0
git push origin v1.0.0
```

然后重新构建：

```powershell
$env:LOWCODE_CDN_BASE="https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@v1.0.0"
npm run build:lowcode
```

如果 jsDelivr 缓存未更新，可访问 purge 地址刷新：

```text
https://purge.jsdelivr.net/gh/a18361272323/AI_SHARE@main/index.html
https://purge.jsdelivr.net/gh/a18361272323/AI_SHARE@main/styles.css
https://purge.jsdelivr.net/gh/a18361272323/AI_SHARE@main/deck.js
```

## 5. 验收清单

- GitHub 仓库中存在 `index.html`、`deck.js`、`deck-core.js`、`styles.css`、`tailwind.css`、`assets/`
- `npm test` 通过
- `npm run build:lowcode` 通过
- `dist/index.srcdoc.html` 中不存在 `./assets/`、`./styles.css`、`./deck.js` 这类入口相对引用
- 薪福通 Page `onMount` 中使用最新的 `dist/xft-onmount.js`
