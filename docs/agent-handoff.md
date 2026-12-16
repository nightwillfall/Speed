# Agent Handoff — Speed PWC 产品分类与去重（2026-12-16 最终：仅图册产品）

## 2026-12-16 晚更新 — 官方产品图（整理版 20261216）+ 补上 14 个产品（最新口径，覆盖下方旧口径）

- 用户把归档 `产品图片 整理版 20261216`（75 个含图文件夹 / 279 张图）放进 A 仓库根目录；核对报告见 `docs/folder-image-audit-2026-12-16.md`。**原图归档和 7z 不提交**（已写进 `.gitignore`）。
- **产品图全部换成归档里的官方图**：95 个产品 / 305 张（`public/assets/products/<key>-NN.webp`，webp q90，长边 ≤1500，共约 13 MB）；首图为官方产品卡/尺寸图，后面是多角度实拍图。旧 `/assets/catalog/*`（图册 300dpi 抠图）与 `/assets/alibaba/*` 旧图不再被产品引用（文件保留，便于回退）。
- **补齐 14 个产品（用户确认全部上架）**：Drive Shaft Plug 271002113；Spark Plug KR9EI-8G 296000455；Cover Trailering Kit 295100889；Boarding Ladder 295100747/295100869；Ladder Attachment 292002113；LinQ Locking Anchor Kit 295100858；Stop/Start Switch 277002052/277002327；Reboarding Step 295100494/295100642；M6 Nut Housing 291004813/291006093；Plastite Torx Screw 250000709/250001007；Torx Screw M6×50 250000625/250000708/250001184/250000827；Shock Absorber Assembly 269502271/269502426；Air Shock Absorber Assy 264000145；Rear Corner Bumper 291005083/291005084。`provenance.source = 'folder-archive'`。
- **补别名**：蓝色耐磨环 267000419 + 267000021/267000104/271001236；节气门 6ET-13750-01 + 6ET-13750-00/6S5-13750-00/6S5-13750-10；传动轴 271002212 + 271002142。别名会显示在 OEM 后缀并参与搜索。
- **分类**：新增 `Stop/Start Switch` → `ignition-electrical` 规则；Drive Shaft Plug → `drive-shaft`；其余 11 个配件 → `body-hardware`。20 个 family 不变。
- **数量**：JSON 记录 148（95 可见 + 53 跳转桩）；可见产品 **95**；family 卡片数：drive-shaft 18、ignition-electrical 5、body-hardware 23，其余同下方；构建 A 178 页 / B 177 页。
- 分类封面 `preferredCover` 改为官方图首图；B 版 `.studio img` 改 `object-fit: contain`（官方卡面含标题/尺寸，主图不能裁）。
- 门禁：A/B `npm run verify` 全绿；`test-logic` 阈值改为 ≥90，新增 14 个新品 + 3 组别名回归断言。

## 项目
- 目录：`D:\speed-pwc-web`（A 版，`main` 分支，正式站点）
- B 版：`D:\speed-pwc-web-v2`（`redesign-v2` 分支，新设计，与 A 的产品内容保持同步）
- 仓库：`https://github.com/nightwillfall/Speed.git`，Cloudflare Pages 部署
- 数据：`src/data/products.generated.json`
- 分类逻辑：`src/lib/product-families.ts`
- 门禁：`npm run verify` = test:logic + build + audit:dist + qa:interact

## 最终口径（用户 2026-12-16 拍板）
1. **网站只展示新版 53 页图册里的产品**：图册未收录的 41 个旧站产品全部下架（3 条整艇 listing 一并删除）。全站 81 个产品 = 图册全部产品。
2. 形如 `277001741/277002318` 的斜杠写法 = 同一产品的多个 OEM → 必须一张卡。
3. 网站写法与图册不一致 → 以图册为准。
4. 机脚 `67X-44517-10-00/-5B/-8P/-94` 是同一款 → 一张卡。
5. 图册 PDF 不上传、不进站点：原 PDF 已删，所有下载入口已移除。
6. 同款多 OEM 合并时，被合并的旧记录保留为 301 跳转桩（保外链）。

> 历史：E1（仅图册）→ 12-13 曾改 E2（保留旧站产品，122 个）→ 12-16 用户确认改回 E1（仅图册，81 个）。下架记录按用户要求直接从 JSON 删除。

## 当前状态（数字来自实际构建）
| 指标 | 数值 |
|---|---:|
| JSON 记录 | 134（81 个图册产品 + 53 条 301 跳转桩） |
| 前端可见产品卡 | **81** |
| family 数 | **20**（8 个进 Parts Dial，7 个进首页 orbit） |
| 构建页面 | 164（A 版）/ 163（B 版） |
| 图册 PDF | 站点已无；53 页原文件仍在 A 仓库根目录（未跟踪、已 gitignore） |

变化：138 张卡 → 合并 28 张（18 组同款多 OEM）→ 下架 44 条（41 项图册未收录 + 3 条整艇）→ 新增 12 项图册产品 = **81**。

