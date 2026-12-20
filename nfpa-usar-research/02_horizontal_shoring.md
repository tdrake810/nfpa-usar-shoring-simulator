# USAR 建築倒塌救援支撐研究報告：水平支撐與門窗支撐（Horizontal Shores & Window/Door Shores）

> **研究單位**：USAR 支撐研究小組第二組（水平支撐與門窗支撐組）  
> **呈報對象**：指揮官（Incident Commander / Task Force Leader）  
> **主要依據規範**：NFPA 2500（原 NFPA 1670）、NFPA 1006、FEMA US&R *Shoring Operations Guide (SOG)*、USACE *Structures Specialist Field Operations Guide (StS FOG)*、DHS *BIPS 08: Field Guide for Building Stabilization and Shoring Techniques*、OSHA 29 CFR 1926 Subpart P Appendix C  
> **單位換算基準**：$1\text{ lb} = 0.004448\text{ kN}$；$1\text{ ft} = 0.3048\text{ m}$；$1\text{ in} = 25.4\text{ mm}$（木材標示如 `4×4` 為名義尺寸 Nominal Size，實際淨斷面為 $3.5"\times 3.5"$；`6×6` 實際為 $5.5"\times 5.5"$；`2×4` 實際為 $1.5"\times 3.5"$）

---

## 一、水平支撐與門窗支撐之定義、力學原理與適用情境

### 1.1 水平支撐（Horizontal Shores）定義與力學原理

在都市搜救（Urban Search and Rescue, US&R）建築倒塌救援中，**水平支撐（Horizontal Shore，亦稱 Lateral Shore 或 Cross-Lot Shore）**係指架設於兩面平行、垂直、傾斜或鼓脹（bulging）牆體之間的臨時側向支撐系統。其核心目的在於透過水平受壓撐桿（Horizontal Struts）與兩側垂直牆板（Wall Plates / Strongbacks）建立雙向抗壓路徑，將受損牆體向外鼓脹或向內傾倒之側向推力，傳遞至相對穩固之結構牆面，或使兩側相對失穩牆體達成力量互抵平衡。

其關鍵結構力學原理包含以下四項：

1. **軸向受壓與挫屈控制（Axial Compression & Buckling Control）**：水平撐桿本質上屬於水平配置的細長受壓柱（Compression Member），其承載能力受制於細長比（Slenderness Ratio, $L/D \le 50$）。當無中點側向約束長度（Unbraced Length）增加時，臨界挫屈載重呈非線性急劇下降；因此 FEMA/USACE 規範嚴格限制不同斷面撐桿之最大跨距，超限時必須加設中點斜撐／繫材（Midpoint Bracing）。
2. **「保險絲」預警機制（Fuse / Bearing Failure Mechanism）**：US&R 木支撐刻意將破壞優先機制設計於撐桿端面與牆板接觸處之**橫紋承壓（Perpendicular-to-Grain Bearing）**與楔子受壓區。當側向載重接近或超過設計容量時，接觸面木材會先產生緩慢壓潰、纖維壓密或楔子彎曲（cupping），並伴隨明顯劈啪聲響作為早期預警，避免系統因細長桿突發挫屈（Sudden Buckling）而毫無預警崩塌。
3. **集中力分散（Load Distribution via Wall Plates / Strongbacks）**：受損無筋磚造（URM）或開裂混凝土牆無法承受撐桿端部的點載重（Point Load）。透過垂直貼靠於牆面的牆板／背強材（Wall Plates / Strongbacks）及背後木墊片（Shims），可將單點推力均勻擴散至大面積牆體。
4. **預壓緊固（Pre-loading via Married Wedges）**：透過成對反置楔子（Opposing / Married Wedge Sets）於撐桿端同步敲緊，消除構件間隙並使整體支撐立即進入主動受壓（Active Compression）狀態，確保牆體產生微小位移前即由支撐接手承載。

### 1.2 水平支撐之主要類型與適用情境

依據現場空間條件、牆體高度、側向推力大小及是否需要作為搜救人員通行路徑，FEMA SOG 與 DHS BIPS 08 將建築結構水平支撐區分為以下三類：

