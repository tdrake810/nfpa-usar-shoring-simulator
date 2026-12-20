# NFPA / FEMA USAR 建築倒塌結構支撐與釘法規範總研究報告

- **彙整單位**：指揮官（`w6:p6`）統整三組專責研究分格成果
- **分項研究來源**：
  - 第一組（垂直支撐與 NFPA 標準）：[01_vertical_shoring_and_nfpa.md](file:///Users/kehan/Desktop/antigravity/nfpa-usar-research/01_vertical_shoring_and_nfpa.md)
  - 第二組（水平支撐與門窗支撐）：[02_horizontal_shoring.md](file:///Users/kehan/Desktop/antigravity/nfpa-usar-research/02_horizontal_shoring.md)
  - 第三組（斜向支撐與釘法總表）：[03_raker_shoring_and_nailing_schedule.md](file:///Users/kehan/Desktop/antigravity/nfpa-usar-research/03_raker_shoring_and_nailing_schedule.md)
- **權威依據標準**：NFPA 2500（2022 整合版，原 NFPA 1670 / 1858 / 1983）、NFPA 1006、FEMA US&R *Shoring Operations Guide (SOG)*、USACE *Structures Specialist Field Operations Guide (StS FOG)*、DHS S&T *BIPS 08: Field Guide for Building Stabilization and Shoring Techniques*、AWC NDS、ASTM F1667
- **產出日期**：2026-12-09

---

## 一、NFPA 2500 與 NFPA 1006 結構倒塌支撐規範架構

### 1.1 標準整合與分工釐清
1. **NFPA 2500（組織能力、作業與裝備標準）**：2022 年發布，整合原 **NFPA 1670**（技術搜救作業與訓練）、**NFPA 1983**（救生繩索與裝備性能）與 **NFPA 1858**（裝備選用與維護）。
   - **Chapter 6**：Structural Collapse Search and Rescue（建築倒塌搜救）。
   - **Chapter 11**：Trench Search and Rescue（溝槽搜救）。
2. **NFPA 1006（個人專業資格標準 — 維持獨立未併入）**：規範個別搜救員之工作績效要求（Job Performance Requirements, JPRs）。
   - **Chapter 6**：Structural Collapse Rescuer（建築倒塌救援員）。
   - **Chapter 12**：Trench Rescuer（溝槽救援員）。
3. **與 FEMA / USACE 指引之關係**：NFPA 定義「**必須達成什麼（What）**」的合規與能力基準；**FEMA US&R SOG**、**USACE StS FOG** 與 **DHS BIPS 08** 則提供「**如何精確施工（How）**」的木材尺寸、載重折減、斜角與釘數工程圖譜。

### 1.2 結構倒塌三層級（Awareness / Operations / Technician）支撐權責

| 層級 | 適用建築與區域 | 支撐（Shoring）權責範圍 |
| :--- | :--- | :--- |
| **Awareness（認知級）** | 警戒線外冷區 | **不進入倒塌區施作支撐**；負責辨識倒塌型態、二次倒塌風險與申請支援。 |
| **Operations（操作級）** | 輕木構（Light-Frame）與輕損無筋磚造（URM） | 搭設基礎緊急支撐（簡易垂直支撐、門窗支撐 Window/Door Shores、基礎枕木堆疊 Box Cribbing）。 |
| **Technician（技術員級）** | 重木構、無筋磚造（URM）、鋼筋混凝土（RC） | 依 FEMA/USACE 規範構築重型 Class 1/2/3 支撐系統：多柱／交叉連繫垂直支撐（Laced Post）、斜樓板支撐（Sloped Floor）、水平對撐（Horizontal Shores）與各型斜向支撐（Solid/Split/Flying/Double Raker Shores）。 |

### 1.3 FEMA / USACE 三級漸進支撐分類（Class 1 / 2 / 3）
- **Class 1（1D 單維度點狀臨時支撐）**：如 T-Spot Shore、Flying Raker；快速建立初期防護以縮短高危暴露，**禁止長期獨自承重**。
- **Class 2（2D 平面多柱／框體支撐）**：如 Double-T Shore、2-Post / Multi-Post Vertical Shore、Window/Door Shore；具平面內穩定性，需以橫向連繫升級空間穩定。
- **Class 3（3D 立體空間支撐系統）**：如 Laced Post Shore、Sloped Floor Shore (Type 2/3)、成組串聯之 Solid Sole / Split Sole Raker；雙正交方向皆具對角斜撐與完整錨定，抗餘震能力最高。

---

## 二、垂直支撐（Vertical Shores）核心規範與載重基準

### 2.1 標準垂直木柱分段額定載重表（Douglas Fir-Larch / Southern Pine）
> 高度指**支撐總高**（含頂樑 Header、底板 Sole Plate 與楔組 Wedges），安全係數目標 **SF ≥ 3**，細長比受限於 **$L/D \le 25$**（確保先產生橫紋壓陷與楔木杯變等緩慢預警，而非突發挫屈）。

| 柱材斷面（實尺寸） | 支撐總高（ft / cm） | 單柱額定設計載重 | 雙柱系統（2-Post） | 中點撐（Midpoint Brace）規定 |
| :--- | :--- | :---: | :---: | :--- |
| **4×4**（8.9 × 8.9 cm） | ≤ 8 ft（244 cm） | **8,000 lbs（3,629 kg）** | 16,000 lbs（7,257 kg） | 免設（Double-T 逾 6 ft 須加中段結合板） |
| **4×4**（8.9 × 8.9 cm） | 8–10 ft（244–305 cm） | **5,000 lbs（2,268 kg）** | 10,000 lbs（4,536 kg） | **> 8 ft 強制加設 2×6 中點撐** |
| **4×4**（8.9 × 8.9 cm） | 10–12 ft（305–366 cm） | **3,500 lbs（1,588 kg）** | 7,000 lbs（3,175 kg） | 4×4 標準高度上限 12 ft（366 cm） |
| **6×6**（14.0 × 14.0 cm） | ≤ 12 ft（366 cm） | **20,000 lbs（9,072 kg）** | 40,000 lbs（18,144 kg） | 基準滿載區間 |
| **6×6**（14.0 × 14.0 cm） | 12–14 ft（366–427 cm） | **14,500 lbs（6,577 kg）** | 29,000 lbs（13,154 kg） | **> 12 ft 強制加設 2×6 中點撐** |
| **6×6**（14.0 × 14.0 cm） | 14–16 ft（427–488 cm） | **12,000 lbs（5,443 kg）** | 24,000 lbs（10,886 kg） | 標準 6×6 常用上限 |
| **6×6**（14.0 × 14.0 cm） | 16–20 ft（488–610 cm） | **7,500 lbs（3,402 kg）** | 15,000 lbs（6,804 kg） | 須採 Laced Post 多層斜撐並經 StS 核定 |

### 2.2 強制載重折減係數
1. **木材樹種折減**：
   - **No. 1 Douglas Fir-Larch / Southern Pine**：**100%**（無折減）
   - **Hem-Fir（鐵杉）／Spruce-Pine-Fir（SPF）**：**折減 15%（× 0.85）**
   - **Eastern Softwoods（東部軟木）／Western Cedar（紅雪松）**：**折減 25%（× 0.75）**
2. **柱距超限折減**（基準 4×4 ≤ 4 ft o.c.、6×6 ≤ 5 ft o.c.）：每增 6" 折減 **10%**；增加 12" 折減 **25%**。
3. **側向穩定抗力**：垂直支撐之側向斜撐設計容量須至少達垂直載重之 **2%**（高震動／餘震環境須達 **10%**）。

### 2.3 六大垂直支撐分類總覽

| 支撐類型 | 分級 | 關鍵尺寸與限制 | 額定設計載重 | 關鍵備註 |
| :--- | :---: | :--- | :--- | :--- |
| **T-Spot Shore** | Class 1 | 單柱 4×4，總高 ≤ 11 ft（柱裁切 ≤ 10'-3"）；頂/底板 ≤ 3 ft | **4,000 lbs（1,814 kg）** | 僅限完全置中點載重；初期臨時保護用。 |
| **Double-T Spot Shore** | Class 2 | 雙柱 4×4，柱距 18"–24" o.c.，外懸 6"，總高 ≤ 12 ft | ≤ 8 ft：**16,000 lbs**<br>8–11 ft：**10,000 lbs** | 頂部雙面 12"×24" 雙結合板；總高 > 6 ft 加設中段 12"×24" 合板結合板。 |
| **2-Post / Multi-Post Vertical** | Class 2 | 4×4 柱距 ≤ 4 ft；6×6 柱距 ≤ 5 ft；外懸 ≤ 12" | 依高度表 × 柱數 | 柱底採 6"×12" 半結合板以利目視檢查楔木壓陷（Cupping）。 |
| **Laced Post Shore** | Class 3 | 4 柱方形塔架（3–5 ft o.c.），四面 2×6 水平＋斜撐 | 4 柱疊加（4×4 @ 8 ft 基準 32,000 lbs） | 斜撐數隨高度分層：≤6 ft 4 支、6–11 ft 8 支、11–17 ft 12 支、17–20 ft 16 支。 |
| **Sloped Floor Shore (Type 2/3)** | Class 3 | 適用傾角 **≤ 45°**（> 45° 改採 Raker 原則） | 4×4 最高 24,000 lbs；6×6 最高 60,000 lbs（須 StS 依角折減） | Type 1 不建議重載使用；Type 2 供鉸接斜板（無楔木）；Type 3 供斷裂易滑移斜板（須底板錨定）。 |
| **Box Cribbing（枕木堆疊）** | 重型 | $L = A \times N \times P$；每端懸突 ≥ 4" (10 cm)；總高 ≤ 4 ft (120 cm)；斜度 ≤ 15° | 4×4 四交點 24,000 lbs (10,900 kg)；6×6 四交點 60,000 lbs (27,200 kg) | 嚴守「手不入箱」與「同一夾層 ≤ 2 個堆疊物」鐵律。 |

---

## 三、水平支撐與門窗支撐（Horizontal & Window/Door Shores）

### 3.1 建築倒塌水平支撐（Horizontal / Cross-Lot Shores）
- **構件配置**：垂直貼牆分載之 **Wall Plates / Strongbacks**（4×4、4×6 或 6×6）＋ 水平受壓 **Horizontal Struts**（4×4 上限跨距 10–11 ft；6×6 上限 16–17 ft；無支撐跨距超限強制設中點撐）＋ 承托墊塊（`2×4×14"`，5 支 16d 釘）＋ 楔端角形鎖定墊塊（`2×4×18"`，每端 3 支 16d 釘）＋ 半結合板（Half Gussets，4+4=8 支 8d 釘）＋ 非通行段雙面交叉斜撐（X-Bracing，每端 5 支 16d 釘）。
- **型式與載重**：單撐桿、雙撐桿通行型（2-Strut Access，上下撐開保留通道）、三／多撐桿非通行型（3+ Struts Non-Access，垂直間距 4×4 ≤ 4 ft o.c.、6×6 ≤ 5 ft o.c.）；單支撐桿額定軸壓與表 2.1 同基準。
- **與溝槽救援（Trench Rescue）之區隔**：建築水平支撐屬 **NFPA 2500 Ch.6 / NFPA 1006 Ch.6**，使用垂直向 Wall Plates 抵抗受損牆體側推力；溝槽支撐屬 **NFPA 2500 Ch.11 / NFPA 1006 Ch.12**（參考 OSHA 1926 Subpart P Appendix C 土壓原理），使用 Sheeting ＋ 水平向圍檁（Wales）＋ 跨溝 Struts 抵抗主動土壓。

### 3.2 門窗支撐（Window / Door Shore — Class 2）
- **重大安全載重規範**：
  - **4×4 系統**：最大開口寬度 **10 ft (305 cm)**，額定設計載重 **2,000 lbs (8.90 kN ≈ 907 kg)**。
  - **6×6 系統**：最大開口寬度 **16 ft (488 cm)**，額定設計載重 **6,000 lbs (26.69 kN ≈ 2,722 kg)**。
  - *(註：門窗頂樑為受彎構件且經楔木側向緊迫，**絕不可**直接以兩根垂直柱純軸壓載重 16,000 lbs 估算！)*
- **施工模式**：
  - **現場構築式（BIP）**：1 片 `6"×12"` Half Gusset（4+4 = 8 支 8d 釘）固定非楔角，其餘 3 角配置 3 塊 Cleats 與 4 組對向楔木。
  - **預製式（Prefabricated）**：於安全區預組完成，**框體總高與總寬均較淨開口縮減 1.5"（38 mm）**，四角均以 Half Gusset 鎖死，快速定位後於底部與單側同步敲緊楔木。

---

## 四、斜向支撐（Raker Shores）完整工程規格

### 4.1 四大斜撐構型與單組水平承載力

| 斜撐類型 | 分級 | 適用情境 | 單組額定水平側向力容量 |
| :--- | :---: | :--- | :---: |
| **Solid Sole Raker（實心底板斜撐）** | Class 3 | 牆腳無瓦礫、地坪堅實之**首選標準構型**（全封閉三角形） | **4×4：2,500 lbs (1,134 kg)**<br>**6×6：3,600 lbs (1,633 kg)** |
| **Split Sole Raker（分離底板斜撐）** | Class 3 | 牆腳有瓦礫障礙，採獨立底槽／墊木與止推錨座 | **4×4：2,500 lbs (1,134 kg)**<br>**6×6：3,600 lbs (1,633 kg)** |
| **Flying Raker（飛撐／懸空牆板斜撐）** | Class 1 | 牆腳重度瓦礫或高危區初期快速臨時穩定（須儘速升級 Class 3） | **1,000 lbs (454 kg)** |
| **Double / Triple Raker（複式／並聯斜撐）** | Class 3 | 多層高牆（上下雙插入點）或大跨距並聯系統（**間距嚴禁超過 8 ft / 244 cm o.c.**） | 依組數與 StS 計算分配 |

### 4.2 45° 與 60° 幾何比例、擋塊釘數與錨定總矩陣（FEMA SOG / DHS BIPS 08）

| 規範項目 | **45° 斜撐（首選，1:1:1.414）** | **60° 斜撐（上限角，嚴禁 > 60°）** |
| :--- | :--- | :--- |
| **FEMA 尖端至尖端速算公式** | $L\text{ (in.)} = H\text{ (ft)} \times 17$（公制回切補償 +7 cm） | $L\text{ (in.)} = H\text{ (ft)} \times 14$（公制回切補償 +9 cm） |
| **力學分力比（$F_H : F_V : P$）** | $1 : 1.00 : 1.414$ | $1 : 1.732 : 2.00$（上頂剪力大增！） |
| **4×4 頂部擋塊（Top Cleat）** | **24" (60 cm) — 14 支 16d 釘**（舊版 17 釘，USACE 優化為 14 釘防劈裂） | **30" (75 cm) — 20 支 16d 釘** |
| **4×4 底部擋塊（Bottom Cleat）** | **24" (60 cm) — 14 支 16d 釘** | **24" (60 cm) — 14 支 16d 釘** |
| **6×6 頂部擋塊（Top Cleat）** | **24" (60 cm) — 20 支 16d 釘** | **30" (75 cm) — 29 支 16d 釘**（三排交錯，務必用 16d Cooler 釘） |
| **6×6 底部擋塊（Bottom Cleat）** | **24" (60 cm) — 20 支 16d 釘** | **24" (60 cm) — 20 支 16d 釘** |
| **混凝土／磚牆板錨栓（1/2" Ø）** | **≥ 2 支**（埋深 ≥ 4"） | **≥ 3 支**（埋深 ≥ 4"） |
| **地面地錨樁（1" Ø × 36"–48"）** | 土壤 **≥ 4 支**（12" o.c.＋止推木）；鋪面 **≥ 2 支** | 同左（底板止推錨座每側須釘 **7 支 16d 釘**） |
| **中點支撐（Midpoint Brace）門檻** | **4×4 斜撐長 > 11 ft (335 cm)**；**6×6 > 16 ft (488 cm)** 強制設置 | 同左 |

---

## 五、NFPA / FEMA USAR 各種釘法與釘子數量總表（Nailing Schedule）

### 5.1 標準釘種規格與緊急設計剪力（含 60% 短期加乘，Douglas Fir / SYP）

| 釘種規格 | 尺寸（直徑 × 長度） | 單釘設計剪力 | 核心用途與優先順位 |
| :--- | :---: | :---: | :--- |
| **16d Coated Cooler / Sinker** | Ø 0.148" (3.76 mm) × 3.25" (82.6 mm) | **190 lbs (86 kg)** | **FEMA SOG 首選結構釘**：塗層高握釘且線徑較細，顯著降低高密度擋塊劈裂風險。 |
| **16d Common** | Ø 0.162" (4.11 mm) × 3.5" (88.9 mm) | **225 lbs (102 kg)** | 傳統重型結構釘，密集施釘於 2×4 時易劈裂木材。 |
| **16d Duplex（雙頭釘）** | Ø 0.162" × 有效桿長 3.0" (全長 3.5") | 參考同徑 16d | 楔木防退鎖固、臨時撐材與可調式擋塊（打至下頭貼面即可，禁砸平上頭）。 |
| **8d Common / Coated** | Ø 0.131" (3.33 mm) × 2.5" (63.5 mm) | **140 lbs (63.5 kg)** | **結構夾板結合板（5/8" 或 3/4" Plywood Gussets）專用釘**，衝擊震動小。 |
| **8d Duplex（雙頭釘）** | Ø 0.131" × 有效桿長 2.25" (全長 2.625") | 約 140 lbs | 楔木臨時鎖釘與特搜訓練可拆式結合板。 |

### 5.2 全套標準釘法數量總規定（3 / 4+4 / 5 / 7 / 8 [3-2-3] / 11 / 14 / 20 / 29 釘）

| 釘數規則 | 釘種 | 適用構件與尺寸 | 幾何排列與施作重點 |
| :--- | :---: | :--- | :--- |
| **3-Nail** | 16d | 2×4 撐材端點、X-Brace 交叉點、易劈裂 2×6 端柱、水平撐楔端角形墊塊（每端 3 釘） | 三角交錯排列（2-1），嚴禁三釘共線。 |
| **4 + 4 = 8-Nail** | 8d | **半結合板（Half Gusset, 6"×12" / 15×30 cm）** | 交接兩構件各釘 4 支 8d（垂直柱底、門窗框四角、水平撐對接補強）。 |
| **5-Nail** | 16d / 8d | **2×6 斜撐／中點撐／X-Brace 端點（16d）**；水平撐 `2×4×14"` 承托墊塊（16d）；全結合板立柱側（8d） | 2-1-2 五點梅花排列（Quincunx）。 |
| **7-Nail** | 16d | **Raker 底板止推錨座（Sole Anchor）側板** | 每側 7 支 16d（雙排 4-3 交錯）。 |
| **8-Nail（3-2-3 釘法）** | 8d / 16d | **全結合板 12" 滿邊側（8d，3-2-3 排列）**；木牆背板兩側各 8 支 16d；**Raker 接續板（≥3 ft 2×4）接縫兩端各 8 支 16d（雙面共 32 支）** | 上 3、中 2、下 3 交錯防共紋劈裂（**全結合板 12"×12" = 滿邊 8 釘 [3-2-3] ＋ 柱側 5 釘 [梅花] = 13 釘/片**）。 |
| **11-Nail** | 16d | **18" (45 cm) 立柱／水平撐承托擋塊（Cleat）** | 雙排交錯 6-5 排列。 |
| **14-Nail** | 16d | **24" (60 cm) 擋塊**：4×4 45° Raker 頂部、4×4 (45°/60°) Raker 底部、斜樓板止滑擋塊 | 雙排交錯 7-7 排列（釘距約 2"–3"）。 |
| **20-Nail** | 16d | **30" (75 cm) 4×4 60° Raker 頂部擋塊**；**24" (60 cm) 6×6 45° 頂部與 6×6 底部擋塊** | 雙排 10-10 或三排 7-6-7 交錯。 |
| **29-Nail** | 16d | **30" (75 cm) 6×6 60° Raker 頂部主剪力擋塊** | 三排交錯 10-9-10，務必採 **16d Coated Cooler** 防劈裂。 |
| **14 + 5 + 5 = 24-Nail** | 8d | **雙結合板（Double Gusset, 12"×24" / 30×60 cm）** | Double-T 頂樑雙排 14 釘 ＋ 左右兩柱各 5 釘梅花（中段連結合板則左右各 8 釘 = 16 釘）。 |

### 5.3 最小釘距、邊距、端距與施工禁令（FEMA SOG & AWC NDS）
- **FEMA 1/2 釘長通則**：最小貫入受釘材深度與最小釘距皆應 **$\ge \frac{1}{2}$ 釘長**（16d 理想全值埋深 1.94" / 49.3 mm）。
- **AWC NDS 不預鑽最小距離**：邊距 **$2.5D$**（實務建議 ≥ 1/2"–3/4"）；受壓端距 **$10D$**（16d 約 41 mm）；受拉端距與同排順紋釘距 **$15D$**（16d 約 62 mm）；交錯排距 **$2.5D$**。
- **五大鐵律禁令**：(1) 嚴禁端釘（End-nail）或斜釘（Toe-nail）單獨承重；(2) 嚴禁釘尖打穿背面木面；(3) 嚴禁過度砸深釘頭壓碎夾板表層；(4) 嚴禁無視劈裂木料繼續載重；(5) 嚴禁砸平雙頭釘之上頭。

---

## 六、既有網頁半成品（`nfpa-shoring-simulator`）核對勘誤與更新計畫

經本指揮官比對三組查證報告與工作區既有 [shoring_db_cm.json](file:///Users/kehan/Desktop/antigravity/nfpa-shoring-simulator/src/shoring_db_cm.json)、[calculator_cm.js](file:///Users/kehan/Desktop/antigravity/nfpa-shoring-simulator/src/calculator_cm.js) 與 [index.html](file:///Users/kehan/Desktop/antigravity/nfpa-shoring-simulator/index.html)，本次同步完成下列核對修正與介面升級：

1. **重大載重校正**：
   - `V-09` 門窗支撐由誤算的雙柱壓載（7,200 kg）下修為 FEMA SOG 額定 **907 kg (2,000 lbs, 4×4)** 與 **2,722 kg (6,000 lbs, 6×6)**。
   - `L-01 / L-02` Raker 單組水平抗推力校正為 **1,134 kg (2,500 lbs, 4×4)** 與 **1,633 kg (3,600 lbs, 6×6)**；`L-03` Flying Raker 校正為 **454 kg (1,000 lbs)** 並標示 Class 1 臨時定位。
   - 導入 FEMA SOG 垂直／水平木柱高度階梯載重表與**木材樹種折減選擇器（Douglas Fir 100% / Hem-Fir & SPF 85% / Cedar 75%）**。
2. **動態釘法升級**：
   - `L-01~L-04` Raker 依斷面（4×4/6×6）與角度（45°/60°）動態計算 **14 / 20 / 29 支 16d 釘**頂部與底部擋塊，並顯示牆板錨栓（≥2 / ≥3 支）與地錨鋼樁（≥4 / ≥2 支）需求。
   - 補齊 3-2-3 釘法說明、16d Coated Cooler 首選標註、7-nail 底板錨座、Raker 接續板（32 釘）與 AWC NDS 邊距／端距表。
3. **計算與 UI Bug 修復**：修正 `#btn-jump-fastener-tab` 清空 `viewMode`、`V-02` 斜板漏計 8 支 16d 釘、`6×6` 楔木材質文字寫死、`L-06` 漏列雙側護壁夾板、並聯 3–4 組 Raker 組間釘數公式錯誤、以及補齊楔木雙頭釘統計。
4. **介面全面美化升級**：新增「**NFPA 2500/1006 規範與核對總覽**」第三主分頁、左側支撐庫即時關鍵字搜尋與 Class 1/2/3 標章、SVG 藍圖下載匯出功能、Modern Web 無障礙分頁與現代化戰術工程儀表板視覺質感。
