# 改动清单（2026-12-13）

> **状态更新（2026-12-16，最终）：按用户确认采用 E1 严格口径 —— 图册未收录的 41 个旧站产品全部下架，全站只保留 81 个图册产品（+53 条 301 跳转桩）；B 版 redesign-v2 同步。**
> 执行结果：138 张卡 → 81 张（合并 −28、下架 −44、新增 +12），family 16 → 20，`npm run verify` 四道门全绿。
> （12-13 曾改 E2 保留旧站产品 122 张，12-16 用户确认改回 E1。）本文保留为决策与执行依据，实际状态以 `docs/agent-handoff.md` 为准。

## 依据与核验
- 依据：你的 4 条规则 + 新版 53 页图册 + 阿里店铺在售 listing（本清单为核对结果，执行前未改任何数据）。
- 核验方式：本机重新渲染的 53 页 PNG（`C:\Users\28200\.claude\projects\D--speed-pwc-web\agy-pdf-pages\p01–p53.png`）逐页目视核对，并再次抽验了 p2 / p8 / p13 / p20 / p42 五页，确认图册版式：**一个产品条目把同款所有 OEM 用 `/` 连写**（如 p8 `277001741/277002318`、p13 `267000540/267000852/271002018`），与你的规则完全一致。

---

## 0. 本次采信的规则（来自你 12-13 的指示）

| # | 规则 | 落地含义 |
|---|---|---|
| R1 | 机脚 `67X-44517-10-00/-5B/-8P/-94` 是同一款零部件 | 4 条记录 + 1 条阿里 listing → 1 张卡，4 个 OEM 都可搜 |
| R2 | 网站只展示图册提到的产品；图册没提到、只有阿里店铺有的，不上架 | 决定"新增"清单只取图册项；同时决定"下架"清单口径（见 §5，需你选口径） |
| R3 | 形如 `277001741/277002318` 的斜杠写法 = 多个 OEM 标注同一产品 | 斜杠号一律合并为一张卡，不拆 |
| R4 | 网站写法与图册不一致时按图册 | 错字、写法、OEM 位数一律以图册为准 |

---

## 1. 现状基线（实测，非估算）

用 esbuild 跑真实的 `getAllFamilies()` 得到：

| 指标 | 数值 |
|---|---:|
| `src/data/products.generated.json` 记录数 | 165 |
| 前端实际产品卡（16 个 family） | **138** |
| family 数 | 16（其中 8 个进 Parts Dial，7 个进首页 orbit） |
| 图册页数 / 体积 | 53 页 / 64.5 MB（仓库根目录，未跟踪） |
| 网站当前对外 PDF | 46 页 / 17.1 MB（`public/downloads/speed-product-catalog.pdf`） |

各 family 卡片数：drive-shaft 23、wear-ring 12、impeller-propeller 9、carbon-ring-kit 5、gear-unit-assy 4、spark-plugs-ignition 8、ibr-system 7、gaskets-seals 13、impeller-guards-sleeves 11、oil-fuel-filters 9、hood-latch-hardware 5、engine-mounts 4、engine-internals 7、mirror-body-trim 15、controls-grips 5、service-tools 1。

---

## 2. 改动 A：同款多 OEM 合并（R1 / R3）

**18 组，卡片 138 → 110（−28 张）。** 合并后一张卡，所有 OEM 写进 `referenceNumbers`，旧 slug 做 `redirectTo`（保留外链与 SEO）。

| # | 产品 | OEM（`/` = 同一产品） | 现在几张卡 | 合并后 |
|---|---|---|---:|---:|
| 1 | White Composite Wear Ring | 277001741 / 277002318 | p-024, p-025 | 1 |
| 2 | Drive Shaft 451mm 18T/18T | 271002105 / 271002205 | p-006, p-007 | 1 |
| 3 | Yellow Sleeve Wear Ring | 267000638 / 267000917 | p-027, p-028 | 1 |
| 4 | Black Ribbed Wear Ring | 267000617 / 267000813 / 267000925 | p-032, p-033, p-034 | 1 |
| 5 | Impeller Guard / Dust Cover | 267000085 / 267000458 / 267000929 / 271002228 | p-059, p-060, p-061, p-062 | 1 |
| 6 | Impeller Protective Sleeve | 267000206 / 271002225 | p-063, p-064 | 1 |
| 7 | Spark Impeller Protective Sleeve | 267000776 / 267000829 | p-065, p-066 | 1 |
| 8 | Protector Sleeve Kit | 271001762 / 271001922 | p-067, p-068 | 1 |
| 9 | Black Hood Latch | 264000019 / 264000091 / 264000164 | p-044, p-045, p-046 + ali-1601746831026（现在错在别的 family） | 1 |
| 10 | Yamaha Engine Mount | 67X-44517-10-00 / -5B / -8P / -94 | p-053～p-056 + ali-1601594566945 | 1 |
| 11 | Gear Unit Assembly 117.8mm 57T | 6ET-17800-10 / 6ET-17800-10-00 | p-074 + ali-1600998706484 + ali-1600999396198 | 1 |
| 12 | New IBR Reverse Track | 无 OEM | p-047 + ali-1601773622445 | 1 |
| 13 | Jet Pump Repair Kit 130–300 | 无 OEM | p-069 + ali-1601440701906 + ali-1601938293786 | 1 |
| 14 | Fuel Pump Filter, Outer | 无 OEM | p-076 + ali-1601773664423 | 1 |
| 15 | Fuel Pump Filter, Inner | 无 OEM | p-077 + ali-1601773698238 | 1 |
| 16 | Fuel Level / Position Sensor | 无 OEM | p-079 + ali-1601773613709 | 1 |
| 17 | Plastic Retainer Clip | **710008294**（图册）/ 7101008294（网站错字） | p-035 + ali-1601080052102 | 1 |
| 18 | Handlebar Grip | 无 OEM | p-052 + ali-1601773772134 + ali-1601773630921 | 1 |

