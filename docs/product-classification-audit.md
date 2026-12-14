# Speed PWC 产品核对与分类表（2026-12-11）

数据来源：
- 新版图册 `20261128斯彼德-SPEED2.0.pdf`（53 页，逐页核对）
- 网站 `src/data/products.generated.json`（165 条原始记录）
- 阿里巴巴店铺 `https://yhspeed.en.alibaba.com/productlist.html`（154 个在售 listing）

## 0. 结论摘要

| 指标 | 数量 |
|---|---:|
| 网站原始记录 | 165 |
| 前端实际展示变体（16 个 family） | 138 |
| 其中同一产品的重复卡片 | 22 |
| 合并后唯一产品（估算） | 约 116 |
| 新图册有、网站缺失的 OEM/产品 | 约 19 项 |
| 店铺在售、网站没有的 listing | 约 25 项 |

核心问题不是"产品太少"，而是：
1. **同款多 OEM 被拆成多张卡片**（最典型：277001741 / 277002318）。
2. **分类按来源表原样堆叠**：`Plastic Parts`、`Other PWC Parts` 成了垃圾桶；叶轮、叶轮轴、叶轮壳体、保护套全部塞在 `impeller-propeller`。
3. **存在错字 OEM**：`267000095`（应为 267000085）、`267002228`（应为 271002228）、`7101008294`（图册为 710008294，待确认）。
4. **工具/滤清器/燃油泵被分错 family**：拆装工具进了传动轴，油泵进了车身件，油滤在电气类。

## 1. 阿里巴巴店铺分类的真实情况（必须先说明）

店铺公开的 "Product categories" 只有 11 个：

| 店铺分类 | 性质 |
|---|---|
| DRIVE SHAFT | 产品类型 |
| OUTPUT SLEEVE | 产品类型 |
| GEAR UNIT ASSY | 产品类型 |
| Drive Gear Bearing | 产品类型，但内容混装（轴承、垫片、气门、活塞环） |
| Tool | 产品类型 |
| Other Accessories | 杂项 |
| Sea Doo | 品牌 |
| YAMAHA | 品牌 |
| Kawasaki | 品牌 |
| DARE D´ANCRAGE | 杂项（塑料卡扣/螺丝/锁扣/垫片混装） |
| Ungrouped | 未分组 |

店铺分类里 **没有 Impeller、没有 Impeller Shaft、没有 Wear Ring 分类**；耐磨环反而被放进 `Drive Gear Bearing` / `GEAR_UNIT_ASSY`。如果"严格照搬"店铺分类，叶轮和叶轮轴仍然会混在一起，和你的要求冲突。

因此本表采用：**保留店铺已有的 4 个产品类型组名（Drive Shaft / Output Sleeve / Gear Unit Assy / Tool），其余按新图册的产品页细分；品牌（Sea-Doo / Yamaha / Kawasaki）作为筛选维度，不再当产品分类。**

## 2. 站点重复卡片清单（必须合并）

