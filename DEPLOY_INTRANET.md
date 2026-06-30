# 内网部署说明

这份 HTML 汇报是纯静态前端，不需要业务后台、数据库或接口服务。

## 推荐部署方式

把以下文件和目录拷贝到内网静态 Web 服务目录，通过 HTTP/HTTPS 访问：

```text
index.html
deck.js
deck-core.js
styles.css
tailwind.css
assets/
```

可使用 IIS、Nginx、Apache、内网文件服务器的静态站点能力，或任意能提供静态 HTTP 服务的系统。

## 不需要拷贝

```text
node_modules/
output/
.playwright-cli/
package-lock.json
package.json
server.mjs
tailwind-input.css
deck-core.test.mjs
```

这些只用于本地开发、测试、截图或临时预览。

## 已本地化的外部依赖

Three.js 已下载到：

```text
assets/vendor/three.module.js
assets/vendor/three-LICENSE.txt
```

运行时不再访问 jsDelivr、unpkg、Google Fonts 等外部 CDN。

## 注意事项

不要直接双击打开 `index.html`。当前页面使用 ES Module，Chrome 在 `file://` 模式下会拦截模块脚本。请通过内网静态 HTTP 地址访问，例如：

```text
http://内网服务器地址/xft-ai-launch-deck/
```

如果使用 IIS 或其他服务器，请确认 `.js` 文件的 MIME 类型为：

```text
text/javascript
```