| 支撐類型 | 構造特徵 | 適用情境 | 通行性 |
| :--- | :--- | :--- | :--- |
| **單撐桿水平支撐**<br>（Single-Strut Horizontal Shore） | 單根水平撐桿搭配兩側牆板（或墊木）、成對楔子及固定墊塊。 | 局部低矮牆面鼓脹、狹窄巷道或走廊局部側牆點狀穩定、快速初期臨時防護。 | 視架設高度而定（高架時可彎腰通行，低架時阻斷通行）。 |
| **雙撐桿水平支撐**<br>（Double / 2-Strut Horizontal Shore, Access Type） | 兩支平行水平撐桿分置上下（拉開中央淨空），兩側以牆板及半結合板（Half Gussets）固定，視空間加裝不阻礙通行之端部斜撐。 | 兩平行受損牆體間之走廊、通道或入口處，且**必須保留搜救人員進出與傷患搬運（Access / Egress）淨空**之情境。 | **可通行（Access）** |
| **三撐桿／多撐桿水平支撐**<br>（3-Strut / Multi-Strut Horizontal Shore, Non-Access Type） | 三支以上平行水平撐桿（依牆高每 4 ft 或 5 ft 配置一支），搭配完整垂直牆板與雙面交叉斜撐（X-Bracing）。 | 高牆面、嚴重鼓脹或傾斜之平行磚牆／混凝土牆（如深走廊、防火巷、建築物間隙），側向推力大且不需作為主通道之區段。 | **不可通行（Non-Access）** |

### 1.3 門窗支撐（Window / Door Shore）及其水平橫木設計

在 FEMA US&R SOG 與 USACE StS FOG 中，**門窗支撐（Window and Door Shore）**歸類為**第二類垂直支撐（Class 2 Vertical Shore）**，但在力學行為上同時整合了**垂直承重**與**水平撐緊**雙重機制：

* **適用情境**：主要應用於地震、爆炸或撞擊後之無筋磚造（URM）、輕木構或商業建築中，當門窗開口上方過梁（Lintel / Header）開裂、磚拱鬆動或門窗框受擠壓變形時，用於承托上方脫落荷載並提供搜救人員安全進出通道（Ingress/Egress）。
* **垂直＋水平雙向鎖定力學**：門窗支撐由頂木（Header）、底木（Sole Plate）與兩支立柱（Posts）組成閉合矩形框，並於開口四周（底部與單側，或四角）以成對楔子同步加壓，使 Header 向上頂緊受損過梁、兩支立柱向外緊貼兩側牆體門框（Jambs），防止門窗開口因垂直重壓與側向剪力發生平行四邊形錯動（Racking）。
* **水平橫木（Horizontal Strut）與組合設計**：
  1. **通行型（Access）**：省略中央交叉斜撐，仰賴四角落之結合板（Gussets）與墊塊（Cleats）維持框體剛性，必要時於上方或非通行高度增設水平繫木。
  2. **非通行型（Non-Access）**：於框體兩面反向加裝兩支 `2×4` 對角斜撐（Diagonal Braces），大幅提升抗側向剪力能力。
  3. **寬開口／水平側壓複合情境（Window/Door Shore + Horizontal Strut / Double-Post 組合）**：當門窗開口較寬、兩側磚柱有內傾失穩風險，或需將門窗支撐延伸為走廊出入口護道時，可於立柱中段增設水平撐桿（Horizontal Strut）抵抗側向夾壓，或將門窗支撐與雙柱垂直支撐（Double-Post Vertical Shore）／水平支撐（Horizontal Shore）串聯構成剛性箱型框構（Box / Portal Frame）。
* **現場構築式（Built-in-Place, BIP）vs. 預製式（Prefabricated / Pre-Constructed）**：
  * **BIP 現場構築式**：於開口現場逐件測量、裁切並楔緊（先架設臨時點狀支撐確保安全）。
  * **Prefabricated 預製式**：為縮短救援人員暴露於倒塌危險區（Danger Zone / Fall Zone）的時間，於安全區預先組裝完整矩形門窗支撐框架，**整體寬度與高度均較現場門窗淨開口縮減 1.5 英吋（$1\frac{1}{2}"$ / 38 mm）**，快速搬入定位後以單側與底部成對楔子及墊片（Shims）緊固加壓。

---

## 二、建築倒塌 USAR 水平支撐與溝槽救援（Trench Rescue）水平支撐之區隔與關聯