| # | 同一产品 OEM / 别名 | 当前重复记录 | 处理 |
|---|---|---|---|
| 1 | **277001741 / 277002318** | p-024、p-025（两张都叫 White Composite） | 合并为 1 个产品，两个 OEM 都可搜 |
| 2 | 271002105 / 271002205 | p-006、p-007（两张 451mm） | 合并 |
| 3 | 267000638 / 267000917 | p-027、p-028（两张 Yellow Sleeve） | 合并 |
| 4 | 267000617 / 267000813 / 267000925 | p-032、p-033、p-034（三张 Black Ribbed） | 合并 |
| 5 | 267000085 / 267000458 / 267000929 / 271002228 | p-059（错字 267000095）、p-060、p-061、p-062（错字 267002228） | 合并为 1 张，修正错字 |
| 6 | 267000206 / 271002225 | p-063、p-064 | 合并 |
| 7 | 267000776 / 267000829 | p-065、p-066 | 合并 |
| 8 | 271001762 / 271001922 | p-067、p-068 | 合并 |
| 9 | 264000019 / 264000091 / 264000164 | p-044、p-045、p-046 + ali-1601746831026 | 合并为 1 张 |
| 10 | 67X-44517-10-00 / -5B / -8P / -94 | p-053、p-054、p-055、p-056 + ali-1601594566945 | 合并为 1 张（若确认是不同修订版则做变体） |
| 11 | 271001550 / 271001719 | 只有 p-005（271001719） | 补 271001550 别名，否则搜不到 |
| 12 | 271002072 / 271001761 / 271001923 | p-003 + 2 个 redirect | 保留 redirect，referenceNumbers 补全 3 个 |
| 13 | 6ET-17800-10 / 6ET-17800-10-00 | p-074、ali-1600998706484 | 合并 |
| 14 | 6S5-R1321-04-00 / 6S5-R1321-03-00 | p-070（别名缺失） | 补 03-00 别名 |
| 15 | 271001974 | p-013 + 5 条阿里 listing | 只保留 1 张卡片 |
| 16 | 6ET-17800-10 | p-074 + 4 条阿里 listing + ali-1600999396198（无 OEM） | 只保留 1 张 |
| 17 | 420947573 | p-057 + 阿里 listing（跨 two categories） | 只保留 1 张 |
| 18 | 293730071 | p-036 + ali-1601079986162 | 只保留 1 张 |
| 19 | 420956744 | p-082 + ali-1601773657572 | 只保留 1 张 |
| 20 | 271002059 / 271001934 | p-004 + 4 条阿里 listing | 只保留 1 张 |
| 21 | 271002220 | p-009 + ali-1601296377652 | 只保留 1 张 |
| 22 | 新/旧 IBR 轨道 | p-047 / p-048 与 ali-1601773622445 | 新轨道合并，旧轨道保留 |

> 前端 family 生成逻辑只对 `alibaba-export` 记录做 UI 去重，`local-workbook` 之间的重复会照样显示，所以第 1–10 组是目前真实可见的重复卡片。

## 3. 建议的新分类与详细产品表

说明：`OEM / 别名` 一栏中，用 `/` 连接的都是**同一个产品的多个 OEM 号**，必须是一张卡片；不同行才是不同产品。

### 3.1 传动轴 Drive Shaft（对应店铺 DRIVE SHAFT）
| # | 产品 | OEM / 别名（同款合并） | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Drive Shaft 457mm 18T/18T | 271002072 / 271001761 / 271001923 | p2 | p-003（2 个 redirect） | 保留，补全 3 个 OEM |
| 2 | Drive Shaft 529.5mm 18T/22T | 271002059 / 271001934 | p2 | p-004 + 4 条阿里重复 | 合并为 1 张 |
| 3 | Drive Shaft 591.5mm 22T/28T | 271001550 / 271001719 | p2 | p-005 只有 271001719 | 补 271001550 |
| 4 | Drive Shaft 451mm 18T/18T | 271002105 / 271002205 | p3 | p-006、p-007 | 合并 |
| 5 | Drive Shaft 591.5mm 22T/22T | 271002004 | p3 | p-008 | 保留 |
| 6 | Drive Shaft 630mm 22T/28T | 271002220 | p3 | p-009 + 阿里重复 | 合并 |
| 7 | Drive Shaft 642mm 22T/28T | 271002103 | p4 | p-010 | 保留 |
| 8 | Drive Shaft 631mm 22T/28T | 271002274 | p4 | p-011 | 保留 |
| 9 | Drive Shaft 536.3mm 22T/28T | 271002217 | p4 | p-012 | 保留 |
| 10 | Drive Shaft 591.5mm 22T/28T | 271001974 | p5 | p-013 + 5 条阿里重复 | 合并 |
| 11 | Drive Shaft 591.5mm 22T/28T | 271002098 | p5 | p-014 | 保留 |
| 12 | Drive Shaft 581mm 22T/28T | 271002214 | p5 | p-015 | 保留 |
| 13 | Drive Shaft 580.6mm 22T/22T | 271002210 | p6 | p-016 | 保留 |
| 14 | Drive Shaft 591.5mm 22T/22T | 271002097 | p6 | p-017 | 保留 |
| 15 | Drive Shaft 536.3mm 22T/22T | 271002212 | p6 | p-018 | 保留 |
| 16 | Drive Shaft 592mm 22T/22T | 271001724 / 271001534 | p7 | p-019 | 补店铺别名 |
| 17 | Drive Shaft 631mm 22T/28T | 271001601 / 271001432 | p7 | p-020 | 补店铺别名 |
| 18 | Drive Shaft Plug | 271002113 | — | 无 | 店铺在售，待补 |
| 19 | Propulsion Shaft | 271002142 | — | 无 | 店铺在售，待补 |
| 20 | Yamaha 1.8 Drive Shaft Clamping Sleeve | 无 OEM | — | ali-1601589611285 | 保留 |
| 21 | Yamaha PVC Drive Shaft Fixator | 无 OEM | — | ali-1601565169545 | 从传动轴移到"传动轴附件/车身五金" |

