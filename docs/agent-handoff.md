# Agent Handoff — Speed PWC 产品分类与去重（2026-12-13 最终：E2 口径）

## 项目
- 目录：`D:\speed-pwc-web`（Astro 5 静态站，Speed PWC 摩托艇配件官网）
- 仓库：`https://github.com/nightwillfall/Speed.git`，Cloudflare Pages 部署
- 数据：`src/data/products.generated.json`
- 分类逻辑：`src/lib/product-families.ts`
- 门禁：`npm run verify` = test:logic + build + audit:dist + qa:interact（本机 Chrome）

## 已执行的决策（用户 2026-12-13 拍板）
1. **E2 口径（最终）**：保留此前已上架的产品，不清空；图册有、网站没有的照加；图册没有、只有阿里店铺有的**不新增**。
2. 形如 `277001741/277002318` 的斜杠写法 = 同一产品的多个 OEM → 必须一张卡。
3. 网站写法与图册不一致 → 以图册为准。
4. 机脚 `67X-44517-10-00/-5B/-8P/-94` 是同一款 → 一张卡。
5. 图册 PDF 不上传、不进站点：原 PDF 已删，所有下载入口已移除。
6. 同款多 OEM 合并时，被合并的旧记录保留为 301 跳转桩（保外链）。

## 当前状态（数字来自实际构建）
| 指标 | 数值 |
|---|---:|
| JSON 记录 | 178（含 53 条 301 跳转桩 + 3 条整艇 listing，整艇在代码里排除不展示） |
| 前端可见产品卡 | **122** |
| family 数 | **20**（8 个进 Parts Dial，7 个进首页 orbit） |
| 构建页面 | 207（含 53 个跳转桩与 3 个整艇 listing 页面） |
| 图册 PDF | 站点已无；53 页原文件仍在仓库根目录（未跟踪、未提交） |

变化：138 张卡 → 合并 28 张（18 组同款多 OEM）→ 新增 12 项图册产品 = **122**（E1 曾下架 41 项，已按 E2 全部恢复）。

各 family 卡片数：drive-shaft 21、wear-ring 8、impeller 5、impeller-shaft 2、impeller-housing 1、jet-pump-kit 1、guards 4、output-sleeve 1、carbon-ring-seals 12、gear-unit-assy 2、ignition-electrical 8、ibr-system 6、gaskets-seals 13、engine-mounts 1、engine-internals 8、filtration 6、fuel-system 3、body-hardware 14、controls-grips 3、tools 3。

## 已落地的改动
- 数据：合并 18 组同款（p-024/025 白色耐磨环、机脚 4 号、黑锁扣 3 号、保护罩 4 号等）；纠号 `267000095→267000085`、`267002228→271002228`、`7101008294→710008294`；`269502427(LH)/(RH)` 去后缀；`Service Cover→Access Cap Ass'y`；补齐 271001550 / 271001934 / 271001534 / 271001432 / 6S5-R1321-03-00 别名；图册内产品的 `catalogPages` 全部换成新 53 页图册页码，非图册产品清空页码。
- 分类：叶轮 / 叶轮轴 / 叶轮壳体 / 泵体维修包 / 输出套筒独立；滤清器与燃油系统拆开；车身五金与锁扣合并；工具类归位（传动轴拆装工具、缠物钳）。
- 新品 12 项（共 19 个 OEM）：叶轮壳体 p13、旋转环×2 p14、C 型卡簧×2 p15、O 型圈×2 p16、碳环 p17、侧保险杠 p18、Yamaha 轴承壳 p50、空滤 p51、燃油泵组件 p52。产品图从图册页裁图，存于 `public/assets/catalog/`（2026-12-14 已按 300 dpi 重抠，见下）。
- 站点：删除 `/catalog/` 页面与 `public/downloads/speed-product-catalog.pdf`；移除 Footer、404、产品页、family 页 4 处下载入口和 `site.catalogUrl/catalogDownloadUrl`；品牌页空分类加了优雅空状态（Kawasaki 现有 2 个分类 5 个 spec，空状态暂不触发）。
- 脚本：`test-logic.mjs` 改为"可见产品 ≥120 + 同一产品不得拆卡 + 已知合并组回归"；`interaction-qa.mjs` 传动轴阈值 20→17，新增"叶轮≠叶轮轴"和"白色耐磨环一张卡"两条真机断言。

## 验证
`npm run verify` 四道门全绿：Gate 1（8 tests）、Gate 2 构建 207 页、Gate 3（0 errors）、Gate 4（真机 39 项交互断言）。

## 产品图重抠（2026-12-14）
- 81 个图册产品的首图全部从新版 53 页图册（**300 dpi 渲染，2481×3449**）逐零件重抠，存于 `public/assets/catalog/<key>.webp`（文件名沿用旧 review 的 key，12 个新品 + 夹钳用各自文件名）。
- 清晰度说明：PDF 内嵌照片原生有效分辨率约 **200 ppi**（149 张内嵌图里 134 张正好 200 ppi，仅封面 264 ppi）；300 dpi 渲染让矢量尺寸标注/文字以 300 dpi 重新栅格化（更锐利），照片部分平滑上采样 1.5×。成品不降采样、WebP quality=95（PSNR 40–50 dB，视觉无损），81 张合计约 6.3 MB，宽 735–2153 px，满足 2× retina 展示。要更高真实细节只能向客户索要原始高清图（PDF 本身没有更多像素）。
- 抠图规则：只留该产品自己的照片/工程图（传动轴保留齿数、旋转环位置、总长等尺寸标注与 OEM 号），去掉 SPEED logo、页面标题、生活照和其它零件；浅桃色背景替换为纯白。
- 裁切框：旧 46 页 review 框按 1007×1400 → 1654×2300 比例映射（同版式页），合并/新增页（19/27/41/45/53 及 p13–p18、p50–p52）手工定框；逐张核对过。逐产品页码/坐标/尺寸见 `docs/cutout-manifest-2026-12-14.json`；81 张总览见 `docs/product-cutouts-preview-2026-12-14.png`。
- 数据：81 个图册产品 `images[0]` 指向新抠图，`images[1..]` 保留原有阿里实拍图；之前 31 张整页截图（`/assets/products/*`）不再作为产品图；family 封面 `preferredCover` 也换成了新抠图。
- 修正：`pdf-throttle-body` 图册页码由旧 41 改为新 **45**（新 p45 才是 Throttle Body Assy）。
- 未动：非图册产品（40 个，阿里实拍图）与 4 个无图产品；`/assets/catalog/page-01..46.webp` 与部分旧 `/assets/products/*` 仍留在磁盘但已无引用，可后续清理。

## 未做 / 可继续
- 工作区改动**尚未提交**（`git status` 有 M 若干 + 未跟踪 `docs/`、12 张新配图）。
- 53 页图册 PDF（64.5 MB）仍在仓库根目录，**不要提交**（超 Pages/GitHub 体积限制，用户明确不上传）。
- 图册内嵌照片原生仅约 200 ppi（PDF 里没有更高像素）；300 dpi 渲染已把矢量标注渲染到 300 dpi 并把照片上采样 1.5×。若客户要更大尺寸/更高真实细节，需提供原始摄影图。
- 历史文档：`docs/product-classification-audit.md`（核对底稿）、`docs/change-plan-2026-12-13.md`（执行清单）、`docs/Speed PWC 产品分类调整及产品补充确认函（2026-12-13）.docx`（客户确认函，现已不必要）。