依據 **NFPA 2500**（整合原 NFPA 1670 組織能力與作業規範、NFPA 1983 及 NFPA 1858）與 **NFPA 1006**（技術救援人員專業資格標準 JPRs），**建築倒塌搜救**與**溝槽救援**分屬不同獨立章節，但在「利用水平撐桿（Struts）與分載梁（Wales / Wall Plates）抵抗側向推力」的基礎力學上具有高度共通性：

| 比較項目 | 建築倒塌 USAR 水平支撐（Structural Collapse Horizontal Shoring） | 溝槽救援水平支撐（Trench Rescue Shoring） |
| :--- | :--- | :--- |
| **NFPA 2500（原 1670）章節** | **Chapter 6**：Structural Collapse Search and Rescue | **Chapter 11**：Trench Search and Rescue |
| **NFPA 1006 專業資格章節** | **Chapter 6**：Structural Collapse Rescue | **Chapter 12**：Trench Rescue |
| **核心工程參考規範** | FEMA US&R SOG、USACE StS FOG、DHS BIPS 08 | NFPA 2500/1006 救援準則，並參考 **OSHA 29 CFR 1926 Subpart P Appendix C**（營建常規溝槽木支撐表）之土壓與構件力學原則 |
| **荷載來源與性質** | 剛性建築構件（磚牆、混凝土牆、樓板邊緣）之傾斜、鼓脹、餘震動態側向力與局部集中載重。 | 土壤側向主動土壓（Active Earth Pressure，依 OSHA **Type A / B / C 土壤分類**隨深度線性遞增）、地下水位滲壓與溝緣附加荷載（Surcharge Loads）。 |
| **主要構件命名與配置** | **Wall Plates / Strongbacks**（垂直貼靠牆面之分載木）＋ **Horizontal Struts**（水平撐桿）＋ **Wedges / Cleats / Gussets** ＋ **Diagonal X-Bracing**。 | **Sheeting / Panels**（貼靠溝壁之夾板／芬蘭板）＋ **Uprights**（垂直立木）＋ **Wales / Walers**（沿溝壁**水平**貫穿之連續分載梁）＋ **Struts / Crossbraces**（跨溝水平氣動／液壓／木質撐桿）。 |
| **分載梁方向差異** | Wall Plates / Strongbacks 通常為**垂直配置**於牆面，承受多支上下排列之水平撐桿反力。 | **Wales（圍檁／腰梁）**為**水平配置**於溝壁面板或立木內側，功能類似垂直支撐中的 Header，用以跨越較寬水平間距（常見 4 ft 垂直間距 × 8 ft 水平間距），為溝底救援作業創造無障礙空間。 |
| **規範適用界線與關聯** | 強調快速現場木工構築、橫紋承壓預警（Fuse）、餘震雙頭釘可調性，必要時由結構技師（Structures Specialist, StS）進行工程驗算。 | 專業機構（如 NAXSA）明確指出 OSHA Subpart P Appendix C 係為**常規計畫性開挖工程**制定，並非針對緊急崩塌救援；緊急溝槽救援須依 NFPA 2500/1006 由受訓人員以氣動／液壓／木質系統動態支撐，惟其 Wales 與 Struts 的跨距分載原理與 USAR 水平支撐一脈相承。 |

---

## 三、各型水平支撐與門窗支撐之構件規格、尺寸限制與額定載重

### 3.1 核心構件名稱、功能與標準木材尺寸

以下彙整 FEMA US&R SOG、USACE StS FOG 與 DHS BIPS 08 標準構件規格（基準樹種為 **No. 1 Douglas Fir-Larch** 或 **Southern Yellow Pine**）：

