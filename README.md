# AI + 薪福通低开平台的探索与实践

这是一份面向 1920×1080 触摸屏汇报场景的 HTML 演示稿，用 HTML/CSS/JS 代替传统 PPT，支持触摸换页、键盘翻页、页码跳转、全屏演示、动效和 3D 氛围背景。

## 本地预览

```bash
npm install
npm start
```

访问：

```text
http://127.0.0.1:5178/
```

## 构建样式

```bash
npm run build:css
```

## 构建薪福通低开产物

本项目为纯前端静态页，无模型、无后端接口。低开平台使用 iframe srcdoc 注入，构建时会把入口 HTML 中的 CSS、JS、图片资源改写为 jsDelivr 绝对路径。

```bash
npm run build:lowcode
```

默认 CDN 地址：

```text
https://cdn.jsdelivr.net/gh/a18361272323/AI_SHARE@main
```

生成产物：

```text
dist/index.srcdoc.html
dist/xft-onmount.js
```

更多说明见 [DEPLOY_LOWCODE.md](./DEPLOY_LOWCODE.md)。

## 测试

```bash
npm test
```

## 内网部署

这是纯静态前端项目，不需要业务后台、数据库或接口服务。推荐部署到 IIS、Nginx、Apache 或任意静态 Web 服务。

需要拷贝：

```text
index.html
deck.js
deck-core.js
styles.css
tailwind.css
assets/
```

更多说明见 [DEPLOY_INTRANET.md](./DEPLOY_INTRANET.md)。