### 3.2 叶轮 Impeller（新分类，不再和叶轮轴混在一起）
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Sea-Doo 161mm X-speed Impeller | 无 OEM | — | ali-1601440839315（现在 Other PWC Parts） | 改分类 |
| 2 | Yamaha Impeller | 6S5-R1321-04-00 / 6S5-R1321-03-00 | p46 | p-070 + 阿里重复 | 合并并补 03-00 |
| 3 | Propeller / Impeller | 267001044 | — | p-072 | 归入叶轮 |
| 4 | Propeller / Impeller | 267001050 | — | p-071 | 归入叶轮 |
| 5 | Propeller / Impeller | 267001108 | — | p-073 | 归入叶轮 |

### 3.3 叶轮轴 Impeller Shaft（独立分类）
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Impeller Shaft 125.5mm | 267000388 | p22 | p-058（现在 impeller-propeller） | 独立出来 |
| 2 | Impeller Shaft Nut | 250100104 / 014-915 | — | ali-1601608215919 | 归入叶轮轴五金 |

### 3.4 叶轮壳体 Impeller Housing
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Impeller Housing | 267000540 / 267000852 / 271002018 | p13 | 无 | 新增（图册新品） |

### 3.5 泵体维修包 Jet Pump Repair Kit
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Impeller Housing Repair Kit 130-300 | 无 OEM（含 271002072 轴等） | p40 | p-069、ali-1601938293786、ali-1601440701906 | 三个来源合并为 1 张 |

### 3.6 耐磨环 Wear Ring
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | White Composite Wear Ring | **277001741 / 277002318** | p8 | p-024、p-025 | **必须合并** |
| 2 | Black Slotted Wear Ring | 277001874 | p8 | p-026 | 保留 |
| 3 | Yellow Sleeve Wear Ring | 267000638 / 267000917 | p9 | p-027、p-028 | 合并 |
| 4 | Blue Sleeve Wear Ring | 267000419 / 267000021 / 267000104 / 271001236 | p9 | p-029 | 补店铺别名 |
| 5 | Grey Sleeve Wear Ring | 267000372 | p9 | p-030 | 保留 |
| 6 | Orange Sleeve Wear Ring | 267000897 | p9 | p-031 | 保留 |
| 7 | Black Ribbed Wear Ring | 267000617 / 267000813 / 267000925 | p10 | p-032、p-033、p-034 | 合并为 1 张 |
| 8 | Yamaha 155mm Stainless Wear Ring | 6CR-R1312-00-00 | — | ali-1601565209224 | 保留 |