| 英文專有名詞 | 中文名稱 | 標準木材尺寸（名義尺寸） | 結構功能與配置說明 |
| :--- | :--- | :--- | :--- |
| **Header** | 頂木／頂梁 | `4×4`、`6×6`（輕載門窗有時見雙 `2×` 疊合） | 門窗支撐頂部水平承重梁，收集受損過梁或上部磚石荷載並傳遞至兩側立柱。 |
| **Sole Plate** | 底木／底板 | `4×4`、`6×6` | 門窗支撐底部水平基礎梁，將立柱傳遞之載重均勻分散至樓板或窗台。 |
| **Posts** | 立柱 | `4×4`、`6×6` | 門窗支撐與垂直－水平組合支撐之垂直受壓構件，將 Header 載重傳至 Sole Plate。 |
| **Horizontal Strut** | 水平撐桿 | `4×4`、`6×6`（亦可搭配認證氣動／機械撐桿） | 水平支撐之主要軸向受壓構件，撐開兩側牆板以抵抗牆體內傾或鼓脹；於寬門窗支撐中亦用於抗側向夾壓。 |
| **Wall Plate / Strongback / Wale** | 牆板／背強材／橫圍梁 | `4×4`、`4×6`、`6×6` 或疊合 `2×6`、`2×8` | 貼靠於受損牆面之分載構件（建築水平支撐多為垂直向 Wall Plate / Strongback；溝槽或寬跨牆面亦可採水平向 Wale），防止撐桿端部壓穿牆體。 |
| **Wedges (Wedge Sets)** | 楔子（成對楔組） | `2×4 × 12"` 切製（常規）<br>`4×4 × 18"` 切製（重載） | 成對反向疊合（Married / Opposing）使用，標準斜度比約 **1:6**；敲緊後產生軸向預壓。`2×4×12"` 楔組與 `4×4` 垂直全接觸最小厚度約 `2-1/4"`；`4×4×18"` 楔組全接觸調整範圍可達 `6"`。 |
| **Cleats** | 墊塊／擋木 | `2×4 × 14"`（承托墊塊）<br>`2×4 × 18"`（角形鎖定墊塊／接點墊塊）<br>`2×4 × 12"`（限位短墊塊） | 釘於牆板下方作為撐桿托座（Shelf / Support Cleat），或作為角形墊塊（Angle / L-Cleat）圍鎖楔組與接點，防止餘震造成撐桿滑落或楔子鬆脫。 |
| **Gusset Plates** | 結合板（夾板連結片） | **Full Gusset**：`12" × 12" × 3/4"`（或 `5/8"`）<br>**Half Gusset**：`6" × 12" × 3/4"`（或對角切三角形） | 外用構造夾板（Exterior-grade Plywood），釘於梁柱或撐桿與牆板交接處，提供抗剪、抗扭與節點鎖定剛性，並可兼作楔子防脫限位。 |
| **Diagonal Braces / X-Bracing** | 對角斜撐／交叉斜撐 | `2×4`（門窗支撐常用）、`2×6`（重載／長跨水平支撐或中點繫材） | 防止支撐框架側向錯動（Racking）與平面外挫屈；FEMA 規範要求側向斜撐設計容量須達垂直／主支撐容量之 **2%–10%**。 |
| **Shims** | 木墊片 | 薄木片／夾板條 | 填補牆板與不平整磚牆或門窗框間之空隙，確保全面密實接觸。 |

---

### 3.2 各型支撐跨距、高度限制與額定載重總表

#### 表 3-1：水平支撐與門窗支撐系統額定載重與幾何限制