**只补别名、不减少卡片（5 处）**

| 当前 | 要补的 OEM | 依据 |
|---|---|---|
| p-005（271001719） | 补 `271001550` | 图册 p2 同页连写 |
| p-004（271002059） | 补 `271001934` | 阿里 listing 号段同款 |
| p-019（271001724） | 补 `271001534` | 阿里 listing |
| p-020（271001601） | 补 `271001432` | 阿里 listing |
| p-070（6S5-R1321-04-00） | 补 `6S5-R1321-03-00`，并补 `reference` 外的 `referenceNumbers` | 图册 p46 |

---

## 3. 改动 B：按图册纠正写法（R4）

| 位置 | 现在 | 改成 | 依据 |
|---|---|---|---|
| p-059 | `267000095` | `267000085` | 图册 p23 |
| p-062 | `267002228` | `271002228` | 图册 p23 |
| p-035 | `7101008294` | `710008294` | 图册 p19（阿里 listing 也是 710008294） |
| p-037 / p-038 | `269502427(LH)` / `269502428(RH)` | reference 改为纯号 `269502427` / `269502428`，LH/RH 写进名称 | 图册 p26 号段 |
| p-054 / p-055 / p-056 | referenceNumbers 被截断成 `67X-44517-10-5`、`-10-8`、`-10-94` | `-5B`、`-8P`、`-94` | 图册 p48 |
| p-051 | 名称 `Service Cover` | `Access Cap Ass'y`（图册名） | 图册 p38 |
| 图册页号 | 数据里 `catalogPages` 仍是**旧 46 页图册**的页码（如 Yamaha 拆装工具记 38，实际新图册在 p42） | 换成新图册页码，或直接清空 | 新图册逐页核对 |

---

## 4. 改动 C：分类拆分与归位（family 结构）

硬要求：**叶轮 ≠ 叶轮轴**。建议 18 个 family（现在 16 个）：

| 新 family | 来源 | 卡片数（合并后） | 说明 |
|---|---|---:|---|
| Drive Shaft | 原 drive-shaft | 17 | 工具 p-085 移出 |
| **Impeller**（新） | 从 impeller-propeller 拆出 | 5 → 见 §5 | 叶轮单独一类 |
| **Impeller Shaft**（新） | 拆分 | 2 | 267000388 + 叶轮轴螺母 |
| **Impeller Housing**（新） | 图册 p13 | 1 | 图册新品 |
| **Jet Pump Repair Kit**（新） | 拆分 | 1 | 130–300 泵体维修包 |
| Wear Ring | 原 wear-ring | 8 | |
| Guards & Protective Sleeves | 原 impeller-guards-sleeves | 4 | 输出套筒移出 |
| **Output Sleeve**（新） | 拆分 | 1 | 420947573 |
| Carbon Ring & Driveline Seals | 原 carbon-ring-kit | 12 | 6 张原有 + 7 项图册新品 |
| Gear Unit Assembly | 原 gear-unit-assy | 2 | |
| **Engine Bearings & Internals** | 原 engine-internals | 7 → 见 §5 | |
| Gaskets & Seals | 原 gaskets-seals | 13 → 见 §5 | |
| Engine Mounts | 原 engine-mounts | 1 | 机脚合并 |
| Ignition & Electrical | 原 spark-plugs-ignition | 8 | |
| **Filtration**（拆分） | 原 oil-fuel-filters | 4 | 只留滤清器 |
| **Fuel System**（拆分） | 原 oil-fuel-filters | 3 | 燃油泵/油位传感器 |
| IBR System | 原 ibr-system | 6 | |
| Body & Hardware | 原 mirror-body-trim + hood-latch-hardware | 15 | 合并两个碎分类 |
| Handlebar Grips & Controls | 原 controls-grips | 2 | |
| Tools | 原 service-tools | 3 | 移入传动轴工具、缠物钳 |

