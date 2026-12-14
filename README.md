# Speed PWC · B 版

独立站点分支 `redesign-v2`。本地目录 D:\speed-pwc-web-v2。A 版仍使用原仓库 main。B 版带有 noindex 标记，不绑定正式域名。

## 开发与验收

使用 Node.js 24，运行 `npm ci` 和 `npm run dev`。执行 `npm run verify` 依次检查数据、静态构建、路由和资源、浏览器交互。默认使用本地 Chrome，可通过 BROWSER_CHANNEL 指定 Edge（msedge）。SHOTS 可设为已有的截图目录。测试只核对询价草稿，不发送消息。

Cloudflare Pages 使用独立项目 speed-pwc-web-v2，生产分支选 redesign-v2，根目录为仓库根目录，构建命令 npm run build，输出目录 dist。可用 SITE_URL 指定站点地址。勿将 A 版域名切换到此项目。

## 维护

- 首页、产品目录和系列页读取 src/lib/product-families.ts。产品记录在 src/data/products.generated.json，已确认的尺寸在 src/data/family-specs.ts。
- 目录支持 q、brand、system、category 和 view。系列页支持 oem、id 和 brand。旧号 1761、1923 指向 271002072。
- 联系方式由 src/config/site.ts 提供。询价草稿仅在浏览器编辑，邮件与 WhatsApp 由访客确认发送。
- 产品内容已按 2026-11-28 新版 53 页图册更新：20 个分类、同款多 OEM 合并、12 个图册新品、81 张 300 dpi 单件抠图（`public/assets/catalog/`）。图册 PDF 不再托管，下载入口已移除；阿里店铺独有、图册未收录的产品不上架。