| 支撐系統型式 | 主構件尺寸 | 最大跨距／寬度限制 | 高度／間距限制 | 系統額定設計載重（Design Load） | 備註與工程限制 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **門窗支撐（Window / Door Shore）— 4×4 型** | `4×4` Header / Sole / Posts | 單開門窗實務多為 3–5 ft；系統最大寬度上限 **10 ft (3.05 m)** | 立柱建議高度 **$\le 8\text{ ft}$ (2.44 m)**（避免細長挫屈）；預製式長寬各減 **1.5" (38 mm)** | **2,000 lbs (8.90 kN)** | 歸類為 Class 2 Vertical Shore；若需求 $> 2,000\text{ lbs}$ 應升級 `6×6` 或洽結構技師（StS）。 |
| **門窗支撐（Window / Door Shore）— 6×6 型** | `6×6` Header / Sole / Posts | 系統最大寬度上限 **16 ft (4.88 m)** | 立柱最大無支撐高依柱表計算（12 ft 內全載） | **6,000 lbs (26.69 kN)** | 適用於重載無筋磚造（URM）大過梁或受損混凝土開口。 |
| **單撐桿水平支撐（Single-Strut Horizontal）** | `4×4` Strut<br>`6×6` Strut | `4×4`：建議 $\le 8\text{ ft}$，上限 **10–11 ft (3.05–3.35 m)**<br>`6×6`：上限 **16–17 ft (4.88–5.18 m)** | 超逾無支撐上限須加中點斜撐（`2×6` 或雙 `2×4`） | 依表 3-2 單支撐桿長度計算（如 8 ft `4×4` 為 **8,000 lbs / 35.59 kN**） | 實際容量同時受限於牆板抗彎與牆體局部承壓強度。 |
| **雙撐桿水平支撐（2-Strut Horizontal, Access）** | `4×4` 或 `6×6` Struts ＋ Wall Plates | 同上（`4×4` $\le 10\text{ ft}$；`6×6` $\le 16\text{ ft}$） | 撐桿中心距：`4×4` **$\le 4\text{ ft}$ O.C. (1.22 m)**；`6×6` **$\le 5\text{ ft}$ O.C. (1.52 m)** | 約為單支同長撐桿載重 × 2（如兩支 8 ft `4×4` 約 **16,000 lbs / 71.17 kN**） | 因保留通行淨空而減少斜撐，須強化半結合板與牆板連續性，防側向偏心。 |
| **三撐桿／多撐桿水平支撐（3-Strut / Multi-Strut, Non-Access）** | `4×4` 或 `6×6` Struts ＋ Wall Plates ＋ X-Bracing | 同上（`4×4` $\le 10\text{ ft}$；`6×6` $\le 16\text{ ft}$） | 撐桿中心距：`4×4` **$\le 4\text{ ft}$ O.C.**；`6×6` **$\le 5\text{ ft}$ O.C.** | 依 DHS BIPS 08 原則，約為單支同長撐桿載重 × 撐桿數（如 3 支 8 ft `4×4` 理論疊加約 **24,000 lbs / 106.76 kN**） | 須確保牆板均勻分載、全組同步楔緊並於兩側加設完整 `2×4`/`2×6` 交叉斜撐。 |
| **Double-Post / Vertical-Horizontal 組合支撐** | `4×4` 或 `6×6` 雙立柱 ＋ 水平撐桿 ＋ 連續頂底木／牆板 | 垂直柱距：`4×4` **$\le 4\text{ ft}$**；`6×6` **$\le 5\text{ ft}$**；水平跨距同單撐桿上限 | 垂直與水平兩向均須受 $L/D \le 50$ 及中點繫材約束 | 垂直向依雙柱容量疊加（每支 8 ft `4×4` 8,000 lbs）；水平向依水平撐桿組數計算 | 兼顧上方垂直落重與側向牆推力，斜撐／水平繫材須能承擔 2%–10% 側向分力。 |

#### 表 3-2：USACE / FEMA SOG 標準單支木質受壓撐桿／立柱（Post / Strut）軸向額定載重表

> **基準樹種**：No. 1 Douglas Fir-Larch 或 Southern Yellow Pine（無中點側向支撐狀態）

| 構件尺寸 | 無支撐長度（ft / m） | 單支額定安全載重（lbs） | 單支額定安全載重（kN） | 現場實務規則與註記 |
| :--- | :--- | :---: | :---: | :--- |
| **`4×4`** | **8 ft** (2.44 m) | **8,000 lbs** | **35.59 kN** | 經典「8K 規則」；垂直與水平單桿最推薦基準長度 |
| **`4×4`** | **10 ft** (3.05 m) | **5,000 lbs** | **22.24 kN** | 標準 4×4 水平／門窗支撐最大寬度上限 |
| **`4×4`** | **12 ft** (3.66 m) | **3,500 lbs** | **15.57 kN** | 已超過無中點支撐建議極限（11 ft），須設中點支撐或改用 6×6 |
| **`6×6`** | **12 ft** (3.66 m) | **20,000 lbs** | **88.96 kN** | 經典「20K 規則」 |
| **`6×6`** | **14 ft** (4.27 m) | **14,500 lbs** | **64.50 kN** | 中長跨重載區間 |
| **`6×6`** | **16 ft** (4.88 m) | **12,000 lbs** | **53.38 kN** | 標準 6×6 水平／門窗支撐最大寬度上限 |
| **`6×6`** | **18 ft** (5.49 m) | **9,000 lbs** | **40.03 kN** | 超逾 16–17 ft 無支撐上限，須設中點支撐 |
| **`6×6`** | **20 ft** (6.10 m) | **7,500 lbs** | **33.36 kN** | 須由結構技師（StS）複核並配雙向中點繫材 |