### 3.7 叶轮保护罩 / 保护套 Guards & Sleeves
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Impeller Boot Guard / Dust Cover | 267000085 / 267000458 / 267000929 / 271002228 | p23 | p-059（错字 267000095）、p-060、p-061、p-062（错字 267002228） | 合并 + 修正错字 |
| 2 | Impeller Protective Sleeve | 267000206 / 271002225 | p23 | p-063、p-064 | 合并 |
| 3 | Spark Impeller Protective Sleeve | 267000776 / 267000829 | p24 | p-065、p-066 | 合并 |
| 4 | Protector Sleeve Kit | 271001762 / 271001922 | p25 | p-067、p-068 | 合并 |

### 3.8 输出套筒 Output Sleeve（对应店铺 OUTPUT SLEEVE）
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Output Sleeve 18T / 69mm | 420947573 | p12 | p-057 + 阿里重复（跨分类） | 独立分类，只留 1 张 |

### 3.9 碳环 / 传动轴密封件 Carbon Ring & Driveline Seals
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Carbon Ring Kit | 295501204 | p11 | p-021 | 保留 |
| 2 | Carbon Ring Kit Assembly | 295501206 | p11 | p-023 | 保留 |
| 3 | Carbon Ring（单件） | 271002109 | p17 | 无 | 新增 |
| 4 | Drive Shaft Bellow Boot & Bearing | 420832648 | — | ali-1601443940150（现在 Other） | 改分类 |
| 5 | 1503 Carbon Rings Set | 无 OEM | — | ali-1601440709891（现在 Other） | 改分类 |
| 6 | Carbon Ring Repair Kit 2017-2020 GTX/RXT | 无 OEM | p41 | p-022 | 保留 |
| 7 | Rotary Ring | 271002215 | p14 | 无 | 新增 |
| 8 | Rotary Ring | 271002219 | p14 | 无 | 新增 |
| 9 | C-Clip | 271001577 / 271001433 | p15 | 无 | 新增 |
| 10 | C-Clip | 271002163 | p15 | 无 | 新增 |
| 11 | O-Ring | 293300220 | p16 | 无 | 新增 |
| 12 | O-Ring | 293300226 | p16 | 无 | 新增 |

> 若要保持图册颗粒度，可把 7–12 再拆成 Rotary Ring / C-Clip / O-Ring 三个子分类。

### 3.10 齿轮装置总成 Gear Unit Assy（对应店铺 GEAR UNIT ASSY）
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Gear Unit Assembly 117.8mm 57T | 6ET-17800-10 / 6ET-17800-10-00 | p43 | p-074 + 5 条阿里重复 | 合并为 1 张 |
| 2 | Clutch Idler Gear | 6S5-W1783-20-00 / 6S5-17585-10-00 / 6S5-17800-20-00 | — | ali-1601565197351 | 保留 |

### 3.11 发动机轴承与内部件 Engine Bearings & Internals
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Housing Bearing | 6S5-45332-00 / 6S5-45332-94 / 6S5-G5332-00 | p50 | 无（店铺有 2 条） | 新增 |
| 2 | Crankshaft Plane Bearing | 6S5-11416-10-00 | — | ali-1601664854373 | 保留 |
| 3 | Camshaft Connecting Rod Bushing | 6S5-11416-20-00 | — | 无（店铺有 2 条） | 新增 |
| 4 | Rod Bearing | 6S5-11656-60-00 | — | ali-1601664529265 | 保留 |
| 5 | Connecting Rod Bolt | 6S5-11654-10-00 | — | ali-1601664594010 | 保留 |
| 6 | Piston Ring Set (STD) | 6S5-11603-01-00 | — | ali-1601664484783 | 保留 |
| 7 | Intake Valve RACE | 6S5-12111-01-00 | — | ali-1601664536440 | 保留 |
| 8 | Exhaust Valve | 6S5-12121-00-00 | — | ali-1601664495752 | 保留 |
| 9 | Valve Stem Seal | 51Y-12119-00-00 | — | ali-1601664522645（现在 Gaskets） | 移到这里 |
| 10 | Main Bearing (Black) | 无 OEM | — | ali-1601664471569 | 保留 |

