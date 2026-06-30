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