> **樹種強度折減規定（FEMA / USACE SOG）**：若現場無法取得 No. 1 Douglas Fir-Larch 或 Southern Yellow Pine，使用 **Hem-Fir 或 Spruce-Pine-Fir (SPF)** 時，上述額定載重與釘接剪力均須**折減 15%（× 0.85）**；使用**東部軟木（Eastern Softwoods）或西部紅雪松（Western Cedar）**等低密度木材時，須**折減 25%（× 0.75）**。

---

## 四、水平支撐與門窗支撐各接點之精確釘法與釘子數量規定

### 4.1 FEMA / USACE 標準釘型規格與埋入深度原則

1. **16d 結構釘（用於 `2×` 規格木對規格木之結構接點）**：
   * **16d Common 鐵釘**：線徑 `0.162"` (4.11 mm) × 長度 `3.5"` (88.9 mm)。欲發揮 100% 設計剪力，釘身須埋入受釘木料略大於半長（標準全埋入深度為 **`1.94"` / 49.3 mm**）。當以 `2×` 釘於 `2×` 木料時，實際埋入僅 `1.5"`，有效剪力折減為 **77%**（$1.5 / 1.94 \approx 77\%$），FEMA 規範認定此折減於常規側向斜撐可接受。
   * **16d Cooler / Sinker（塑膠／樹脂塗層釘）**：線徑 `0.148"` (3.76 mm) × 長度 `3.25"` (82.6 mm)。**FEMA US&R 現場首選 16d 釘型**，較細線徑可大幅減少密集打釘時劈裂木紋的風險，同時保有高拔出與剪力抵抗。
   * **16d Duplex（雙頭釘）**：具外露第二釘頭，專用於需反覆調整或拆除之臨時墊塊、撐桿端固定與楔子鎖釘；遇餘震或結構沉陷時可直接以鐵鎚或撬棒拔除重調，不損傷木材。
2. **8d 結合板與輕固定釘（用於夾板結合板 Gussets 及防震低衝擊固定）**：
   * **8d Common / Plastic-Coated Cooler 鐵釘**：線徑 `0.131"` (3.33 mm) × 長度 `2.5"` (63.5 mm)。專用於固定 `5/8"` 或 `3/4"` 夾板結合板（Gussets）至結構木。FEMA SOG 特別指出，在倒塌危險區（Danger Zone）內，使用 8d 釘配合夾板結合板所產生之**敲擊震動衝擊遠小於 16d 釘**，且不易劈裂狹窄木料。
   * **8d Duplex（雙頭釘）**：用於楔子（Wedges）臨時鎖釘固定，避免滑脫並方便後續緊固微調。

---

### 4.2 各接點精確釘法、尺寸與釘子數量總表