### 3.12 垫片与密封 Gaskets & Seals
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Paper Gasket | 6S5-13563-00 | p44 | p-084 | 保留 |
| 2 | Intake Manifold Gasket | 6BH-13645-00-00 | p49 | p-086 | 保留 |
| 3 | Intake Manifold Gasket | 6BH-14126-00 | — | 阿里 | 保留 |
| 4 | Exhaust Manifold Gasket | 6BH-14613-00-00 / 007-594-19 | — | 阿里 | 保留 |
| 5 | Exhaust Manifold Gasket | 6ET-14613-00-00 | — | 阿里 | 保留 |
| 6 | Exhaust Gasket | 6S5-14613-00 | — | 阿里 | 保留 |
| 7 | Head Gasket | 6BH-11181-00-00 / 6JC-11181-00-00 | — | 阿里 | 保留 |
| 8 | Kawasaki Head Gasket | 11004-0742 / 11004-074 | — | 阿里（两个号写法不一致） | 保留，标注待确认 |
| 9 | Kawasaki Head Cover Gasket | 11060-1905 / 11061-0090 | — | 阿里 | 保留 |
| 10 | Kawasaki Exhaust Manifold Gasket | 11061-3742 | — | 阿里 | 保留 |
| 11 | Kawasaki Exhaust Pipe Gasket | 11061-3762 | — | 阿里 | 保留 |
| 12 | Water Inlet Gasket | 271002029 | p32 | p-078 | 保留 |

### 3.13 机脚 Engine Mounts
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Mount Rubber | 67X-44517-10-00 / -5B / -8P / -94 | p48 | p-053、p-054、p-055、p-056 + 阿里 | 合并为 1 张；若确认是不同修订版再拆变体 |

### 3.14 点火与电气 Ignition & Electrical
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Spark Plug CR9EB | 415129403 / 415130795 / 420297925 | p20 | 阿里 | 保留 |
| 2 | Spark Plug DCPR8E | 420297630 / 715901051 / 715900642 | p20 | 阿里 | 保留 |
| 3 | Spark Plug DCPR9E | 420297947 / 296000421 | p21 | 阿里 | 保留 |
| 4 | Spark Plug KR9EI-8G | 296000455 | — | 无（店铺有） | 新增 |
| 5 | Electric Starter | 420888995 | — | 阿里 | 保留 |
| 6 | Starter (Yamaha) | 6S5-81800-00-00 | — | 阿里 | 保留 |
| 7 | Ignition Coil Kit | 296000307 | — | 阿里 | 保留 |
| 8 | Camshaft Position Sensor | 420664046 | — | 阿里 | 保留 |
| 9 | Wiring Harness 2013-2014 GTR/GT/SE 130 | 无 OEM | — | 阿里 | 保留 |
| 10 | Stop/Start Switch | 277002052 / 277002327 | — | 无（店铺有） | 新增，归电气 |

### 3.15 滤清器 Filtration
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Oil Filter Spark/GTI 90 | 420956123 | p35 | p-081 | 保留 |
| 2 | Oil Filter RXP/RXT/GTX 等 | 420956744 | p36 | p-082 + 阿里重复 | 合并 |
| 3 | Kawasaki Oil Filter Assembly | 16097-0003 / 16097-0007 | — | 阿里 | 保留 |
| 4 | Fuel Pump Filter, Outer | 无 OEM | p31 | p-076 + 阿里 | 合并 |
| 5 | Fuel Pump Filter, Inner | 无 OEM | p31 | p-077 + 阿里 | 合并 |
| 6 | Air Cleaner | 6S5-E4451-00-00 / 6S5-E4451-01-00 / 6AP-E4451-00-00 | p51 | 无（店铺有） | 新增 |