各 family 卡片数：drive-shaft 17、wear-ring 7、impeller 1、impeller-shaft 1、impeller-housing 1、jet-pump-kit 1、guards 4、output-sleeve 1、carbon-ring-seals 10、gear-unit-assy 1、ignition-electrical 3、ibr-system 5、gaskets-seals 3、engine-mounts 1、engine-internals 1、filtration 5、fuel-system 2、body-hardware 12、controls-grips 2、tools 3。

## 已落地的改动
- 数据：合并 18 组同款（p-024/025 白色耐磨环、机脚 4 号、黑锁扣 3 号、保护罩 4 号等）；纠号 `267000095→267000085`、`267002228→271002228`、`7101008294→710008294`；`269502427(LH)/(RH)` 去后缀；`Service Cover→Access Cap Ass'y`；补齐 271001550 / 271001934 / 271001534 / 271001432 / 6S5-R1321-03-00 别名；`catalogPages` 全部换成新 53 页图册页码。
- 叶轮与叶轮轴彻底分开：`impeller` 只含图册 p46 的 Yamaha 6S5-R1321-04-00/03-00；`impeller-shaft` 只含 267000388。旧工作簿的 3 个 Sea-Doo Propeller（267001044/050/108）和阿里 161mm X-speed 叶轮不在图册，已下架。
- 分类：20 个 family；滤清器与燃油系统拆开；车身五金与锁扣合并；工具类归位。
- 新品 12 项（共 19 个 OEM）：叶轮壳体 p13、旋转环×2 p14、C 型卡簧×2 p15、O 型圈×2 p16、碳环 p17、侧保险杠 p18、Yamaha 轴承壳 p50、空滤 p51、燃油泵组件 p52。
- 站点：删除 `/catalog/` 页面与 `public/downloads/speed-product-catalog.pdf`；移除 Footer、404、产品页、family 页、首页的下载入口和 `site.catalogUrl/catalogDownloadUrl`。
- 脚本：`test-logic.mjs` 改为"可见产品 ≥80 + 同一产品不得拆卡 + 已知合并组回归"；`interaction-qa.mjs`（A 版）传动轴阈值 20→17，新增"叶轮≠叶轮轴"和"白色耐磨环一张卡"两条真机断言；B 版 Playwright 脚本改为 20 个分类、去掉 catalog 路由、示例产品 271002194→267000388。
- B 版同步：产品数据、20 family 分类、抠图、PDF 移除、首页分类卡片 slug、3D hero slug、测试与 README 全部与 A 对齐。

## 验证
`npm run verify` 四道门全绿：A 版（Gate 1 8 tests、构建 164 页、Gate 3 0 errors、Gate 4 真机交互断言）；B 版（Gate 1 8 tests、构建 163 页、Gate 3 0 errors、Playwright 1440/390/320/768/1280 全过）。

## 产品图（2026-12-14，300 dpi）
- 81 个图册产品的首图全部从新版 53 页图册（**300 dpi 渲染，2481×3449**）逐零件重抠，存于 `public/assets/catalog/<key>.webp`。
- 清晰度说明：PDF 内嵌照片原生有效分辨率约 **200 ppi**（149 张内嵌图里 134 张正好 200 ppi，仅封面 264 ppi）；300 dpi 渲染让矢量尺寸标注/文字以 300 dpi 重新栅格化（更锐利），照片部分平滑上采样 1.5×。成品不降采样、WebP quality=95（PSNR 40–50 dB，视觉无损），81 张合计约 6.3 MB，宽 735–2153 px。要更高真实细节只能向客户索要原始高清图（PDF 本身没有更多像素）。
- 抠图规则：只留该产品自己的照片/工程图（传动轴保留齿数、旋转环位置、总长等尺寸标注与 OEM 号），去掉 SPEED logo、页面标题、生活照和其它零件；浅桃色背景替换为纯白。
- 裁切框：旧 46 页 review 框按比例映射（同版式页），合并/新增页手工定框；逐张核对过。逐产品页码/坐标/尺寸见 `docs/cutout-manifest-2026-12-14.json`；81 张总览见 `docs/product-cutouts-preview-2026-12-14.png`。
- 数据：81 个图册产品 `images[0]` 指向新抠图，`images[1..]` 保留原有阿里实拍图；family 封面 `preferredCover` 也换成了新抠图。
- 修正：`pdf-throttle-body` 图册页码由旧 41 改为新 **45**（新 p45 才是 Throttle Body Assy）。
- 磁盘上仍残留一些已无引用的旧图（`/assets/catalog/page-01..46.webp`、部分 `/assets/products/*.webp`），可后续清理。

## 未做 / 可继续
- 53 页图册 PDF（64.5 MB）在 A 仓库根目录，已加入 `.gitignore`，**不要提交**。
- 若之后客户能提供图册之外的配件（如 Sea-Doo 叶轮/螺旋桨、Kawasaki 垫片）或原始高清图，可再补回。
- 历史文档：`docs/product-classification-audit.md`（核对底稿）、`docs/change-plan-2026-12-13.md`（执行清单）、客户确认函 docx（已不必要）。