| 適用支撐與接點部位 | 連接構件與標準尺寸 | 規定釘型 | 精確釘數與排列方式 | 施工關鍵規範與防錯重點 | 資料來源 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **水平支撐：牆板承托墊塊**<br>（Shelf / Support Cleat） | `2×4 × 14"` 墊塊<br>（置於每支 Strut 下方／側邊牆板） | **16d**（Cooler / Common / Duplex） | **5 支 16d 釘** 釘入牆板<br>（若置於撐桿端上方鎖固，採 **3 支 16d** 釘入撐桿 ＋ **2 支 16d** 斜釘入牆板） | 兩支牆板應於安全區並排標記並預釘承托墊塊，確保撐桿水平對齊；避開木節並交錯排列防劈裂。 | DHS BIPS 08；FEMA/CATF-4 SOG |
| **水平支撐：楔端角形鎖定墊塊**<br>（Angle / L-Cleat 圍鎖楔組） | `2×4 × 18"` 角形墊塊<br>（跨接楔子端撐桿與牆板） | **16d**（Cooler / Duplex） | **每端 3 支 16d 釘**（單支角形墊塊共 **6 支 16d**） | 用於機械圍鎖（confine）撐桿端之成對楔子（4x 單楔或 2x 楔組墊於 2x 墊塊），防止餘震震出。 | DHS BIPS 08；FEMA/CATF-4 SOG |
| **水平支撐與門窗支撐：非楔端／立柱接點半結合板**<br>（Half Gusset） | `6" × 12" × 3/4"`（或 `5/8"`）外用夾板<br>（由 12"×12" 對切；門窗內角亦可用對角切三角形半結合板） | **8d**（Common / Coated Cooler） | **標準「4 and 4」釘法**<br>（共 **8 支 8d 釘**：相交兩構件各釘 **4 支 8d**） | 門窗支撐（BIP / Prefab）立柱與頂木、底木交角及水平支撐非楔端首選；較 2×4 墊塊＋16d 釘顯著降低劈裂與敲擊震動。 | USACE StS FOG；DHS BIPS 08；FEMA SOG |
| **重載接點／T型或框構全結合板**<br>（Full Gusset） | `12" × 12" × 3/4"`（或 `5/8"`）外用夾板 | **8d**（Common / Coated Cooler） | **標準「5 and 8」釘法**<br>（共 **13 支 8d 釘**：其中一根構件釘 **5 支 8d**，相交主構件釘 **8 支 8d**） | 用於高抗剪／抗扭需求節點（如重載門窗組合框、雙柱或斜撐主節點）；須保留足夠邊距防夾板撕裂。 | USACE StS FOG；DHS BIPS 08；FEMA SOG |
| **門窗支撐／立柱替代接點墊塊**<br>（2×4 接點墊塊，替代 Half Gusset） | `2×4 × 18"` 墊塊<br>（或底木／頂木限位用 3 塊短墊塊） | **16d**（Cooler / Common） | **每端 3 支 16d 釘**（立柱 3 支＋底木／頂木 3 支，共 **6 支 16d**） | **FEMA SOG 警示**：16d 釘打入 `2×4×18"` 墊塊易致木料縱裂，且在危險區內產生較大衝擊震動，**原則上優先使用夾板 Half Gusset（8d 釘）**。 | FEMA/CATF-4 SOG；DHS BIPS 08 |
| **對角交叉斜撐**<br>（Diagonal / "X" Bracing） | `2×4`（門窗非通行型）或 `2×6`（重載／長跨水平支撐） | **16d**（Cooler / Common） | **每端 5 支 16d 釘**（斜撐交叉處另加固定） | 須於支撐系統**前後兩面反向安裝**成「X」型以抗雙向側推；通行型門窗與 2-Strut 通行水平支撐則省略阻道斜撐。 | FEMA/CATF-4 SOG；USACE StS FOG |
| **中點側向繫材／斜撐**<br>（Midpoint Bracing） | `2×6` 或雙側 `2×4`（撐桿／立柱超逾無支撐極限時） | **8d**（或依厚度用 **16d**） | 每根受繫撐桿／立柱接點釘 **5 支 8d 釘**（或對應 16d 釘） | 當 `4×4` 超逾 8–11 ft 或 `6×6` 超逾 16–17 ft 時必裝，用以折半計算有效挫屈長度。 | FEMA/CATF-4 SOG；USACE StS FOG |
| **成對楔子鎖釘與限位**<br>（Opposing / Married Wedge Sets） | `2×4 × 12"`（常規）或 `4×4 × 18"`（重載），斜度比 **1:6** | **8d Duplex** 或 **16d Duplex**（雙頭釘） | 雙楔同步敲緊後，每組以 **1–2 支 8d/16d Duplex 釘** 斜釘（toenail）固定於牆板／底木或對釘防滑，並輔以兩側 Cleat / Half Gusset 機械圍鎖 | 1. **嚴禁單支楔子使用**，必須成對反向（Married）同步由兩側均勻敲擊加壓。<br>2. **嚴禁過度敲擊（Over-wedging）**以免撐裂已受損過梁或磚牆。<br>3. 採用雙頭釘利於餘震後快速拔釘重緊。 | FEMA/CATF-4 SOG；DHS BIPS 08；USACE StS FOG |

---

### 4.3 門窗支撐（Window / Door Shore）BIP 與 Prefab 配置釘法對照

1. **現場構築式（Built-in-Place, BIP）標準配置（USACE FOG / DHS BIPS 08）**：
   * 構件組合：Header 1 支、Sole Plate 1 支、Posts 2 支、Wedge Sets **4 組**、**Half Gusset 1 片**、**Cleats 3 塊**、Shims 若干、Diagonal Braces (`2×4`) 2 支（通行時省略）。
   * 接點固定：非楔子角採 `6"×12"` **Half Gusset（4+4 共 8 支 8d 釘）**鎖定直角；其餘 3 個帶楔子調整之接點透過 **3 塊 Cleats（每端 3 支 16d 釘或底木斜釘限位）**圍鎖 4 組楔子並以 Duplex 釘鎖固，確保開口受壓後無滑動位移。