同时修正的错分类：
- p-085 Yamaha 传动轴拆装工具：drive-shaft → Tools
- ali 缠物钳（Tangled Object Pliers）：Body → Tools
- ali 燃油泵总成 275500996：Body → Fuel System
- 油滤从 Ignition 移出到 Filtration
- 锌阳极 p-075：Body 里归位到 Body & Hardware（不再挂 Controls）

**另外发现的结构性 bug**：现在的去重只在同一个 family 内部做，`ali-1601746831026`（黑锁扣）因为被分到 mirror-body-trim、而 p-044/045/046 在 hood-latch-hardware，所以同一产品在**两个分类里各出现一次**；泵体维修包、新 IBR 轨道也是同样情况。修法：先全局分类再统一去重（或合并 family 后自然消失）。

---

## 5. 改动 D：图册有、网站没有 → 新增（12 项 / 19 个 OEM）

| # | 产品 | OEM | 图册页 |
|---|---|---|---:|
| 1 | Impeller Housing | 267000540 / 267000852 / 271002018 | 13 |
| 2 | Rotary Ring | 271002215 | 14 |
| 3 | Rotary Ring | 271002219 | 14 |
| 4 | C-Clip | 271001577 / 271001433 | 15 |
| 5 | C-Clip | 271002163 | 15 |
| 6 | O-Ring | 293300220 | 16 |
| 7 | O-Ring | 293300226 | 16 |
| 8 | Carbon Ring（单件） | 271002109 | 17 |
| 9 | Lateral Bumper 2800mm | 291005510 | 18 |
| 10 | Housing Bearing | 6S5-45332-00 / 6S5-45332-94 / 6S5-G5332-00 | 50 |
| 11 | Air Cleaner | 6S5-E4451-00-00 / 6S5-E4451-01-00 / 6AP-E4451-00-00 | 51 |
| 12 | Fuel Pump Comp | 6S5-13907-02-00 / 6S5-13907-05-00 | 52 |

注：这些新品目前**没有产品图**。可选做法：从图册 PDF 对应页裁出产品图（我有 53 页 300dpi PNG，可直接裁），或先用 family 封面图占位。

---

## 6. 改动 E：下架清单 —— 需要你选口径（唯一的分歧点）

按 R2 字面执行，下面 **41 张卡**会被下架（它们只出现在阿里店铺，图册 53 页里没有）。但下架后有几个分类会被抽空，所以请你选一种：

| 口径 | 做法 | 结果 |
|---|---|---|
| **E1 严格**（按 R2 字面） | 图册没收录的一律下架 | 138 → 110 → **69 张**，+12 新品 = **81 张**；Impeller 只剩 1 个、Impeller Shaft 只剩 1 个、Engine Internals 只剩 1 个、Gaskets 只剩 3 个 |
| **E2 只拦新增**（推荐） | 图册有的照加；已上架的产品保留不动；只把"阿里独有新品"不上架 | 138 → 110，+12 新品 = **122 张**；分类结构完整 |

**E1/E2 差异涉及的 41 项（按分类）：**

| family | 会被下架的产品（OEM / 名称） | 数量 |
|---|---|---:|
| Drive Shaft | Yamaha 1.8 夹紧套、Yamaha PVC 传动轴固定器、2 条无 OEM 的阿里传动轴 | 4 |
| Impeller | 161mm X-speed 叶轮、267001044、267001050、267001108 | 4 |
| Impeller Shaft | 叶轮轴螺母 250100104 | 1 |
| Wear Ring | Yamaha 155mm 不锈钢耐磨环 6CR-R1312-00-00 | 1 |
| Carbon Ring | 420832648 波纹管轴承、1503 碳环组 | 2 |
| Gear Unit Assy | 离合器惰轮 6S5-W1783-20-00 组 | 1 |
| IBR | 271002194 波纹管（用途未确认） | 1 |
| Gaskets & Seals | 6BH-14126-00、6BH-14613-00-00、6ET-14613-00-00、6S5-14613-00、6BH-11181-00-00、Kawasaki 11004-0742 / 11060-1905 / 11061-3742 / 11061-3762、气门油封 51Y-12119-00-00 | 10 |
| Engine Internals | 6S5-11416-10-00、6S5-11656-60-00、6S5-11654-10-00、6S5-11603-01-00、6S5-12111-01-00、6S5-12121-00-00、黑色主轴瓦 | 7 |
| Filtration | Kawasaki 机油滤 16097-0003/0007 | 1 |
| Fuel System | 燃油泵总成 275500996 | 1 |
| Ignition | Sea-Doo 启动机 420888995、Yamaha 启动机 6S5-81800-00-00、点火线圈 296000307、凸轮传感器 420664046、2013–14 线束 | 5 |
| Body & Hardware | Can-Am M6 螺栓 420440561、Yamaha 2 冲程散件 listing、手柄 277001958 | 3 |
| **合计** | | **41** |