### 3.16 燃油系统 Fuel System
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Fuel Pump Assembly | 275500996 | — | ali-1601658089988（现在 Body Trim） | 改分类 |
| 2 | Fuel Pump Comp | 6S5-13907-00 ~ 6S5-13907-05 | p52 | 无（店铺有） | 新增 |
| 3 | Fuel Level / Position Sensor | 无 OEM | p34 | p-079 + 阿里 | 合并 |

### 3.17 IBR 倒挡系统
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | IBR Actuator Bridge Gear | 无 OEM | p27 | p-039 | 保留 |
| 2 | IBR Slider | 无 OEM | p27 | p-040 | 保留 |
| 3 | IBR Bellows | 268000186 | p28 | p-041 | 保留 |
| 4 | Bellows（待确认是否 IBR） | 271002194 | — | p-042 | 先保留，确认用途 |
| 5 | New IBR Reverse Track | 无 OEM | p30 | p-047 + ali-1601773622445 | 合并 |
| 6 | Old IBR Reverse Track | 无 OEM | p30 | p-048 | 保留 |

### 3.18 车身与五金 Body & Hardware
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Glove Box Latch | 264000133 | p29 | p-043 | 保留 |
| 2 | Black Hood Latch | 264000019 / 264000091 / 264000164 | p29 | p-044、p-045、p-046 + 阿里 | 合并为 1 张 |
| 3 | Spring Latch | 269003083 | p33 | p-049 | 保留 |
| 4 | Stud Receiver | 269003085 | p34 | p-080 | 保留 |
| 5 | Mirror Cover LH | 269502427 | p26 | p-037 | 保留（左右是不同产品，不合并） |
| 6 | Mirror Cover RH | 269502428 | p26 | p-038 | 保留 |
| 7 | Speaker Grille | 278003466 | p37 | p-050 | 保留 |
| 8 | Access Cap Ass'y | 291004481 | p38 | p-051（现叫 Service Cover） | 改英文名 |
| 9 | Lateral Bumper 2800mm | 291005510 | p18 | 无（店铺有） | 新增 |
| 10 | Rear Corner Bumper LH/RH | 291005083 / 291005084 | — | 无（店铺有） | 新增 |
| 11 | Zinc Anode | 271001920 | p12 | p-075（现在 Controls） | 改分类 |
| 12 | Plastic Retainer Clip | 710008294 / 7101008294（待确认） | p19 | p-035 + 阿里 | 合并前先确认错字 |
| 13 | Plastic Screw | 293730071 | p19 | p-036 + 阿里 | 合并 |
| 14 | Handlebar Grip | 无 OEM | p39 | p-052 + 2 条阿里 | 合并为 1 张 |
| 15 | Handle Grip 277001958 | 277001958 | — | 阿里 | 保留（与 14 不同号） |
| 16 | Can-Am M6 Bolt | 420440561 | — | 阿里 | 保留 |
| 17 | M6 Nut Housing | 291004813 / 291006093 | — | 无（店铺有） | 新增 |
| 18 | Torx Screw M6×50 | 250000625 / 250000708 / 250001184 / 250000827 | — | 无（店铺有） | 新增 |
| 19 | Plastite Torx Screw | 250000709 / 250001007 | — | 无（店铺有） | 新增 |
| 20 | Shock Absorber Assembly | 269502271 / 269502426 | — | 无（店铺有） | 新增 |
| 21 | Air Shock Absorber Assy | 264000145 | — | 无（店铺有） | 新增 |
| 22 | Cover Trailering Kit | 295100889 | — | 无（店铺有） | 新增，待确认 |
| 23 | Boarding Ladder | 295100747 / 295100869 | — | 无（店铺有） | 新增，待确认 |
| 24 | Ladder Attachment | 292002113 | — | 无（店铺有） | 新增，待确认 |
| 25 | LinQ Locking Anchor Kit | 295100858 | — | 无（店铺有） | 新增，待确认 |
| 26 | Reboarding Step | 295100494 / 295100642 | — | 无（店铺有） | 新增，待确认 |
| 27 | PVC Drive Shaft Fixator | 无 OEM | — | ali-1601565169545 | 从传动轴移到这里 |