2. **預製式（Prefabricated）標準配置（FEMA/CATF-4 SOG / DHS BIPS 08）**：
   * 安全區預製矩形框（長寬各較開口實測淨尺寸減 **1.5" / 38 mm**），四個轉角於安全區即以夾板 **Half Gussets（每角 4+4 = 8 支 8d 釘）**預先釘牢成剛性框體（必要時加兩支 `2×4` 斜撐，每端 5 支 16d 釘）。
   * 搬入開口後，僅於**底部與其中一側**塞入成對楔組與木墊片（Shims）同步敲緊（若頂部過梁嚴重碎裂，敲楔須極度輕緩並優先調整單側與底部，避免頂部震落），鎖上 **8d/16d Duplex 釘**並補齊限位墊塊，即可完成防護。

---

## 五、現場安全檢核與監測要點（向指揮官報告摘要）

1. **安全監測（Load Monitoring）**：架設完成後，必須指派安全官或專責人員持續監測所有楔組接觸面、牆板與結合板是否出現壓密、劈裂聲響、楔子滑退或牆面新裂縫；餘震後須立即利用雙頭釘特性逐組複檢並重新敲緊楔子。
2. **預先防護（Temporary Spot Shoring）**：進行門窗清理碎石或構築 BIP 支撐前，若過梁隨時有崩落風險，應先以臨時點狀支撐（Spot Shore / Pneumatic Strut）建立初期保護，或優先改採安全區組裝之 **Prefabricated Window/Door Shore**。
3. **結構技師介入時機（StS Escalation）**：凡門窗開口載重預估超過 4×4 額定 **2,000 lbs (8.90 kN)**、跨距超過無中點支撐上限（4×4 > 10 ft；6×6 > 16 ft）、牆體呈現嚴重多向開裂或需構建多層複合水平－垂直支撐系統時，應立即由 **US&R 結構技師（Structures Specialist, StS）** 現場核算載重並核定補強圖說。

---

## 六、權威資料來源與參考文獻（References）

1. **NFPA 2500** (*Standard for Operations and Training for Technical Search and Rescue Incidents and Life Safety Rope and Equipment for Emergency Services* — 整合原 NFPA 1670 Chapter 6 建築倒塌與 Chapter 11 溝槽救援)：  
   [https://www.nfpa.org/codes-and-standards/nfpa-2500-standard-development/2500](https://www.nfpa.org/codes-and-standards/nfpa-2500-standard-development/2500)
2. **NFPA 1006** (*Standard for Technical Rescue Personnel Professional Qualifications* — Chapter 6 Structural Collapse Rescue、Chapter 12 Trench Rescue)：  
   [https://www.nfpa.org/codes-and-standards/nfpa-1006-standard-development/1006](https://www.nfpa.org/codes-and-standards/nfpa-1006-standard-development/1006)
3. **NFPA 1670（歷史整合原標準頁面）** (*Standard on Operations and Training for Technical Search and Rescue Incidents*)：  
   [https://www.nfpa.org/codes-and-standards/nfpa-1670-standard-development/1670](https://www.nfpa.org/codes-and-standards/nfpa-1670-standard-development/1670)
4. **DHS Science and Technology Directorate — BIPS 08** (*Field Guide for Building Stabilization and Shoring Techniques*, October 2011, Whole Building Design Guide / WBDG)：  
   [https://www.wbdg.org/ffc/department-of-homeland-security/dhs-criteria/bips-08](https://www.wbdg.org/ffc/department-of-homeland-security/dhs-criteria/bips-08)
5. **DHS BIPS 08 官方完整文件歸檔（Homeland Security Digital Library / HSDL）**：  
   [https://www.hsdl.org/document/708878](https://www.hsdl.org/document/708878)
6. **FEMA US&R / USACE *Shoring Operations Guide (SOG)*（California Task Force 4 / CA-RTF-4 文件庫）**：  
   [https://cartf4.com/documents](https://cartf4.com/documents)
7. **USACE Structures Specialist Field Operations Guide (StS FOG) & US&R 結構工程參考資料庫（DisasterEngineer.org）**：  
   [https://disasterengineer.org](https://disasterengineer.org)
8. **OSHA 29 CFR 1926 Subpart P Appendix C** (*Timber Shoring for Trenches* — 溝槽木質支撐 Struts / Wales / Uprights 規範對照)：  
   [https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926SubpartPAppC](https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926SubpartPAppC)