**另外 16 项"阿里独有、图册没有"本来就不在网站上**（登船梯、拖车罩、减震、LinQ 锚座、M6 螺母座、螺丝、启停开关、后角保险杠、KR9EI 火花塞、凸轮轴衬套、传动轴塞、推进轴等）——无论选 E1 还是 E2，都按 R2 不新增。

---

## 7. 改动 F：图册 PDF 替换（有一个硬技术问题）

- `src/config/site.ts: catalogDownloadUrl = '/downloads/speed-product-catalog.pdf'` → 换成新图册。
- 文案要同步：`src/pages/catalog.astro` 3 处（description、H1、按钮 "46p · 17.9 MB"）+ `src/components/Footer.astro:48`（"46-Page PDF Catalog (17.9 MB)"）→ 53 页 / 实际体积。
- **风险**：新图册 64.5 MB，超过 Cloudflare Pages 单文件 25 MiB 上限，直接替换会导致部署失败（`wrangler pages deploy` 报 file too large）。三种处理：
  1. 压缩到 <25 MB（图片降采样/JPEG 重编码，建议 gs/mutool，53 页仍可读）；
  2. 拆成分册（如 1–26 页 + 27–53 页两个 PDF）；
  3. 放 R2/对象存储，站点只放外链。
  → 需要你定，我倾向 1（体积可控、链接不变）。

---

## 8. 改动 G：代码与门禁影响清单

| 文件 | 要改什么 |
|---|---|
| `src/data/products.generated.json` | 合并/改名/改号/新增/下架（§2–§6） |
| `src/lib/product-families.ts` | `FAMILY_DEFS` 扩到 18 个；`classifyFamilySlug` 增加 Impeller / Impeller Shaft / Housing / Output Sleeve / Jet Pump Kit / Filtration / Fuel System / Tools 规则；去重改为**跨 family 全局**；`preferredCover` 给新 family 配封面 |
| `src/data/family-specs.ts` | 传动轴/耐磨环的 spec 按新 OEM 键补；新 OEM（271001550 等）加尺寸 |
| `src/pages/index.astro` | 首页 orbit 7 个 key + Parts Dial 8 个入口需按新 slug 重绑（`SHOWROOM_KEYS`、`{slug,num,label,slideImg,bgKey}` 数组）；`/assets/parts/slide-*.webp` 需对应 |
| `src/components/PartsDialStage.astro` | 依赖 `getDialFamilies()`，slug 改了要复查文案/图标映射 |
| `src/components/Hero3DStage.astro` | 依赖 `getOrbitFamilies()`，同上 |
| `src/pages/about.astro` | 硬编码链接 `/products/family/impeller-propeller/` → `/products/family/impeller/`；`Drive Shafts (N)` 数字会变 |
| `src/pages/404.astro`、`support.astro` | 硬编码 `drive-shaft` 链接，slug 不变则无需改 |
| `src/pages/products/family/[family].astro` | 自动按 family 生成，新增分类自动出页；封面缺图会回退 logo |
| `src/pages/catalog.astro` + `SiteFooter` | 图册页数/体积文案 |
| `scripts/test-logic.mjs:71` | `visible.length >= 130` 会失败（E2 后 122，E1 后 82）→ 改成新的有效不变式（如"可见产品无同款多 OEM 重复"） |
| `scripts/interaction-qa.mjs:317` | `Drive Shaft 变体 >= 20` 会失败（合并后 17）→ 改成实际数量 |
| `scripts/interaction-qa.mjs:300` | `family-card >= 16` → 18 个 family 仍满足 |
| `public/downloads/` | 新 PDF（压缩后）+ 删除旧 46 页文件 |
| `docs/product-classification-audit.md` | 事后标注哪些已执行 |

---

## 9. 需要你拍板的三件事

1. **§6 口径**：E1（严格只留图册产品，70+12=82 张）还是 E2（只拦新增，110+12=122 张）？我建议 E2，理由：E1 会把 Impeller 拆成 1 张、Gaskets 拆成 3 张，客户看到会以为网站产品变少了；而且这 40 项都是阿里店铺在卖的型号。
2. **图册 PDF 处理**：压缩到 <25 MB / 拆两册 / 放 R2？
3. **新品配图**：从图册页码裁产品图（推荐），还是先用 family 封面占位？

确认后我按 A → B → C → D → F → verify 的顺序做，每步跑 `npm run verify`。