### 3.19 工具 Tools（对应店铺 Tool）
| # | 产品 | OEM / 别名 | 图册页 | 站点现状 | 处理 |
|---|---|---|---|---|---|
| 1 | Yamaha Impeller Installation & Removal Tool | 无 OEM | p42 | p-083 | 保留 |
| 2 | Yamaha Drive Shaft Disassembly & Assembly Tool | 无 OEM | p47 | p-085（现在传动轴） | 移到工具 |
| 3 | Tangled Object Pliers Tool | 无 OEM | p53 | ali-1601896140275（现在车身） | 移到工具 |
| 4 | Spring Lock Tool | 269003083 / 269003085 | — | 无（店铺有） | 新增，待确认 |

### 3.20 其他 / 排除
| 项目 | 处理 |
|---|---|
| 二手 RXT300、二手整艇（1601597979708 / 1601610557198 / 1601796289735） | 保持排除，不上架 |
| Yamaha 2-stroke 整机/散件 listing（1601565102891） | 待确认是整机还是配件，暂放 Other Accessories |
| 店铺 154 个 listing 中约 25 个未上网站 | 见 3.18 / 3.11 / 3.15，建议按"是否零售配件"逐个确认后补 |

## 4. 分类对照（旧 → 新）

| 旧分类 / family | 问题 | 新分类 |
|---|---|---|
| `Plastic Parts`（39 条） | 混装耐磨环、锁扣、螺丝、机脚、后视镜、IBR | 拆分到 Wear Ring / Body & Hardware / Engine Mounts / IBR |
| `Other PWC Parts`（34 条） | 混装传动轴、叶轮、发动机内部件、燃油泵、点火线圈 | 拆分到 Drive Shaft / Impeller / Engine Internals / Fuel System / Ignition |
| `Jet Pump & Propulsion`（21 条） | 叶轮、叶轮轴、壳体、保护套、输出套筒全在一起 | 拆成 Impeller / Impeller Shaft / Impeller Housing / Guards & Sleeves / Output Sleeve / Pump Kit |
| `Starters & Electrical`（12 条） | 混入机油滤清器 | 油滤移到 Filtration |
| `Controls & Accessories`（7 条） | 混入锌阳极、输出套筒、工具 | 拆到 Body & Hardware / Output Sleeve / Tools |
| `Gaskets & Sealing`（16 条） | 混入气门油封、碳环套件 | 气门油封移到 Engine Internals；碳环移到 Carbon Ring |
| `Wear Ring`（1 条） | Sea-Doo 耐磨环却在 Plastic Parts | 全部耐磨环统一到 Wear Ring |
| `impeller-propeller` family | 叶轮与叶轮轴同一分类 | 拆为 Impeller 与 Impeller Shaft |

## 5. 建议落地顺序

1. **先做合并**（不改视觉）：建立 OEM 别名表，把第 2 节的 22 张重复卡片收敛为 1 张；修正 267000095 → 267000085、267002228 → 271002228。
2. **再拆 family**：新增 Impeller / Impeller Shaft / Impeller Housing / Output Sleeve / Rotary Ring / C-Clip / O-Ring / Tools 等；把工具、油泵、油滤、锌阳极移回正确分类。
3. **最后补新品**：优先补图册明确有页面的 19 项（叶轮壳体、旋转环、C 型卡簧、O 型圈、碳环、侧保险杠、Yamaha 轴承壳/空滤/燃油泵），再逐项确认店铺独有配件是否上架。
4. 同步更新 `/catalog` 的 PDF 下载为新版 53 页图册（当前仍是 46 页旧版）。

