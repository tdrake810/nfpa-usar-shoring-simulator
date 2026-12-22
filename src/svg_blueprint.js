/**
 * NFPA 1006 / FEMA US&R Shoring Simulator (Metric CM Edition)
 * 2D / 3D 工程藍圖與節點大樣 SVG 即時渲染模組 (svg_blueprint.js)
 * -------------------------------------------------------------------------
 * 全面支援：
 * 1. 15 種支撐所有參數滑桿 (高度、間距、斜度 θ、枕木長、組數、木料斷面) 100% 即時連動 2D 與 3D 幾何圖形
 * 2. 嚴格依據 NFPA 1006 / NFPA 2500、FEMA / USACE US&R SOG 5.0 與 UN INSARAG 國際規範繪製精確鐵釘排列：
 *    - 半夾板 15×30cm [6"×12"] (8d 釘：橫板 4 釘 + 立柱 4 釘 = 8 釘)
 *    - 全夾板 30×30cm [12"×12"] (8d 釘：橫板 5 釘五點梅花 + 立柱 8 釘雙排四列交錯 = 13 釘)
 *    - 雙夾板 60×30cm [24"×12"] (8d 釘：上板 5 釘梅花 + 中段立柱 14 釘雙排七列交錯 + 下板 5 釘梅花 = 24 釘)
 *    - 阻擋塊 5×10cm [2×4] (16d 梅花交錯釘法，距主木尾端 ≥15cm [6"]、釘距 ≤5cm [2"])：30cm[12"](8釘)、45cm[18"](11釘)、60cm[24"](14釘)、75cm[30"](17釘)
 *    - 連結板端點：2×4 (5×10cm) 端點 3 釘三角形排列；2×6 (5×15cm) 端點 5 釘五點梅花排列
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ShoringBlueprint = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function svgHeader(width, height, title) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" role="img" aria-label="${title}" style="background:#081220;font-family:'JetBrains Mono','Noto Sans TC',monospace,sans-serif;">
    <defs>
      <pattern id="grid-minor" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.07)" stroke-width="0.7"/>
      </pattern>
      <pattern id="grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
        <rect width="100" height="100" fill="url(#grid-minor)"/>
        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(56,189,248,0.16)" stroke-width="1.1"/>
      </pattern>
      <pattern id="concrete-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(148,163,184,0.38)" stroke-width="2"/>
      </pattern>
      <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8"/>
      </marker>
      <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24"/>
      </marker>
      <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171"/>
      </marker>
      <linearGradient id="wood-main" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#eab308" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#b45309" stop-opacity="0.94"/>
      </linearGradient>
      <linearGradient id="wood-brace" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="#d97706" stop-opacity="0.86"/>
      </linearGradient>
      <linearGradient id="gusset-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0284c7" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#0369a1" stop-opacity="0.92"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#grid-major)"/>
    <!-- 台北市搜救隊工程藍圖底圖浮水印 (TPE US&R Blueprint Watermark) -->
    <g pointer-events="none" opacity="0.075" transform="translate(${width / 2}, ${height / 2}) rotate(-18)">
      <circle cx="0" cy="-8" r="115" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-dasharray="12,6"/>
      <circle cx="0" cy="-8" r="98" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
      <text x="0" y="-18" fill="#38bdf8" font-size="38" font-weight="900" letter-spacing="8" text-anchor="middle">台北市搜救隊</text>
      <text x="0" y="16" fill="#f8fafc" font-size="16" font-weight="800" letter-spacing="3.5" text-anchor="middle">TAIPEI URBAN SEARCH &amp; RESCUE</text>
      <text x="0" y="40" fill="#fbbf24" font-size="13" font-weight="700" letter-spacing="2" text-anchor="middle">TPE US&amp;R ｜ NFPA 1006 / FEMA SOG</text>
    </g>
    <rect x="8" y="8" width="${width - 16}" height="${height - 16}" fill="none" stroke="rgba(56,189,248,0.35)" stroke-width="1.5"/>`;
  }

  function drawDimLine(x1, y1, x2, y2, label, color, offsetLabelY) {
    const c = color || "#38bdf8";
    const marker = c === "#fbbf24" ? "url(#arrow-amber)" : c === "#f87171" ? "url(#arrow-red)" : "url(#arrow-cyan)";
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + (offsetLabelY || 0);
    const boxW = Math.max(58, label.length * 7.6 + 16);
    return `
      <g class="dim-line">
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.5" marker-start="${marker}" marker-end="${marker}"/>
        <rect x="${mx - boxW / 2}" y="${my - 10}" width="${boxW}" height="19" rx="4" fill="rgba(9,21,38,0.94)" stroke="${c}" stroke-width="1"/>
        <text x="${mx}" y="${my + 3.5}" fill="${c}" font-size="11" font-weight="700" text-anchor="middle">${label}</text>
      </g>`;
  }

  // ===========================================================================
  // 精確鐵釘排列繪圖函式庫 (NFPA 1006 / FEMA US&R SOG 國際標準)
  // ===========================================================================

  function nailCircle(x, y, r, is16d) {
    const radius = r || 2.2;
    const fill = is16d ? "#fef08a" : "#ffffff";
    const stroke = is16d ? "#991b1b" : "#0f172a";
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
  }

  /**
   * 5 釘五點梅花排列 (2-1-2 Quincunx Pattern)
   * 用於全夾板/雙夾板之橫板區 (Header/Sole) 以及 2×6 連結板端點
   */
  function draw5NailQuincunx(cx, cy, spreadX, spreadY, r, is16d) {
    const sx = spreadX || 12;
    const sy = spreadY || 5;
    const pts = [
      [cx - sx, cy - sy],
      [cx + sx, cy - sy],
      [cx, cy],
      [cx - sx, cy + sy],
      [cx + sx, cy + sy]
    ];
    return pts.map((p) => nailCircle(p[0], p[1], r, is16d)).join("");
  }

  /**
   * 3 釘三角形交錯排列 (2×4 連結板端點專用)
   */
  function draw3NailTriangle(cx, cy, spreadX, spreadY, r) {
    const sx = spreadX || 6;
    const sy = spreadY || 4;
    const pts = [
      [cx - sx, cy - sy],
      [cx + sx, cy],
      [cx - sx * 0.5, cy + sy]
    ];
    return pts.map((p) => nailCircle(p[0], p[1], r, true)).join("");
  }

  /**
   * 立柱區雙排交錯梅花釘 (2 columns × N rows staggered)
   * rows = 4 → 8 釘 (全夾板 30×30cm 立柱側)
   * rows = 2 → 4 釘 (半夾板 15×30cm 立柱側或橫板側)
   * rows = 7 → 14 釘 (雙夾板 60×30cm 中段立柱區)
   */
  function drawStaggered2ColNails(cx, topY, botY, colHalfSpan, rows, r, is16d) {
    const out = [];
    const spanY = botY - topY;
    const stepY = rows > 1 ? spanY / (rows - 0.5) : 0;
    for (let i = 0; i < rows; i++) {
      const yLeft = topY + i * stepY;
      const yRight = Math.min(botY, yLeft + stepY * 0.45);
      out.push(nailCircle(cx - colHalfSpan, yLeft, r, is16d));
      out.push(nailCircle(cx + colHalfSpan, yRight, r, is16d));
    }
    return out.join("");
  }

  /**
   * 繪製 2D 工程藍圖上的標準「全夾板 30×30 cm (5+8=13釘)」節點
   * inverted = false (頂板在上、立柱在下)；inverted = true (底板在下、立柱在上)
   */
  function drawFullGussetNode2D(cx, plateEdgeY, plateH, inverted) {
    const gw = 44;
    const gh = 44;
    if (!inverted) {
      const gy = plateEdgeY + 2;
      const plateMidY = plateEdgeY + plateH / 2;
      const postTopY = plateEdgeY + plateH + 5;
      const postBotY = gy + gh - 4;
      return `<g class="full-gusset-13">
        <polygon points="${cx - gw / 2},${gy} ${cx + gw / 2},${gy} ${cx + gw / 2},${gy + plateH} ${cx + 12},${gy + gh} ${cx - 12},${gy + gh} ${cx - gw / 2},${gy + plateH}" fill="url(#gusset-grad)" stroke="#bae6fd" stroke-width="1.2"/>
        <line x1="${cx - gw / 2}" y1="${plateEdgeY + plateH}" x2="${cx + gw / 2}" y2="${plateEdgeY + plateH}" stroke="rgba(255,255,255,0.4)" stroke-width="0.8" stroke-dasharray="2,2"/>
        ${draw5NailQuincunx(cx, plateMidY, 13, 3.2, 1.7, false)}
        ${drawStaggered2ColNails(cx, postTopY, postBotY, 4.5, 4, 1.7, false)}
      </g>`;
    } else {
      const gy = plateEdgeY - gh - 2;
      const plateMidY = plateEdgeY - plateH / 2;
      const postTopY = gy + 4;
      const postBotY = plateEdgeY - plateH - 5;
      return `<g class="full-gusset-13-inv">
        <polygon points="${cx - 12},${gy} ${cx + 12},${gy} ${cx + gw / 2},${plateEdgeY - plateH} ${cx + gw / 2},${plateEdgeY - 2} ${cx - gw / 2},${plateEdgeY - 2} ${cx - gw / 2},${plateEdgeY - plateH}" fill="url(#gusset-grad)" stroke="#bae6fd" stroke-width="1.2"/>
        <line x1="${cx - gw / 2}" y1="${plateEdgeY - plateH}" x2="${cx + gw / 2}" y2="${plateEdgeY - plateH}" stroke="rgba(255,255,255,0.4)" stroke-width="0.8" stroke-dasharray="2,2"/>
        ${draw5NailQuincunx(cx, plateMidY, 13, 3.2, 1.7, false)}
        ${drawStaggered2ColNails(cx, postTopY, postBotY, 4.5, 4, 1.7, false)}
      </g>`;
    }
  }

  /**
   * 繪製 2D 工程藍圖上的標準「半夾板 15×30 cm (4+4=8釘)」底部節點
   */
  function drawHalfGussetNode2D(cx, botY, plateH) {
    const gw = 38;
    const gh = 26;
    const gy = botY - gh - 2;
    const seamY = botY - plateH;
    return `<g class="half-gusset-8">
      <rect x="${cx - gw / 2}" y="${gy}" width="${gw}" height="${gh}" rx="1.5" fill="url(#gusset-grad)" stroke="#bae6fd" stroke-width="1.1"/>
      <line x1="${cx - gw / 2}" y1="${seamY}" x2="${cx + gw / 2}" y2="${seamY}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8" stroke-dasharray="2,2"/>
      ${drawStaggered2ColNails(cx, gy + 3.5, seamY - 3, 4.2, 2, 1.6, false)}
      ${drawStaggered2ColNails(cx, seamY + 3, botY - 4.5, 9, 2, 1.6, false)}
    </g>`;
  }

  /**
   * 繪製阻擋塊 (Cleat 5×10cm) 精確梅花交錯釘列 (8 / 11 / 14 / 17 釘)
   * isVertical = true 表示垂直貼附於牆板/立柱；false 表示水平貼附於底板/橫樑
   */
  function drawCleatWithStaggeredNails(x, y, w, h, totalNails, isVertical, radius) {
    const r = radius || 1.8;
    const nails = [];
    const pad = isVertical ? Math.min(8, h * 0.12) : Math.min(10, w * 0.1);
    for (let i = 0; i < totalNails; i++) {
      const t = totalNails > 1 ? i / (totalNails - 1) : 0.5;
      const isOdd = i % 2 === 1;
      if (isVertical) {
        const ny = y + pad + t * (h - 2 * pad);
        const nx = x + w * (isOdd ? 0.7 : 0.3);
        nails.push(nailCircle(nx, ny, r, true));
      } else {
        const nx = x + pad + t * (w - 2 * pad);
        const ny = y + h * (isOdd ? 0.7 : 0.3);
        nails.push(nailCircle(nx, ny, r, true));
      }
    }
    return `<g class="cleat-${totalNails}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/>
      ${nails.join("")}
    </g>`;
  }

  /**
   * 繪製實務「成對對向楔型木 (1:6 Opposing Wedges)」2D 剖面/側視圖
   * 兩片三角形楔木相對交疊形成上下平行之矩形承壓面，中央具 1:6 斜向分界線
   */
  function drawOpposingWedges2D(x, y, w, h, rotateDeg, cx, cy) {
    const transformAttr = rotateDeg ? ` transform="rotate(${rotateDeg}, ${cx || x + w / 2}, ${cy || y + h / 2})"` : "";
    const yL = y + h * 0.22;
    const yR = y + h * 0.78;
    return `<g class="opposing-wedges"${transformAttr}>
      <polygon points="${x},${y} ${x + w},${y} ${x + w},${yR} ${x},${yL}" fill="#fde047" stroke="#b45309" stroke-width="1"/>
      <polygon points="${x},${yL} ${x + w},${yR} ${x + w},${y + h} ${x},${y + h}" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>
      <line x1="${x}" y1="${yL}" x2="${x + w}" y2="${yR}" stroke="#78350f" stroke-width="1.3"/>
    </g>`;
  }

  function drawTitleBlock(W, H, calcResult, shoreMeta, viewMode) {
    const loadKg = calcResult.slenderness ? calcResult.slenderness.allowable_load_kg : 0;
    const ratio = calcResult.slenderness ? calcResult.slenderness.slenderness_ratio : "-";
    const isSafe = calcResult.slenderness ? calcResult.slenderness.is_safe : true;
    const statusColor = isSafe ? "#34d399" : "#f87171";
    const modeLabel =
      viewMode === "3d"
        ? "3D 等角立體工程圖"
        : viewMode === "detail"
        ? "鐵釘與夾板/阻擋塊大樣圖"
        : "2D 正視工程藍圖";

    return `
      <g transform="translate(18, 16)">
        <rect x="0" y="0" width="385" height="58" rx="6" fill="rgba(15,23,42,0.9)" stroke="rgba(56,189,248,0.42)" stroke-width="1"/>
        <text x="12" y="20" fill="#38bdf8" font-size="12.5" font-weight="700">[${shoreMeta.code}] ${shoreMeta.name_zh} (${modeLabel})</text>
        <text x="12" y="37" fill="#cbd5e1" font-size="11">${shoreMeta.name_en} | 主材: ${calcResult.lumber_spec.label}</text>
        <text x="12" y="52" fill="${statusColor}" font-size="11" font-weight="700">容許承重: ${loadKg.toLocaleString()} kg | 檢核指標: ${ratio} ${isSafe ? "(合格)" : "(超限警告)"}</text>
      </g>
      <g transform="translate(${W - 275}, ${H - 52})">
        <rect x="0" y="0" width="257" height="36" rx="4" fill="rgba(15,23,42,0.92)" stroke="rgba(251,191,36,0.45)" stroke-width="1"/>
        <text x="10" y="14" fill="#fbbf24" font-size="10" font-weight="800">台北市搜救隊 TAIPEI US&amp;R (TPE USAR)</text>
        <text x="10" y="28" fill="#38bdf8" font-size="9.6" font-weight="700">STD: NFPA 1006 / FEMA SOG 5.0 | 公制 (cm/kg)</text>
      </g>`;
  }

  // ===========================================================================
  // 釘法與夾板/阻擋塊標準工程大樣圖 (Detail View — 對齊 NFPA 1006 / FEMA US&R SOG)
  // ===========================================================================
  function renderFastenerDetailSVG(calcResult, shoreMeta) {
    const W = 820;
    const H = 540;
    let svg = svgHeader(W, H, "NFPA 1006 / FEMA SOG 鐵釘與夾板阻擋塊標準釘法工程大樣圖");

    // 1. 半夾板 (Half Gusset 15×30 cm [6"×12"], 4+4=8支 8d 釘)
    svg += `
      <g transform="translate(24, 84)">
        <rect x="0" y="0" width="245" height="205" rx="8" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.4)"/>
        <text x="12" y="21" fill="#38bdf8" font-size="12.5" font-weight="700">1. 半夾板 (Half Gusset 6"×12")</text>
        <text x="12" y="37" fill="#e2e8f0" font-size="10.8">規格: 15 × 30 cm ｜ 8d 釘 (Ø3.3×63.5mm)</text>
        <text x="12" y="52" fill="#fbbf24" font-size="10.8" font-weight="700">標準釘數: 4 + 4 = 8 釘 (橫板4 + 立柱4)</text>

        <!-- 底板與立柱木材輪廓 -->
        <rect x="35" y="138" width="175" height="32" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.2"/>
        <rect x="97" y="65" width="50" height="73" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.2"/>
        <text x="42" y="158" fill="#fef08a" font-size="9.5">底板/頂板</text>
        <text x="108" y="80" fill="#fef08a" font-size="9.5">支柱</text>

        <!-- 15x30cm 半夾板 (寬 96px 代表 30cm, 高 48px 代表 15cm) -->
        <rect x="74" y="114" width="96" height="48" rx="2" fill="url(#gusset-grad)" stroke="#e0f2fe" stroke-width="1.6"/>
        <line x1="74" y1="138" x2="170" y2="138" stroke="rgba(255,255,255,0.55)" stroke-width="1" stroke-dasharray="3,3"/>

        <!-- 立柱區 4 釘 (2x2 交錯) -->
        ${nailCircle(112, 121, 2.7, false)}
        ${nailCircle(132, 124, 2.7, false)}
        ${nailCircle(112, 131, 2.7, false)}
        ${nailCircle(132, 134, 2.7, false)}

        <!-- 橫板區 4 釘 (雙排梯形交錯) -->
        ${nailCircle(92, 145, 2.7, false)}
        ${nailCircle(114, 154, 2.7, false)}
        ${nailCircle(130, 145, 2.7, false)}
        ${nailCircle(152, 154, 2.7, false)}

        <text x="122" y="186" fill="#38bdf8" font-size="10.5" font-weight="700" text-anchor="middle">立柱 4 釘 (雙排) + 橫板 4 釘 = 共 8 支 8d 釘</text>
        <text x="122" y="199" fill="#94a3b8" font-size="9.5" text-anchor="middle">註：避開木材接縫處，對稱打入木心</text>
      </g>`;

    // 2. 全夾板 (Full Gusset 30×30 cm [12"×12"], 5+8=13支 8d 釘)
    svg += `
      <g transform="translate(284, 84)">
        <rect x="0" y="0" width="250" height="205" rx="8" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.4)"/>
        <text x="12" y="21" fill="#38bdf8" font-size="12.5" font-weight="700">2. 全夾板 (Full Gusset 12"×12")</text>
        <text x="12" y="37" fill="#e2e8f0" font-size="10.8">規格: 30 × 30 cm ｜ 8d 釘 (Ø3.3×63.5mm)</text>
        <text x="12" y="52" fill="#fbbf24" font-size="10.8" font-weight="700">標準釘數: 5 + 8 = 13 釘 (5梅花 + 8雙排)</text>

        <!-- 頂板與立柱木材輪廓 -->
        <rect x="35" y="64" width="180" height="32" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.2"/>
        <rect x="100" y="96" width="50" height="74" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.2"/>

        <!-- 30x30cm 全夾板 (92x92 px 削角五邊形/方形) -->
        <polygon points="79,66 171,66 171,96 146,158 104,158 79,96" fill="url(#gusset-grad)" stroke="#e0f2fe" stroke-width="1.6"/>
        <line x1="79" y1="96" x2="171" y2="96" stroke="rgba(255,255,255,0.55)" stroke-width="1" stroke-dasharray="3,3"/>

        <!-- 頂板區 5 釘五點梅花 (2-1-2) -->
        ${draw5NailQuincunx(125, 81, 24, 7.5, 2.7, false)}

        <!-- 立柱區 8 釘雙排四列交錯 (2 cols x 4 rows staggered) -->
        ${drawStaggered2ColNails(125, 105, 150, 9.5, 4, 2.7, false)}

        <text x="125" y="185" fill="#38bdf8" font-size="10.5" font-weight="700" text-anchor="middle">橫板 5 釘 (五點梅花) + 立柱 8 釘 (雙排4列交錯)</text>
        <text x="125" y="199" fill="#94a3b8" font-size="9.5" text-anchor="middle">註：Raker 三角全夾板 (30×30cm) 同為 5+8=13 釘</text>
      </g>`;

    // 3. 雙夾板 (Double Gusset 60×30 cm [24"×12"], 5+5+14=24支 8d 釘)
    svg += `
      <g transform="translate(548, 84)">
        <rect x="0" y="0" width="248" height="205" rx="8" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.4)"/>
        <text x="12" y="21" fill="#38bdf8" font-size="12.5" font-weight="700">3. 雙夾板 (Double Gusset 24"×12")</text>
        <text x="12" y="37" fill="#e2e8f0" font-size="10.8">規格: 60 × 30 cm ｜ 8d 釘 (Ø3.3×63.5mm)</text>
        <text x="12" y="52" fill="#fbbf24" font-size="10.8" font-weight="700">標準釘數: 5 + 5 + 14 = 24 釘</text>

        <!-- 上橫樑、中段立柱、下橫樑輪廓 -->
        <rect x="42" y="62" width="164" height="22" fill="url(#wood-main)" stroke="#fde047" stroke-width="1"/>
        <rect x="100" y="84" width="48" height="62" fill="url(#wood-main)" stroke="#fde047" stroke-width="1"/>
        <rect x="42" y="146" width="164" height="22" fill="url(#wood-main)" stroke="#fde047" stroke-width="1"/>

        <!-- 60x30cm 雙夾板 -->
        <rect x="82" y="63" width="84" height="104" rx="2" fill="url(#gusset-grad)" stroke="#e0f2fe" stroke-width="1.6"/>
        <line x1="82" y1="84" x2="166" y2="84" stroke="rgba(255,255,255,0.5)" stroke-width="1" stroke-dasharray="3,3"/>
        <line x1="82" y1="146" x2="166" y2="146" stroke="rgba(255,255,255,0.5)" stroke-width="1" stroke-dasharray="3,3"/>

        <!-- 上橫板 5 釘梅花 + 中段 14 釘 (2x7交錯) + 下橫板 5 釘梅花 -->
        ${draw5NailQuincunx(124, 73.5, 22, 5, 2.4, false)}
        ${drawStaggered2ColNails(124, 90, 140, 9.5, 7, 2.3, false)}
        ${draw5NailQuincunx(124, 156.5, 22, 5, 2.4, false)}

        <text x="124" y="185" fill="#38bdf8" font-size="10.3" font-weight="700" text-anchor="middle">上板5釘 + 中段14釘(2×7交錯) + 下板5釘 = 24釘</text>
        <text x="124" y="199" fill="#94a3b8" font-size="9.5" text-anchor="middle">另有連結板端點：2×4 打 3 釘 ｜ 2×6 打 5 釘</text>
      </g>`;

    // 4. 阻擋塊 (Cleats 5×10cm [2×4]) 16d 梅花釘標準排列規範 (距尾端 ≥ 15cm [6"]、釘距 ≤ 5cm [2"])
    svg += `
      <g transform="translate(24, 300)">
        <rect x="0" y="0" width="772" height="178" rx="8" fill="rgba(15,23,42,0.9)" stroke="rgba(251,191,36,0.5)"/>
        <text x="16" y="23" fill="#fbbf24" font-size="12.4" font-weight="700">4. FEMA SOG / DHS BIPS 08 阻擋塊 (Cleats) 16d 塗層釘 (Coated Cooler 首選) 交錯釘法規範</text>
        ${[
          { len: "30 cm (12\")", nails: 8, desc: "4+4 交錯 (局部止滑)", x: 16, w: 168, cleatW: 96 },
          { len: "45 cm (18\")", nails: 11, desc: "6+5 交錯 (立柱/水平撐)", x: 198, w: 178, cleatW: 114 },
          { len: "60 cm (24\")", nails: 14, desc: "4×4 45°:14釘 / 6×6:20釘", x: 390, w: 182, cleatW: 126 },
          { len: "75 cm (30\")", nails: 20, desc: "4×4 60°:20釘 / 6×6:29釘", x: 586, w: 172, cleatW: 132 }
        ]
          .map(function (c) {
            const baseEndSpace = 34; // 代表距主木尾端 >= 15 cm
            const cleatX = baseEndSpace;
            const cleatY = 44;
            const cleatH = 38;
            return `<g transform="translate(${c.x}, 0)">
              <!-- 底層主木材 (標示尾端 >= 15 cm 安全距離) -->
              <rect x="4" y="36" width="${c.w - 8}" height="54" rx="3" fill="url(#wood-main)" stroke="#fde047" stroke-width="1"/>
              <!-- 尾端 >=15cm 標示區 -->
              <line x1="4" y1="32" x2="${cleatX}" y2="32" stroke="#38bdf8" stroke-width="1.3"/>
              <text x="${(4 + cleatX) / 2}" y="29" fill="#38bdf8" font-size="8.8" font-weight="700" text-anchor="middle">≥15cm</text>
              <!-- 2x4 阻擋塊本體與精確雙排梅花交錯 16d 釘 -->
              ${drawCleatWithStaggeredNails(cleatX, cleatY, c.cleatW, cleatH, c.nails, false, 2.3)}
              <text x="${c.w / 2}" y="110" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">${c.len} → ${c.nails} 支 16d 釘</text>
              <text x="${c.w / 2}" y="126" fill="#fde047" font-size="10.2" text-anchor="middle">梅花交錯 (${c.desc}，釘距 ≤ 5cm)</text>
            </g>`;
          })
          .join("")}
        <!-- 下方補充 2x4 (3釘) 與 2x6 (5釘) 端點釘法圖示 -->
        <g transform="translate(16, 138)">
          <rect x="0" y="0" width="740" height="30" rx="5" fill="rgba(8,18,32,0.85)" stroke="rgba(56,189,248,0.3)"/>
          <text x="14" y="19" fill="#38bdf8" font-size="11.2" font-weight="700">連結板 (Braces / Lacing) 端點 16d 釘法：</text>
          <rect x="255" y="4" width="44" height="22" fill="url(#wood-brace)" stroke="#fef08a"/>
          ${draw3NailTriangle(277, 15, 9, 5, 2.2)}
          <text x="308" y="19" fill="#f8fafc" font-size="11" font-weight="700">2×4 (5×10cm) 端點 = 3 釘 (三角交錯)</text>
          <rect x="515" y="3" width="52" height="24" fill="url(#wood-brace)" stroke="#fef08a"/>
          ${draw5NailQuincunx(541, 15, 13, 5.5, 2.2, true)}
          <text x="576" y="19" fill="#f8fafc" font-size="11" font-weight="700">2×6 (5×15cm) 端點 = 5 釘 (五點梅花)</text>
        </g>
      </g>`;

    svg += drawTitleBlock(W, H, calcResult, shoreMeta, "detail");
    svg += `</svg>`;
    return svg;
  }

  // ===========================================================================
  // 3D 等角立體視圖渲染器 (所有 15 種支撐完整隨參數動態變化)
  // ===========================================================================
  function isoPoint(x, y, z, originX, originY, scale) {
    const angle = Math.PI / 6;
    const sx = originX + (x - z) * Math.cos(angle) * scale;
    const sy = originY - y * scale + (x + z) * Math.sin(angle) * scale * 0.62;
    return { x: Math.round(sx * 10) / 10, y: Math.round(sy * 10) / 10 };
  }

  function drawIsoBox(x, y, z, dx, dy, dz, ox, oy, scale, fillTop, fillLeft, fillRight, stroke) {
    const p100 = isoPoint(x + dx, y, z, ox, oy, scale);
    const p101 = isoPoint(x + dx, y, z + dz, ox, oy, scale);
    const p001 = isoPoint(x, y, z + dz, ox, oy, scale);

    const p010 = isoPoint(x, y + dy, z, ox, oy, scale);
    const p110 = isoPoint(x + dx, y + dy, z, ox, oy, scale);
    const p111 = isoPoint(x + dx, y + dy, z + dz, ox, oy, scale);
    const p011 = isoPoint(x, y + dy, z + dz, ox, oy, scale);

    const st = stroke || "#78350f";
    return `<g stroke="${st}" stroke-width="0.9" stroke-linejoin="round">
      <polygon points="${p010.x},${p010.y} ${p110.x},${p110.y} ${p111.x},${p111.y} ${p011.x},${p011.y}" fill="${fillTop || "#fbbf24"}"/>
      <polygon points="${p001.x},${p001.y} ${p101.x},${p101.y} ${p111.x},${p111.y} ${p011.x},${p011.y}" fill="${fillLeft || "#d97706"}"/>
      <polygon points="${p100.x},${p100.y} ${p101.x},${p101.y} ${p111.x},${p111.y} ${p110.x},${p110.y}" fill="${fillRight || "#b45309"}"/>
    </g>`;
  }

  function drawIsoBeamSegment(p1, p2, thicknessPx, colorMain, colorEdge) {
    return `<g>
      <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${colorEdge || "#78350f"}" stroke-width="${thicknessPx + 2}" stroke-linecap="round"/>
      <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${colorMain || "#f59e0b"}" stroke-width="${thicknessPx}" stroke-linecap="round"/>
    </g>`;
  }

  function render3DIsometricSVG(calcResult, shoreMeta) {
    const W = 820;
    const H = 520;
    let svg = svgHeader(W, H, `${shoreMeta.name_zh} 3D 等角工程藍圖`);
    const g = calcResult.geometry;
    const ox = 410;
    const oy = 410;

    if (g.type === "v5_box_cribbing") {
      // 3D 井字型枕木堆疊 — 嚴守「同一層不超過 2 個堆疊物」與「固定規格 30×10×5cm 標準楔形木 (厚 5cm = 1/2 枕木高)」，絕不變魔術縮放楔木！
      const scale = clamp(175 / Math.max(g.L_crib, g.H_high || g.H_total), 0.9, 1.48);
      const L = g.L_crib;
      const D = g.D_lumber;
      const layers = Math.min(14, g.num_layers);
      const mCount = g.members_per_layer;
      const span = L - 20;
      const sched = g.layer_wedge_schedule || [];
      const stdWedgeLen = 30; // 固定長度 30 cm
      const stdWedgeH = 5; // 固定尾端厚度 5 cm

      for (let layer = 0; layer < layers; layer++) {
        const yLow = layer * D;
        const prevRise = layer === 0 || !sched[layer - 1] ? 0 : sched[layer - 1].cumulative_rise_cm;
        const currInfo = sched[layer] || { has_wedge: false, wedge_engage_h_cm: 0, cumulative_rise_cm: 0 };
        const currRise = currInfo.cumulative_rise_cm;
        const yHighPrevTop = layer * D + prevRise;
        const yHighCurrBot = layer * D + currRise;
        const isLongitudinal = (layers - 1 - layer) % 2 === 0;

        for (let m = 0; m < mCount; m++) {
          const offset = mCount === 2 ? (m === 0 ? 10 : L - 10 - D) : 10 + m * ((span - D) / 2);

          // 若該層為加楔調斜層 (currInfo.has_wedge)，於高側交點繪製「固定規格 30×10×5 cm 標準楔形木」
          // 若為部分推入 (wedge_engage_h_cm < 5cm)，楔木本身仍維持 30×5cm 固定大小，僅向外移出未推入段！
          if (currInfo.has_wedge) {
            const zWedge = offset - L / 2;
            const protrudeLen = ((stdWedgeH - currInfo.wedge_engage_h_cm) / stdWedgeH) * stdWedgeLen;
            const wedgeXStart = L / 2 - 10 - stdWedgeLen + protrudeLen;
            svg += drawIsoBox(
              wedgeXStart,
              yHighPrevTop,
              zWedge,
              stdWedgeLen,
              stdWedgeH,
              D,
              ox,
              oy,
              scale,
              "#fef08a",
              "#f59e0b",
              "#b45309"
            );
          }

          if (isLongitudinal) {
            const zCenter = offset - L / 2 + D / 2;
            if (currRise > 0.1) {
              const p1 = isoPoint(-L / 2, yLow + D * 0.5, zCenter, ox, oy, scale);
              const p2 = isoPoint(L / 2, yHighCurrBot + D * 0.5, zCenter, ox, oy, scale);
              svg += drawIsoBeamSegment(p1, p2, D * scale * 0.88, "#f59e0b", "#78350f");
            } else {
              svg += drawIsoBox(-L / 2, yLow, offset - L / 2, L, D, D, ox, oy, scale);
            }
          } else {
            const xPos = offset - L / 2;
            const ratioX = (offset - 10) / Math.max(1, span - D);
            const yAtX = yLow + ratioX * currRise;
            svg += drawIsoBox(xPos, yAtX, -L / 2, D, D, L, ox, oy, scale, "#fcd34d", "#f59e0b", "#b45309");
          }
        }
      }

      // 若為水平樓板 (slope_deg === 0)，於頂層交點繪製 1 組 2 片標準 30×10×5cm 對向楔型木
      const finalRise = sched.length > 0 ? sched[sched.length - 1].cumulative_rise_cm : 0;
      const topLowY = layers * D + (g.slope_deg === 0 ? 5 : 0);
      if (g.slope_deg === 0) {
        for (let m = 0; m < mCount; m++) {
          const zOff = mCount === 2 ? (m === 0 ? 10 : L - 10 - D) : 10 + m * ((span - D) / 2);
          const zPos = zOff - L / 2;
          svg += drawIsoBox(-L / 2 + 10, layers * D, zPos, stdWedgeLen * 0.6, stdWedgeH, D, ox, oy, scale, "#fef08a", "#f59e0b", "#b45309");
          svg += drawIsoBox(L / 2 - 10 - stdWedgeLen * 0.6, layers * D, zPos, stdWedgeLen * 0.6, stdWedgeH, D, ox, oy, scale, "#fef08a", "#f59e0b", "#b45309");
        }
      }

      // 最上方斜樓板 (或水平樓板) 混凝土面
      const sL1 = isoPoint(-L / 2 - 15, topLowY, -L / 2, ox, oy, scale);
      const sR1 = isoPoint(L / 2 + 15, topLowY + finalRise, -L / 2, ox, oy, scale);
      const sR2 = isoPoint(L / 2 + 15, topLowY + finalRise, L / 2, ox, oy, scale);
      const sL2 = isoPoint(-L / 2 - 15, topLowY, L / 2, ox, oy, scale);

      svg += `<polygon points="${sL1.x},${sL1.y} ${sR1.x},${sR1.y} ${sR2.x},${sR2.y} ${sL2.x},${sL2.y}" fill="rgba(148,163,184,0.34)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6,3"/>`;
      svg += `<text x="410" y="96" fill="#fbbf24" font-size="12" font-weight="700" text-anchor="middle">3D 井字堆疊 (固定 30×${D}×5cm 標準楔木｜${g.slope_deg > 0 ? `僅第 ${(g.wedged_layer_numbers || []).join("、")} 層縱向枕木下各夾 1 塊楔木 (每夾層 = 1枕木+1楔木 ≤ 2堆疊物)` : "水平堆疊 + 頂層對向楔木"})</text>`;
    } else if (
      g.type === "v6_sloped_type1" ||
      g.type === "v7_sloped_type2" ||
      g.type === "v8_sloped_type3"
    ) {
      // 3D 斜樓板支撐 (隨 slope_deg、H_short、S_spacing 動態傾斜，完整呈現傾斜柱 vs 垂直柱、水平連板與對角斜撐)
      const thetaRad = (g.slope_deg * Math.PI) / 180;
      const S = g.S_spacing;
      const D = g.D_lumber;
      const isType1 = g.type === "v6_sloped_type1";
      const isType2 = g.type === "v7_sloped_type2";
      const isType3 = g.type === "v8_sloped_type3";
      const isPerp = isType1 || isType2;
      const scale = clamp(185 / Math.max(g.L_sole || 220, g.H_tall + 40), 0.52, 0.78);
      const oy3d = oy + 18;

      // 計算兩柱在 3D 空間中的真實頂底座標
      let xShortTop, yShortTop, xShortBot, yShortBot;
      let xTallTop, yTallTop, xTallBot, yTallBot;

      if (isPerp) {
        // Type 1 (正交土壤) & Type 2 (正交底板): 支柱垂直於斜樓板
        xShortTop = -S * 0.55;
        yShortTop = (isType1 ? 0 : D) + g.L_post_short * Math.cos(thetaRad);
        xShortBot = xShortTop + g.L_post_short * Math.sin(thetaRad);
        yShortBot = isType1 ? 0 : D;

        xTallTop = xShortTop + S * Math.cos(thetaRad);
        yTallTop = yShortTop + S * Math.sin(thetaRad);
        xTallBot = xTallTop + g.L_post_tall * Math.sin(thetaRad);
        yTallBot = isType1 ? 0 : D;
      } else {
        // Type 3: 支柱鉛垂於水平底板
        xShortBot = -S / 2;
        yShortBot = D + 5;
        xShortTop = -S / 2;
        yShortTop = yShortBot + g.L_post_short;

        xTallBot = S / 2;
        yTallBot = D + 5;
        xTallTop = S / 2;
        yTallTop = yTallBot + g.L_post_tall;
      }

      if (isType1) {
        // Type 1 無連續底板，繪製獨立土壤承壓墊
        svg += drawIsoBox(xShortBot - 15, -4, -15, 30, 6, 30, ox, oy3d, scale, "#94a3b8", "#64748b", "#475569");
        svg += drawIsoBox(xTallBot - 15, -4, -15, 30, 6, 30, ox, oy3d, scale, "#94a3b8", "#64748b", "#475569");
      } else {
        const soleLeft = xShortBot - 30;
        const soleRight = xTallBot + (isType2 ? 75 : 30);
        svg += drawIsoBox(soleLeft, 0, -D / 2, soleRight - soleLeft, D, D, ox, oy3d, scale);
      }

      const pShortBot = isoPoint(xShortBot, yShortBot, 0, ox, oy3d, scale);
      const pShortTop = isoPoint(xShortTop, yShortTop, 0, ox, oy3d, scale);
      const pTallBot = isoPoint(xTallBot, yTallBot, 0, ox, oy3d, scale);
      const pTallTop = isoPoint(xTallTop, yTallTop, 0, ox, oy3d, scale);

      svg += drawIsoBeamSegment(pShortBot, pShortTop, D * 0.9, "#eab308", "#78350f");
      svg += drawIsoBeamSegment(pTallBot, pTallTop, D * 0.9, "#eab308", "#78350f");

      // 水平連板 (Horizontal Mid-Brace) 與 對角斜撐 (Diagonal Brace)
      const midY = yShortBot + (yShortTop - yShortBot) * 0.35;
      const xShortMid = xShortBot + (xShortTop - xShortBot) * 0.35;
      const tTall = (midY - yTallBot) / Math.max(1, yTallTop - yTallBot);
      const xTallMid = xTallBot + (xTallTop - xTallBot) * tTall;
      const pHorizL = isoPoint(xShortMid, midY, D * 0.55, ox, oy3d, scale);
      const pHorizR = isoPoint(xTallMid, midY, D * 0.55, ox, oy3d, scale);
      svg += drawIsoBeamSegment(pHorizL, pHorizR, 6, "#38bdf8", "#0284c7");
      svg += drawIsoBeamSegment(pShortTop, pTallBot, 6.5, "#fde047", "#b45309");

      // 斜向頂板 (Header) 與上方斜樓板面
      const dxH = xTallTop - xShortTop;
      const dyH = yTallTop - yShortTop;
      const lenH = Math.max(1, Math.sqrt(dxH * dxH + dyH * dyH));
      const ux = dxH / lenH;
      const uy = dyH / lenH;
      const extL = 30;
      const extR = isType3 ? 75 : 30;

      const pHeadL = isoPoint(xShortTop - ux * extL, yShortTop - uy * extL + D * 0.5, 0, ox, oy3d, scale);
      const pHeadR = isoPoint(xTallTop + ux * extR, yTallTop + uy * extR + D * 0.5, 0, ox, oy3d, scale);
      svg += drawIsoBeamSegment(pHeadL, pHeadR, D, "#f59e0b", "#fef08a");

      // 3D 斜樓板混凝土面
      const s1 = isoPoint(xShortTop - ux * (extL + 15), yShortTop - uy * (extL + 15) + D + 6, -35, ox, oy3d, scale);
      const s2 = isoPoint(xTallTop + ux * (extR + 15), yTallTop + uy * (extR + 15) + D + 6, -35, ox, oy3d, scale);
      const s3 = isoPoint(xTallTop + ux * (extR + 15), yTallTop + uy * (extR + 15) + D + 6, 35, ox, oy3d, scale);
      const s4 = isoPoint(xShortTop - ux * (extL + 15), yShortTop - uy * (extL + 15) + D + 6, 35, ox, oy3d, scale);
      svg += `<polygon points="${s1.x},${s1.y} ${s2.x},${s2.y} ${s3.x},${s3.y} ${s4.x},${s4.y}" fill="rgba(148,163,184,0.28)" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5,3"/>`;

      svg += `<text x="410" y="96" fill="#38bdf8" font-size="12.2" font-weight="700" text-anchor="middle">3D 斜樓板支撐 (傾角 θ = ${g.slope_deg}°｜${isType1 ? "Type 1 正交斜板・無底板入土槽" : isType2 ? "Type 2 柱正交斜板 (無楔木)" : "Type 3 柱鉛垂於地面 (含楔木)"}｜短柱 ${g.L_post_short} / 長柱 ${g.L_post_tall} cm)</text>`;
    } else if (g.type === "v4_laced_post") {
      // 3D 四柱箱型支撐 — 依據等角投影景深 (Painter's Algorithm 由遠至近) 完整繪製四個立面之水平中板、K 型對角斜撐與斜樓板傾角 slope_deg 連動！
      const scale = 0.56;
      const S = g.S_spacing;
      const Lp = g.L_plate;
      const Hshort = g.L_post_short || g.L_post;
      const Htall = g.L_post_tall || g.L_post;
      const D = g.D_lumber;
      const tiers = g.tier_count || 2;
      const segH = Hshort / tiers;
      const isXPattern = g.brace_pattern === "x_brace";
      const oy3d = oy + 22;

      // Step 1: 遠端底板 (z = -S/2) 與最遠角柱 (-S/2, -S/2)
      svg += drawIsoBox(-Lp / 2, 0, -S / 2, Lp, D, D, ox, oy3d, scale);
      svg += drawIsoBox(-S / 2, D + 5, -S / 2, D, Hshort, D, ox, oy3d, scale);

      // Step 2: 遠端兩個背面 (後立面 z = -S/2 與 左立面 x = -S/2) 的水平中板與 K 型斜撐
      svg += `<g opacity="0.52">`;
      for (let i = 1; i <= g.midbrace_layers; i++) {
        const my = D + 5 + (Hshort / (g.midbrace_layers + 1)) * i;
        svg += drawIsoBox(-S / 2 - 8, my - 5, -S / 2 - 4, S + D + 16, 10, 4, ox, oy3d, scale, "#0284c7", "#0369a1", "#075985");
        svg += drawIsoBox(-S / 2 - 4, my - 5, -S / 2 - 8, 4, 10, S + D + 16, ox, oy3d, scale, "#0284c7", "#0369a1", "#075985");
      }
      for (let t = 0; t < tiers; t++) {
        const yBot = D + 5 + t * segH;
        const yTop = yBot + segH;
        const isEven = isXPattern ? false : t % 2 === 0;
        const bStart = isoPoint(isEven ? -S / 2 + D / 2 : S / 2 + D / 2, yTop - 5, -S / 2, ox, oy3d, scale);
        const bEnd = isoPoint(isEven ? S / 2 + D / 2 : -S / 2 + D / 2, yBot + 5, -S / 2, ox, oy3d, scale);
        svg += drawIsoBeamSegment(bStart, bEnd, 5, "#d97706", "#78350f");

        const lStart = isoPoint(-S / 2, yTop - 5, isEven ? -S / 2 + D / 2 : S / 2 + D / 2, ox, oy3d, scale);
        const lEnd = isoPoint(-S / 2, yBot + 5, isEven ? S / 2 + D / 2 : -S / 2 + D / 2, ox, oy3d, scale);
        svg += drawIsoBeamSegment(lStart, lEnd, 5, "#d97706", "#78350f");
      }
      svg += `</g>`;

      // Step 3: 近端底板 (z = S/2) 與其餘三根立柱 (右側兩根立柱隨 slope_deg 增高至 Htall)
      svg += drawIsoBox(-Lp / 2, 0, S / 2, Lp, D, D, ox, oy3d, scale);
      svg += drawIsoBox(S / 2, D + 5, -S / 2, D, Htall, D, ox, oy3d, scale);
      svg += drawIsoBox(-S / 2, D + 5, S / 2, D, Hshort, D, ox, oy3d, scale);
      svg += drawIsoBox(S / 2, D + 5, S / 2, D, Htall, D, ox, oy3d, scale);

      // Step 4: 遠端與近端頂板 (Headers — 當 slope_deg > 0 時自動隨長短柱傾斜)
      if (g.slope_deg > 0) {
        const dropH = Htall - Hshort;
        const extRatio = 30 / Math.max(1, S);
        const pRearL = isoPoint(-Lp / 2, D + 5 + Hshort - dropH * extRatio + D / 2, -S / 2 + D / 2, ox, oy3d, scale);
        const pRearR = isoPoint(Lp / 2, D + 5 + Htall + dropH * extRatio + D / 2, -S / 2 + D / 2, ox, oy3d, scale);
        const pFrontL = isoPoint(-Lp / 2, D + 5 + Hshort - dropH * extRatio + D / 2, S / 2 + D / 2, ox, oy3d, scale);
        const pFrontR = isoPoint(Lp / 2, D + 5 + Htall + dropH * extRatio + D / 2, S / 2 + D / 2, ox, oy3d, scale);
        svg += drawIsoBeamSegment(pRearL, pRearR, D * scale * 1.15, "#f59e0b", "#78350f");
        svg += drawIsoBeamSegment(pFrontL, pFrontR, D * scale * 1.15, "#fbbf24", "#78350f");
      } else {
        svg += drawIsoBox(-Lp / 2, D + 5 + Hshort, -S / 2, Lp, D, D, ox, oy3d, scale);
        svg += drawIsoBox(-Lp / 2, D + 5 + Hshort, S / 2, Lp, D, D, ox, oy3d, scale);
      }

      // Step 5: 最靠近觀者的兩個正面 — 左前正面 (z = S/2 + D) 與 右前側面 (x = S/2 + D) 的水平中板與 K 型對角斜撐
      for (let i = 1; i <= g.midbrace_layers; i++) {
        const my = D + 5 + (Hshort / (g.midbrace_layers + 1)) * i;
        svg += drawIsoBox(-S / 2 - 8, my - 5, S / 2 + D, S + D + 16, 10, 4, ox, oy3d, scale, "#38bdf8", "#0284c7", "#0369a1");
        svg += drawIsoBox(S / 2 + D, my - 5, -S / 2 - 8, 4, 10, S + D + 16, ox, oy3d, scale, "#38bdf8", "#0284c7", "#0369a1");
      }

      for (let t = 0; t < tiers; t++) {
        const yBot = D + 5 + t * segH;
        const yTop = yBot + segH;
        const isEven = isXPattern ? true : t % 2 === 0;

        const fStart = isoPoint(isEven ? -S / 2 + D / 2 : S / 2 + D / 2, yTop - 5, S / 2 + D + 2, ox, oy3d, scale);
        const fEnd = isoPoint(isEven ? S / 2 + D / 2 : -S / 2 + D / 2, yBot + 5, S / 2 + D + 2, ox, oy3d, scale);
        svg += drawIsoBeamSegment(fStart, fEnd, 6.5, "#fde047", "#b45309");

        const rStart = isoPoint(S / 2 + D + 2, yTop - 5, isEven ? -S / 2 + D / 2 : S / 2 + D / 2, ox, oy3d, scale);
        const rEnd = isoPoint(S / 2 + D + 2, yBot + 5, isEven ? S / 2 + D / 2 : -S / 2 + D / 2, ox, oy3d, scale);
        svg += drawIsoBeamSegment(rStart, rEnd, 6.5, "#fbbf24", "#92400e");

        if (t > 0 && !isXPattern) {
          const kNodeFront = isoPoint(t % 2 === 1 ? S / 2 + D / 2 : -S / 2 + D / 2, yBot, S / 2 + D + 2, ox, oy3d, scale);
          const kNodeRight = isoPoint(S / 2 + D + 2, yBot, t % 2 === 1 ? S / 2 + D / 2 : -S / 2 + D / 2, ox, oy3d, scale);
          svg += `<circle cx="${kNodeFront.x}" cy="${kNodeFront.y}" r="8" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.8"/>`;
          svg += `<circle cx="${kNodeRight.x}" cy="${kNodeRight.y}" r="8" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.8"/>`;
        }
      }

      svg += `<text x="410" y="96" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">3D 多柱箱型立體塔架 (四面完整 ${isXPattern ? "X 型交叉斜撐" : "K 型對角斜撐 K-Brace"}｜高 ${g.H_total}${g.slope_deg > 0 ? `~${g.H_tall}` : ""} cm｜傾角 θ = ${g.slope_deg || 0}°)</text>`;
    } else if (
      g.type === "l1_solid_sole_raker" ||
      g.type === "l2_split_sole_raker" ||
      g.type === "l3_flying_raker" ||
      g.type === "l4_double_raker"
    ) {
      // 3D 成組 Raker 斜撐視圖 — 真實反映 shore_count (1~4組)、shore_spacing_cm、H_insertion、angle_deg 與 Flying Raker 牆板懸空
      const scale = 0.62;
      const count = g.shore_count;
      const stepZ = clamp(g.shore_spacing_cm * 0.45, 50, 130);
      const isFlying = g.type === "l3_flying_raker";
      const flyGapY = isFlying ? g.H_fly_gap || Math.round(g.H_insertion * 0.38) : 0;
      const zOffsets = [];
      for (let i = 0; i < count; i++) {
        zOffsets.push((i - (count - 1) / 2) * stepZ);
      }

      zOffsets.forEach((z, idx) => {
        if (isFlying) {
          svg += drawIsoBox(-128, 0, z - 8, 42, flyGapY * 0.68, 28, ox, oy, scale, "#475569", "#334155", "#1e293b", "#64748b");
          svg += drawIsoBox(-130, flyGapY, z, 12, g.H_insertion - flyGapY + 55, 12, ox, oy, scale);
        } else {
          svg += drawIsoBox(-130, 0, z, 12, g.H_insertion + 55, 12, ox, oy, scale);
        }

        if (!g.is_split_or_flying) {
          svg += drawIsoBox(-130, 0, z, g.D_ground + 55, 12, 12, ox, oy, scale);
        } else {
          svg += drawIsoBox(-130 + g.D_ground - 20, 0, z, 65, 12, 12, ox, oy, scale);
        }
        const pTop = isoPoint(-118, g.H_insertion, z + 6, ox, oy, scale);
        const pBot = isoPoint(-130 + g.D_ground, 12, z + 6, ox, oy, scale);
        svg += drawIsoBeamSegment(pTop, pBot, g.D_lumber === 15 ? 11 : 8, "#f59e0b", "#78350f");

        if (isFlying) {
          const pWallBot = isoPoint(-118, flyGapY + 14, z + 6, ox, oy, scale);
          const pRakerMid = isoPoint(-118 + (g.D_ground - 12) * 0.62, g.H_insertion * 0.38, z + 6, ox, oy, scale);
          svg += drawIsoBeamSegment(pWallBot, pRakerMid, 6, "#38bdf8", "#0284c7");
        }

        if (g.is_double) {
          const pTopIn = isoPoint(-118, g.H_insertion * 0.55, z + 6, ox, oy, scale);
          const pBotIn = isoPoint(-130 + g.D_ground * 0.55, 12, z + 6, ox, oy, scale);
          svg += drawIsoBeamSegment(pTopIn, pBotIn, 7, "#eab308", "#78350f");
        }

        if (idx > 0) {
          const prevZ = zOffsets[idx - 1];
          const pA1 = isoPoint(-118, g.H_insertion * 0.85, prevZ + 6, ox, oy, scale);
          const pA2 = isoPoint(-118, g.H_insertion * 0.85, z + 6, ox, oy, scale);
          const pB1 = isoPoint(-130 + g.D_ground * 0.8, 18, prevZ + 6, ox, oy, scale);
          const pB2 = isoPoint(-130 + g.D_ground * 0.8, 18, z + 6, ox, oy, scale);
          svg += `<line x1="${pA1.x}" y1="${pA1.y}" x2="${pA2.x}" y2="${pA2.y}" stroke="#38bdf8" stroke-width="4"/>`;
          svg += `<line x1="${pB1.x}" y1="${pB1.y}" x2="${pB2.x}" y2="${pB2.y}" stroke="#38bdf8" stroke-width="4"/>`;
          svg += `<line x1="${pA1.x}" y1="${pA1.y}" x2="${pB2.x}" y2="${pB2.y}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>`;
          svg += `<line x1="${pA2.x}" y1="${pA2.y}" x2="${pB1.x}" y2="${pB1.y}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>`;
        }
      });

      svg += `<text x="410" y="96" fill="#fbbf24" font-size="12.5" font-weight="700" text-anchor="middle">3D 成組 Raker 牆面斜撐 (${count} 組並聯${isFlying ? `｜懸空牆板離地 ${flyGapY} cm 閃避瓦礫` : ""}｜θ = ${g.angle_deg}°｜L_raker = ${g.L_raker} cm)</text>`;
    } else if (g.type === "l5_horizontal_shore" || g.type === "l6_trench_horizontal") {
      // 3D 水平對撐系統 — 隨 W_span、H_wall、strut_layers 動態變化
      const scale = 0.72;
      const Wspan = g.W_span;
      const Hwall = g.H_wall;
      const D = g.D_lumber;

      svg += drawIsoBox(-Wspan / 2, 0, -20, D, Hwall, 40, ox, oy, scale, "#94a3b8", "#64748b", "#475569");
      svg += drawIsoBox(Wspan / 2 - D, 0, -20, D, Hwall, 40, ox, oy, scale, "#94a3b8", "#64748b", "#475569");

      for (let i = 0; i < g.strut_layers; i++) {
        const sy = ((i + 0.6) / g.strut_layers) * (Hwall - 30);
        svg += drawIsoBox(-Wspan / 2 + D, sy, -D / 2, Wspan - 2 * D, D, D, ox, oy, scale);
      }
      svg += `<text x="410" y="96" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">3D 水平對撐系統 (跨距 W_span = ${Wspan} cm｜牆板高 ${Hwall} cm｜共 ${g.strut_layers} 層水平橫樑)</text>`;
    } else if (g.type === "v3_double_post") {
      // 3D 雙T型垂直支撐 (Double-T Shore) — 兩根支撐柱 + 頂部 60×30cm 雙夾板 (Double Gusset) + 中段 60×30cm 連結夾板 (Mid-Brace Gusset) + 底部半夾板與楔木
      const Htotal = g.H_total || 260;
      const Htall = g.H_tall || Htotal;
      const S = g.S_spacing || 60; // 雙柱外緣間距 60 cm
      const gussetW = g.gusset_w_cm || Math.max(60, S);
      const Lp = g.L_plate || 90;
      const D = g.D_lumber || 10;
      const slopeDeg = g.slope_deg || 0;
      const thetaRad = (slopeDeg * Math.PI) / 180;
      const scale = clamp(185 / Math.max(Lp + 30, Htall), 0.58, 0.78);
      const oy3d = oy + 16;

      const hL = Htotal - 2 * D - 5;
      const hR = Htall - 2 * D - 5;

      // 1. 背面 (z = -2) 頂部雙夾板與中段連結夾板 (呈現正反雙面夾板景深)
      svg += `<g opacity="0.55">`;
      svg += drawIsoBox(-gussetW / 2, Htotal - D - 20, -2.5, gussetW, 30, 2, ox, oy3d, scale, "#ea580c", "#c2410c", "#9a3412");
      for (let m = 1; m <= (g.midbrace_layers || 0); m++) {
        const my = D + 5 + (hL / ((g.midbrace_layers || 1) + 1)) * m;
        svg += drawIsoBox(-gussetW / 2, my - 15, -2.5, gussetW, 30, 2, ox, oy3d, scale, "#ea580c", "#c2410c", "#9a3412");
      }
      svg += `</g>`;

      // 2. 水平底板 (Sole Plate) 與兩柱底部 1:6 對向楔型木
      svg += drawIsoBox(-Lp / 2, 0, 0, Lp, D, D, ox, oy3d, scale);
      svg += drawIsoBox(-S / 2 - 2, D, 0, D + 4, 5, D, ox, oy3d, scale, "#fef08a", "#f59e0b", "#b45309");
      svg += drawIsoBox(S / 2 - D - 2, D, 0, D + 4, 5, D, ox, oy3d, scale, "#fef08a", "#f59e0b", "#b45309");

      // 3. 左右兩根垂直支撐柱 (Posts — 外距 S = 60 cm)
      svg += drawIsoBox(-S / 2, D + 5, 0, D, hL, D, ox, oy3d, scale);
      svg += drawIsoBox(S / 2 - D, D + 5, 0, D, hR, D, ox, oy3d, scale);

      // 4. 頂板 (Header — 隨 slope_deg 傾斜或水平)
      if (slopeDeg > 0) {
        const pHL = isoPoint(-Lp / 2, Htotal - D / 2 - ((Lp - S) / 2) * Math.tan(thetaRad), D / 2, ox, oy3d, scale);
        const pHR = isoPoint(Lp / 2, Htall - D / 2 + ((Lp - S) / 2) * Math.tan(thetaRad), D / 2, ox, oy3d, scale);
        svg += drawIsoBeamSegment(pHL, pHR, D * scale * 1.15, "#fbbf24", "#78350f");
      } else {
        svg += drawIsoBox(-Lp / 2, Htotal - D, 0, Lp, D, D, ox, oy3d, scale);
      }

      // 5. 正面 (z = D) 頂部 60×30cm 雙夾板 (Double Gusset)、中段 60×30cm 連結夾板 (Mid-Brace Gusset) 與底部 15×30cm 半夾板
      svg += drawIsoBox(-gussetW / 2, Htotal - D - 20, D, gussetW, 30, 2.2, ox, oy3d, scale, "#fb923c", "#f97316", "#fed7aa");
      for (let m = 1; m <= (g.midbrace_layers || 0); m++) {
        const my = D + 5 + (hL / ((g.midbrace_layers || 1) + 1)) * m;
        svg += drawIsoBox(-gussetW / 2, my - 15, D, gussetW, 30, 2.2, ox, oy3d, scale, "#fb923c", "#f97316", "#fed7aa");
      }
      svg += drawIsoBox(-S / 2 - 2, 2, D, D + 4, 24, 2, ox, oy3d, scale, "#fb923c", "#ea580c", "#fed7aa");
      svg += drawIsoBox(S / 2 - D - 2, 2, D, D + 4, 24, 2, ox, oy3d, scale, "#fb923c", "#ea580c", "#fed7aa");

      svg += `<text x="410" y="96" fill="#fb923c" font-size="12.5" font-weight="700" text-anchor="middle">3D 雙T型垂直支撐 (Double-T Shore：兩根支柱外距 ${S}cm + 頂部與中段 ${gussetW}×30cm 雙夾板 Gusset 連結加固｜高 ${Htotal}cm)</text>`;
    } else {
      // V1 / V2 / V9 3D 等角圖 — 隨高度、間距與樓板傾角 slope_deg 即時縮放與傾斜
      const Htotal = g.H_total || g.H_opening || 240;
      const Htall = g.H_tall || Htotal;
      const S = g.S_spacing || g.W_opening || 90;
      const Lp = g.L_plate || g.L_header || g.L_beam || 90;
      const D = g.D_lumber || 10;
      const slopeDeg = g.slope_deg || 0;
      const thetaRad = (slopeDeg * Math.PI) / 180;
      const scale = clamp(185 / Math.max(Lp, Htall), 0.58, 0.78);

      svg += drawIsoBox(-Lp / 2, 0, 0, Lp, D, D, ox, oy, scale);
      if (g.type === "v1_t_spot" || g.type === "v2_single_post") {
        svg += drawIsoBox(-D / 2, D + 5, 0, D, Htotal - 2 * D, D, ox, oy, scale);
        const pHL = isoPoint(-Lp / 2, Htotal - D / 2 - (Lp / 2) * Math.tan(thetaRad), D / 2, ox, oy, scale);
        const pHR = isoPoint(Lp / 2, Htotal - D / 2 + (Lp / 2) * Math.tan(thetaRad), D / 2, ox, oy, scale);
        svg += drawIsoBeamSegment(pHL, pHR, D * scale * 1.1, "#fbbf24", "#78350f");
      } else {
        const hL = Htotal - 2 * D;
        const hR = Htall - 2 * D;
        svg += drawIsoBox(-S / 2, D + 5, 0, D, hL, D, ox, oy, scale);
        svg += drawIsoBox(S / 2 - D, D + 5, 0, D, hR, D, ox, oy, scale);
        if (slopeDeg > 0) {
          const pHL = isoPoint(-Lp / 2, Htotal - D / 2 - 30 * Math.tan(thetaRad), D / 2, ox, oy, scale);
          const pHR = isoPoint(Lp / 2, Htall - D / 2 + 30 * Math.tan(thetaRad), D / 2, ox, oy, scale);
          svg += drawIsoBeamSegment(pHL, pHR, D * scale * 1.15, "#fbbf24", "#78350f");
        } else {
          svg += drawIsoBox(-Lp / 2, Htotal - D, 0, Lp, D, D, ox, oy, scale);
        }
      }
      svg += `<text x="410" y="96" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">3D 立體結構模型 (${shoreMeta.name_zh} — 高 ${Htotal}${Htall > Htotal ? `~${Htall}` : ""} cm｜樓板傾角 θ = ${slopeDeg}°)</text>`;
    }

    svg += drawTitleBlock(W, H, calcResult, shoreMeta, "3d");
    svg += `</svg>`;
    return svg;
  }

  // ===========================================================================
  // 2D 工程藍圖主渲染器 (15 種支撐全參數動態縮放 + 斜樓板角度即時連動 + 精確鐵釘排列)
  // ===========================================================================
  function renderBlueprintSVG(calcResult, shoreMeta, viewMode) {
    if (viewMode === "detail") {
      return renderFastenerDetailSVG(calcResult, shoreMeta);
    }
    if (viewMode === "3d") {
      return render3DIsometricSVG(calcResult, shoreMeta);
    }

    const W = 820;
    const H = 520;
    let svg = svgHeader(W, H, `${shoreMeta.name_zh} 2D 公制工程藍圖`);
    const g = calcResult.geometry;

    // =========================================================================
    // 1. V1 / V2: T型臨時點支撐 & 單柱垂直支撐 (支援高度、斷面與樓板傾角 slope_deg 即時連動)
    // =========================================================================
    if (g.type === "v1_t_spot" || g.type === "v2_single_post") {
      const botY = 435;
      const slopeDeg = g.slope_deg || 0;
      const headerCm = g.L_header || 90;
      const scale = Math.min(340 / Math.max(90, headerCm), 295 / Math.max(120, g.H_total));
      const heightPx = Math.round(g.H_total * scale);
      const topY = botY - heightPx;
      const centerX = 410;
      const plateW = Math.round(headerCm * scale);
      const postW = clamp(Math.round(g.D_lumber * scale), 12, 24);
      const plateH = clamp(Math.round(g.D_lumber * scale), 12, 22);
      const wedgeH = g.type === "v2_single_post" ? clamp(Math.round(5 * scale), 6, 13) : 6;

      // 地面混凝土底版
      svg += `<rect x="200" y="${botY}" width="420" height="20" fill="url(#concrete-hatch)" stroke="#64748b"/>`;

      // 底板 (V-01 為 30cm 夾板底墊；V-02 為 90cm 實木底板)
      const soleW = g.type === "v1_t_spot" ? 68 : plateW;
      svg += `<rect x="${centerX - soleW / 2}" y="${botY - plateH}" width="${soleW}" height="${plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 垂直支柱 (柱頂隨斜樓板傾角斜切貼合)
      const postTopCenterY = topY + plateH;
      const postBot = botY - plateH - wedgeH;
      const halfPostSlopeDy = Math.round((postW / 2) * Math.tan((slopeDeg * Math.PI) / 180));
      svg += `<polygon points="${centerX - postW / 2},${postTopCenterY + halfPostSlopeDy} ${centerX + postW / 2},${postTopCenterY - halfPostSlopeDy} ${centerX + postW / 2},${postBot} ${centerX - postW / 2},${postBot}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 上方混凝土樓板、頂板 (Header) 與頂部全夾板 (隨 slope_deg 同步旋轉傾斜！)
      svg += `<g transform="rotate(${-slopeDeg}, ${centerX}, ${topY + plateH / 2})">
        <rect x="200" y="${topY - 20}" width="420" height="20" fill="url(#concrete-hatch)" stroke="${slopeDeg > 0 ? "#fbbf24" : "#64748b"}" stroke-width="1.4"/>
        <rect x="${centerX - plateW / 2}" y="${topY}" width="${plateW}" height="${plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>
        ${slopeDeg > 0 ? drawCleatWithStaggeredNails(centerX + postW / 2 + 2, topY + plateH, 36, 10, 8, false, 1.4) : ""}
        ${drawFullGussetNode2D(centerX, topY, plateH, false)}
      </g>`;

      if (g.type === "v2_single_post") {
        // 實務對向楔型木 5cm (1:6 雙向對敲) + 底部半夾板 15×30cm (4+4=8釘)
        svg += drawOpposingWedges2D(centerX - 28, botY - plateH - wedgeH, 56, wedgeH);
        svg += drawHalfGussetNode2D(centerX, botY, plateH);
        svg += `<text x="${centerX + 36}" y="${botY - plateH - 4}" fill="#fbbf24" font-size="10.8" font-weight="700">← 5cm 對向楔型木 (1:6) + 15×30cm 半夾板 (4+4=8釘)</text>`;
      }

      svg += `<text x="${centerX + 36}" y="${topY + 34}" fill="#38bdf8" font-size="10.8" font-weight="700">← 30×30cm 全夾板 (5梅花+8雙排 = 13支 8d釘)${slopeDeg > 0 ? ` ｜ 樓板傾角 θ=${slopeDeg}°` : ""}</text>`;
      svg += drawDimLine(175, topY, 175, botY, `H_total = ${g.H_total} cm`, "#38bdf8");
      svg += drawDimLine(centerX - 85, postTopCenterY, centerX - 85, postBot, `L_post = ${g.L_post} cm`, "#fbbf24");
      svg += drawDimLine(centerX - plateW / 2, topY - 32, centerX + plateW / 2, topY - 32, `頂板 L = ${g.L_header} cm (θ = ${slopeDeg}°)`, "#38bdf8");
    }

    // =========================================================================
    // 2A. V3: 雙T型垂直支撐 (Double-T Shore)
    //     兩個支撐柱 + 頂部一塊 60×30cm 雙夾板 (Double Gusset: 5+5+14=24釘)
    //     + 中段一塊 60×30cm 連結夾板 (Mid-Brace Gusset: 8+8=16釘) 橫跨連結加固 (無K型斜撐！)
    // =========================================================================
    else if (g.type === "v3_double_post") {
      const botY = 435;
      const slopeDeg = g.slope_deg || 0;
      const thetaRad = (slopeDeg * Math.PI) / 180;
      const centerX = 370;

      // X 與 Y 採用完全相同的等比例尺度 (1:1 True-to-Scale)
      const overhangCm = g.overhang_cm || 15;
      const totalW_cm = (g.S_spacing || 60) + overhangCm * 2;
      const totalH_cm = g.H_tall || g.H_total;
      const scale = Math.min(340 / Math.max(90, totalW_cm), 295 / Math.max(120, totalH_cm));

      const outerSpanPx = Math.round((g.S_spacing || 60) * scale);
      const overhangPx = Math.round(overhangCm * scale);
      const plateW = outerSpanPx + overhangPx * 2;
      const postW = clamp(Math.round(g.D_lumber * scale), 12, 24);
      const plateH = clamp(Math.round(g.D_lumber * scale), 11, 20);
      const wedgeH = clamp(Math.round(5 * scale), 6, 12);

      const leftPostOuterX = centerX - outerSpanPx / 2;
      const rightPostOuterX = centerX + outerSpanPx / 2;
      const leftPostX = leftPostOuterX + postW / 2;
      const rightPostX = rightPostOuterX - postW / 2;
      const postCenterSpanPx = rightPostX - leftPostX;

      const slopeRisePx = Math.round(postCenterSpanPx * Math.tan(thetaRad));
      const shortHeightPx = Math.round(g.H_total * scale);
      const topYLeft = botY - shortHeightPx;
      const topYRight = topYLeft - slopeRisePx;

      const postTopLeft = topYLeft + plateH;
      const postTopRight = topYRight + plateH;
      const postBot = botY - plateH - wedgeH;

      // 1. 地面混凝土底版與水平底板 (Sole Plate)
      svg += `<rect x="${centerX - plateW / 2 - 40}" y="${botY}" width="${plateW + 80}" height="18" fill="url(#concrete-hatch)" stroke="#64748b"/>`;
      svg += `<rect x="${centerX - plateW / 2}" y="${botY - plateH}" width="${plateW}" height="${plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 2. 上方混凝土樓板 (隨 slope_deg 動態傾斜)
      const slabX1 = centerX - plateW / 2 - 35;
      const slabX2 = centerX + plateW / 2 + 35;
      const slabY1 = topYLeft + Math.round((leftPostX - slabX1) * Math.tan(thetaRad));
      const slabY2 = topYRight - Math.round((slabX2 - rightPostX) * Math.tan(thetaRad));
      svg += `<polygon points="${slabX1},${slabY1} ${slabX2},${slabY2} ${slabX2},${slabY2 - 18} ${slabX1},${slabY1 - 18}" fill="url(#concrete-hatch)" stroke="${slopeDeg > 0 ? "#fbbf24" : "#64748b"}" stroke-width="1.5"/>`;

      // 3. 左右兩根支撐柱 (Posts — 外距 60cm 並排，柱頂隨斜樓板傾角斜切貼合)
      const halfPostDy = Math.round((postW / 2) * Math.tan(thetaRad));
      svg += `<polygon points="${leftPostX - postW / 2},${postTopLeft + halfPostDy} ${leftPostX + postW / 2},${postTopLeft - halfPostDy} ${leftPostX + postW / 2},${postBot} ${leftPostX - postW / 2},${postBot}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.6"/>`;
      svg += `<polygon points="${rightPostX - postW / 2},${postTopRight + halfPostDy} ${rightPostX + postW / 2},${postTopRight - halfPostDy} ${rightPostX + postW / 2},${postBot} ${rightPostX - postW / 2},${postBot}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.6"/>`;

      // 4. 頂板 (Header — 隨 slope_deg 貼合斜樓板)
      const hLeftX = centerX - plateW / 2;
      const hRightX = centerX + plateW / 2;
      const hLeftY = topYLeft + Math.round((leftPostX - hLeftX) * Math.tan(thetaRad));
      const hRightY = topYRight - Math.round((hRightX - rightPostX) * Math.tan(thetaRad));
      svg += `<polygon points="${hLeftX},${hLeftY} ${hRightX},${hRightY} ${hRightX},${hRightY + plateH} ${hLeftX},${hLeftY + plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.6"/>`;

      // 5. 頂部一塊 60×30 cm 雙夾板 (Top Double Gusset — 橫跨兩支撐柱與頂板，5+5+14 = 24支 8d釘！)
      const topCenterY = (topYLeft + topYRight) / 2;
      const gussetH = 52;
      const gussetW_px = outerSpanPx + 4;
      const gx = centerX - gussetW_px / 2;
      const gy = topCenterY + 1;
      let topDoubleGussetNails = "";
      // 頂板 14 釘 (雙排交錯 7×2)
      for (let c = 0; c < 7; c++) {
        const nx1 = gx + 10 + c * ((gussetW_px - 20) / 6);
        const nx2 = nx1 + (c < 6 ? 2.5 : -2.5);
        topDoubleGussetNails += nailCircle(nx1, gy + 5, 1.5, true);
        topDoubleGussetNails += nailCircle(nx2, gy + 12, 1.5, true);
      }
      // 左柱 5 釘 (五點梅花) + 右柱 5 釘 (五點梅花)
      topDoubleGussetNails += draw5NailQuincunx(leftPostX, gy + 33, 5.5, 8.5, 1.6, true);
      topDoubleGussetNails += draw5NailQuincunx(rightPostX, gy + 33, 5.5, 8.5, 1.6, true);

      svg += `<g transform="rotate(${-slopeDeg}, ${centerX}, ${topCenterY + plateH / 2})">
        <rect x="${gx}" y="${gy}" width="${gussetW_px}" height="${gussetH}" rx="2" fill="url(#gusset-grad)" stroke="#fed7aa" stroke-width="1.8"/>
        <line x1="${gx}" y1="${gy + plateH}" x2="${gx + gussetW_px}" y2="${gy + plateH}" stroke="#7c2d12" stroke-width="1" stroke-dasharray="3,2"/>
        ${topDoubleGussetNails}
      </g>`;

      svg += `<text x="${rightPostOuterX + overhangPx + 14}" y="${topYRight + 22}" fill="#fb923c" font-size="11" font-weight="700">← 頂部 ${g.gusset_w_cm || 60}×30cm 雙夾板 (Double Gusset)</text>`;
      svg += `<text x="${rightPostOuterX + overhangPx + 26}" y="${topYRight + 37}" fill="#fde047" font-size="10.2" font-weight="600">橫跨鎖固兩柱與頂板：頂板14釘 + 左柱5釘 + 右柱5釘 = 24支 8d釘/面</text>`;

      // 6. 中段 60×30 cm 連結雙夾板 (Mid-Brace Plywood Gusset — H > 180 cm 時橫跨連結兩支柱，左柱8釘 + 右柱8釘 = 16釘)
      const midLayers = g.midbrace_layers || 0;
      for (let m = 1; m <= midLayers; m++) {
        const my = postTopLeft + ((postBot - postTopLeft) / (midLayers + 1)) * m - gussetH / 2;
        let midNails = "";
        for (let r = 0; r < 4; r++) {
          const ny = my + 9 + r * 11;
          midNails += nailCircle(leftPostX - 5, ny, 1.5, true) + nailCircle(leftPostX + 5, ny, 1.5, true);
          midNails += nailCircle(rightPostX - 5, ny, 1.5, true) + nailCircle(rightPostX + 5, ny, 1.5, true);
        }
        svg += `<rect x="${gx}" y="${my}" width="${gussetW_px}" height="${gussetH}" rx="2" fill="url(#gusset-grad)" stroke="#fed7aa" stroke-width="1.8"/>`;
        svg += `<line x1="${leftPostOuterX + postW}" y1="${my}" x2="${leftPostOuterX + postW}" y2="${my + gussetH}" stroke="#7c2d12" stroke-width="1" stroke-dasharray="3,2"/>`;
        svg += `<line x1="${rightPostOuterX - postW}" y1="${my}" x2="${rightPostOuterX - postW}" y2="${my + gussetH}" stroke="#7c2d12" stroke-width="1" stroke-dasharray="3,2"/>`;
        svg += midNails;
        if (m === 1) {
          svg += `<text x="${gx + gussetW_px + 14}" y="${my + 22}" fill="#38bdf8" font-size="11" font-weight="700">← 中段 ${g.gusset_w_cm || 60}×30cm 連結夾板 (Mid-Brace Gusset)</text>`;
          svg += `<text x="${gx + gussetW_px + 26}" y="${my + 37}" fill="#cbd5e1" font-size="10.2" font-weight="600">H &gt; 180cm (6ft) 必備：左柱8釘 + 右柱8釘 = 16支 8d釘/面</text>`;
        }
      }

      // 7. 底部 1:6 對向楔型木 × 2組 + 底部 15×30 cm 半夾板 × 2組 (4+4=8釘)
      [leftPostX, rightPostX].forEach(function (px) {
        svg += drawOpposingWedges2D(px - 17, postBot, 34, wedgeH);
        svg += drawHalfGussetNode2D(px, botY, plateH);
      });
      svg += `<text x="${rightPostOuterX + overhangPx + 14}" y="${botY - plateH - 4}" fill="#fbbf24" font-size="10.6" font-weight="700">← 底部 15×30cm 半夾板 (4+4=8釘) + 5cm 對向楔型木 (1:6)</text>`;

      // 8. 尺寸標註線
      svg += drawDimLine(centerX - plateW / 2, Math.min(topYLeft, topYRight) - 26, centerX + plateW / 2, Math.min(topYLeft, topYRight) - 26, `頂板 L = ${g.L_header} cm (θ = ${slopeDeg}°)`, "#38bdf8");
      svg += drawDimLine(leftPostOuterX, botY + 34, rightPostOuterX, botY + 34, `雙柱外距 S = ${g.S_spacing} cm (齊平雙夾板)`, "#38bdf8");
      svg += drawDimLine(centerX - plateW / 2, botY + 34, leftPostOuterX, botY + 34, `${overhangCm}cm`, "#fbbf24");
      svg += drawDimLine(rightPostOuterX, botY + 34, centerX + plateW / 2, botY + 34, `${overhangCm}cm`, "#fbbf24");
      svg += drawDimLine(125, topYLeft, 125, botY, `總高 H = ${g.H_total} cm`, "#38bdf8");
      svg += drawDimLine(leftPostOuterX - 48, postTopLeft, leftPostOuterX - 48, postBot, `${slopeDeg > 0 ? "短柱" : "柱長"} = ${g.L_post_short || g.L_post} cm`, "#fbbf24");
      if (slopeDeg > 0) {
        svg += drawDimLine(rightPostOuterX + 42, postTopRight, rightPostOuterX + 42, postBot, `長柱 = ${g.L_post_tall} cm`, "#fbbf24");
      }
    }

    // =========================================================================
    // 2B. V4: 多柱箱型支撐 (Laced Post Shore — 四面水平中板 + K 型 / X 型對角斜撐即時連動)
    // =========================================================================
    else if (g.type === "v4_laced_post") {
      const botY = 435;
      const slopeDeg = g.slope_deg || 0;
      const thetaRad = (slopeDeg * Math.PI) / 180;
      // X 與 Y 採用完全相同的等比例尺度，絕不讓 200 cm 看起來比 120 cm 短
      const totalW_cm = g.L_plate || g.S_spacing + 60;
      const totalH_cm = g.H_tall || g.H_total;
      const scale = Math.min(390 / Math.max(120, totalW_cm), 305 / Math.max(150, totalH_cm));

      const spanPx = Math.round(g.S_spacing * scale);
      const overhangPx = Math.round(30 * scale);
      const plateW = spanPx + overhangPx * 2;
      const slopeRisePx = Math.round(spanPx * Math.tan(thetaRad));

      const shortHeightPx = Math.round(g.H_total * scale);
      const topYLeft = botY - shortHeightPx;
      const topYRight = topYLeft - slopeRisePx;

      const centerX = 410;
      const postW = clamp(Math.round(g.D_lumber * scale), 10, 22);
      const plateH = clamp(Math.round(g.D_lumber * scale), 10, 18);
      const wedgeH = clamp(Math.round(5 * scale), 5, 11);

      const leftPostX = centerX - spanPx / 2;
      const rightPostX = centerX + spanPx / 2;
      const postTopLeft = topYLeft + plateH;
      const postTopRight = topYRight + plateH;
      const postBot = botY - plateH - wedgeH;

      const tiers = g.tier_count || 1;
      const segH = (postBot - postTopLeft) / tiers;
      const braceThick = g.brace_width_cm === 15 ? 14 : 10;
      const is5Nails = g.brace_end_nails === 5;
      const isXPattern = g.brace_pattern === "x_brace";

      // 地面混凝土底版
      svg += `<rect x="${centerX - plateW / 2 - 25}" y="${botY}" width="${plateW + 50}" height="18" fill="url(#concrete-hatch)" stroke="#64748b"/>`;

      // 上方混凝土樓板 (隨 slope_deg 動態傾斜)
      const slabX1 = centerX - plateW / 2 - 20;
      const slabX2 = centerX + plateW / 2 + 20;
      const slabY1 = topYLeft + Math.round((leftPostX - slabX1) * Math.tan(thetaRad));
      const slabY2 = topYRight - Math.round((slabX2 - rightPostX) * Math.tan(thetaRad));
      svg += `<polygon points="${slabX1},${slabY1} ${slabX2},${slabY2} ${slabX2},${slabY2 - 18} ${slabX1},${slabY1 - 18}" fill="url(#concrete-hatch)" stroke="${slopeDeg > 0 ? "#fbbf24" : "#64748b"}" stroke-width="1.5"/>`;

      // V4 箱型支撐繪製後方第二榀框架與後方對角斜撐景深
      if (g.type === "v4_laced_post") {
        const dx3d = 18;
        const dy3d = -12;
        let rearBraces = "";
        for (let t = 0; t < tiers; t++) {
          const y1 = postTopLeft + t * segH + dy3d;
          const y2 = y1 + segH;
          const isEven = isXPattern ? false : t % 2 === 0;
          const rx1 = (isEven ? leftPostX : rightPostX) + dx3d;
          const ry1 = y1 + 8;
          const rx2 = (isEven ? rightPostX : leftPostX) + dx3d;
          const ry2 = y2 - 8;
          rearBraces += `<line x1="${rx1}" y1="${ry1}" x2="${rx2}" y2="${ry2}" stroke="#fb923c" stroke-width="${braceThick - 1}" stroke-dasharray="${isXPattern ? "6,3" : "none"}" stroke-linecap="round"/>`;
          if (t > 0) {
            rearBraces += `<rect x="${leftPostX - 20 + dx3d}" y="${y1 - braceThick / 2}" width="${spanPx + 40}" height="${braceThick}" fill="#b45309" stroke="#fde047"/>`;
          }
        }
        const hL_X = centerX - plateW / 2 + dx3d;
        const hR_X = centerX + plateW / 2 + dx3d;
        const hL_Y = topYLeft + Math.round(overhangPx * Math.tan(thetaRad)) + dy3d;
        const hR_Y = topYRight - Math.round(overhangPx * Math.tan(thetaRad)) + dy3d;
        svg += `<g opacity="${isXPattern ? "0.62" : "0.38"}">
          <polygon points="${hL_X},${hL_Y} ${hR_X},${hR_Y} ${hR_X},${hR_Y + plateH} ${hL_X},${hL_Y + plateH}" fill="#b45309" stroke="#fde047"/>
          <rect x="${leftPostX - postW / 2 + dx3d}" y="${postTopLeft + dy3d}" width="${postW}" height="${postBot - postTopLeft}" fill="#b45309" stroke="#fde047"/>
          <rect x="${rightPostX - postW / 2 + dx3d}" y="${postTopRight + dy3d}" width="${postW}" height="${postBot - postTopRight}" fill="#b45309" stroke="#fde047"/>
          ${rearBraces}
        </g>`;
      }

      // 水平底板 (Sole Plate)
      svg += `<rect x="${centerX - plateW / 2}" y="${botY - plateH}" width="${plateW}" height="${plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 左右雙柱 (長短柱隨 slope_deg 自動差額伸長至斜頂板下緣)
      const halfPostDy = Math.round((postW / 2) * Math.tan(thetaRad));
      svg += `<polygon points="${leftPostX - postW / 2},${postTopLeft + halfPostDy} ${leftPostX + postW / 2},${postTopLeft - halfPostDy} ${leftPostX + postW / 2},${postBot} ${leftPostX - postW / 2},${postBot}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      svg += `<polygon points="${rightPostX - postW / 2},${postTopRight + halfPostDy} ${rightPostX + postW / 2},${postTopRight - halfPostDy} ${rightPostX + postW / 2},${postBot} ${rightPostX - postW / 2},${postBot}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 頂板 (Header — 隨 slope_deg 貼合斜樓板)
      const hLeftX = centerX - plateW / 2;
      const hRightX = centerX + plateW / 2;
      const hLeftY = topYLeft + Math.round(overhangPx * Math.tan(thetaRad));
      const hRightY = topYRight - Math.round(overhangPx * Math.tan(thetaRad));
      svg += `<polygon points="${hLeftX},${hLeftY} ${hRightX},${hRightY} ${hRightX},${hRightY + plateH} ${hLeftX},${hLeftY + plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 分層水平中板與對角斜撐 (預設 K-Brace：上下分段反向交會於立柱與水平中板節點形成清晰 K 字型！)
      for (let t = 0; t < tiers; t++) {
        const y1 = postTopLeft + t * segH;
        const y2 = y1 + segH;
        const isEven = isXPattern ? true : t % 2 === 0;
        const diagX1 = isEven ? leftPostX : rightPostX;
        const diagY1 = t === 0 && !isEven ? postTopRight + 8 : y1 + 8;
        const diagX2 = isEven ? rightPostX : leftPostX;
        const diagY2 = y2 - 8;

        svg += `<line x1="${diagX1}" y1="${diagY1}" x2="${diagX2}" y2="${diagY2}" stroke="#fef08a" stroke-width="${braceThick + 2.4}" stroke-linecap="round"/>`;
        svg += `<line x1="${diagX1}" y1="${diagY1}" x2="${diagX2}" y2="${diagY2}" stroke="url(#wood-brace)" stroke-width="${braceThick}" stroke-linecap="round"/>`;
        svg += is5Nails
          ? draw5NailQuincunx(diagX1, diagY1 + 2, 4, 3, 1.4, true) + draw5NailQuincunx(diagX2, diagY2 - 2, 4, 3, 1.4, true)
          : draw3NailTriangle(diagX1, diagY1 + 2, 3.5, 3, 1.4) + draw3NailTriangle(diagX2, diagY2 - 2, 3.5, 3, 1.4);

        if (t === 0) {
          const midDiagX = (diagX1 + diagX2) / 2;
          const midDiagY = (diagY1 + diagY2) / 2;
          const kLabel =
            tiers >= 2
              ? isXPattern
                ? `前後立面反向 X 型斜撐 (X-Brace, L=${g.L_diagonal}cm)`
                : `K型對角斜撐上段 (K-Brace, L=${g.L_diagonal}cm ≤ 225cm)`
              : `對角斜撐 (L=${g.L_diagonal}cm, 端點${g.brace_end_nails}釘)`;
          svg += `<text x="${midDiagX}" y="${midDiagY - 12}" fill="#fde047" font-size="10.4" font-weight="700" text-anchor="middle">${kLabel}</text>`;
        } else if (t === 1 && !isXPattern) {
          const midDiagX = (diagX1 + diagX2) / 2;
          const midDiagY = (diagY1 + diagY2) / 2;
          svg += `<text x="${midDiagX}" y="${midDiagY + 18}" fill="#fde047" font-size="10.4" font-weight="700" text-anchor="middle">K型對角斜撐下段 (與上段交會成 K 字型)</text>`;
        }

        if (t > 0) {
          // 水平中板 (Midpoint Horizontal Lacing)
          svg += `<rect x="${leftPostX - 20}" y="${y1 - braceThick / 2}" width="${spanPx + 40}" height="${braceThick}" fill="url(#wood-brace)" stroke="#fef08a" stroke-width="1.4"/>`;
          svg += is5Nails
            ? draw5NailQuincunx(leftPostX, y1, 4.5, 3, 1.5, true) + draw5NailQuincunx(rightPostX, y1, 4.5, 3, 1.5, true)
            : draw3NailTriangle(leftPostX, y1, 3.5, 3, 1.5) + draw3NailTriangle(rightPostX, y1, 3.5, 3, 1.5);
          if (!isXPattern) {
            const kNodeX = t % 2 === 1 ? rightPostX : leftPostX;
            svg += `<circle cx="${kNodeX}" cy="${y1}" r="16" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4,2"/>`;
            svg += `<text x="${rightPostX + 26}" y="${y1 + 4}" fill="#38bdf8" font-size="10.8" font-weight="700">← K型支撐頂點 (上下斜撐交會於水平中板，端點 ${g.brace_end_nails} 釘)</text>`;
          } else {
            svg += `<text x="${rightPostX + 26}" y="${y1 + 4}" fill="#38bdf8" font-size="10.8" font-weight="700">← 水平中板 + 前後立面反向 X 型交叉斜撐 (端點 ${g.brace_end_nails} 釘)</text>`;
          }
        }
      }

      // 對向楔型木 5cm (1:6) + 頂部全夾板 (隨頂板斜角旋轉，5+8=13釘) + 底部半夾板 (4+4=8釘)
      [
        { x: leftPostX, ty: topYLeft },
        { x: rightPostX, ty: topYRight }
      ].forEach(function (node) {
        svg += drawOpposingWedges2D(node.x - 18, postBot, 36, wedgeH);
        svg += `<g transform="rotate(${-slopeDeg}, ${node.x}, ${node.ty + plateH / 2})">${drawFullGussetNode2D(node.x, node.ty, plateH, false)}</g>`;
        svg += drawHalfGussetNode2D(node.x, botY, plateH);
      });

      svg += drawDimLine(centerX - plateW / 2, Math.min(topYLeft, topYRight) - 26, centerX + plateW / 2, Math.min(topYLeft, topYRight) - 26, `頂板 L = ${g.L_header || g.L_plate} cm (θ = ${slopeDeg}°)`, "#38bdf8");
      svg += drawDimLine(leftPostX, botY + 34, rightPostX, botY + 34, `柱距 S = ${g.S_spacing} cm`, "#38bdf8");
      svg += drawDimLine(centerX - plateW / 2, botY + 34, leftPostX, botY + 34, `30cm`, "#fbbf24");
      svg += drawDimLine(rightPostX, botY + 34, centerX + plateW / 2, botY + 34, `30cm`, "#fbbf24");
      svg += drawDimLine(130, topYLeft, 130, botY, `低側高 = ${g.H_total} cm`, "#38bdf8");
      svg += drawDimLine(leftPostX - 58, postTopLeft, leftPostX - 58, postBot, `短柱 = ${g.L_post_short || g.L_post} cm`, "#fbbf24");
      if (slopeDeg > 0) {
        svg += drawDimLine(rightPostX + 64, postTopRight, rightPostX + 64, postBot, `長柱 = ${g.L_post_tall} cm`, "#fbbf24");
      }
    }

    // =========================================================================
    // 3. V5: 井字型枕木堆疊支撐 (Box Cribbing)
    //    核心規範：
    //    (1) 標準楔形木具備固定規格：長 30 cm × 寬 10 cm × 尾端厚 5 cm (固定為 4×4 枕木 10cm 厚度的一半 = 1/2 D，斜率 1:6)。
    //    (2) 井字堆疊同一層嚴禁超過兩個堆疊物 (高側單層最多 = 1 根 10cm 枕木 + 1 塊 5cm 標準楔木 → 單層最多 +5cm ≈ +3.2°)。
    //    (3) 面對斜樓板 (≤15°) 時，下方層保持 0° 水平，上方 K = ceil(ΔH / 5cm) 層每層高側各放入 1 塊「完全相同大小之 30×10×5cm 標準楔形木」
    //        (最後 1 塊依剩餘高差控制推入深度，尾端 5cm 厚頭外露)，逐層累加斜率剛好抵到斜樓板！
    // =========================================================================
    else if (g.type === "v5_box_cribbing") {
      const botY = 432;
      const centerX = 395;
      const layers = Math.min(14, g.num_layers);
      // X 與 Y 採用完全相同的等比例尺度
      const scale = Math.min(390 / Math.max(90, g.L_crib), 250 / Math.max(40, g.H_high || g.H_total));
      const cribW = Math.round(g.L_crib * scale);
      const overhangPx = Math.round(g.overhang_cm * scale);
      const stackHPx = Math.round(g.H_total * scale);
      const layerH = stackHPx / layers;
      const pxPerCmY = scale;
      const pxPerCmX = scale;
      const topLowY = botY - stackHPx;

      // 標準楔形木 (30 cm 長 × 5 cm 尾端厚) 等比例映射
      const stdWedgeHPx = 5.0 * scale;
      const stdWedgeLenPx = Math.round(30 * scale);

      // 地面混凝土底版
      svg += `<rect x="145" y="${botY}" width="510" height="20" fill="url(#concrete-hatch)" stroke="#64748b"/>`;

      const crossBlockW = clamp(Math.round(g.D_lumber * scale), 14, 30);
      const positions =
        g.members_per_layer === 3
          ? [centerX - cribW / 2 + overhangPx, centerX - crossBlockW / 2, centerX + cribW / 2 - overhangPx - crossBlockW]
          : [centerX - cribW / 2 + overhangPx, centerX + cribW / 2 - overhangPx - crossBlockW];

      const leftContactX = positions[0];
      const rightContactX = positions[positions.length - 1] + crossBlockW;
      const contactSpanPx = rightContactX - leftContactX;
      const beamLeftX = centerX - cribW / 2;
      const beamRightX = centerX + cribW / 2;
      const sched = g.layer_wedge_schedule || [];

      // 左上角繪製「1:1 同比例標準楔形木固定規格圖例 (30×10×5 cm，斜率 1:6)」，證明圖上所有楔木尺寸 100% 相同！
      const refX = 36;
      const refY = 128;
      svg += `<rect x="24" y="102" width="175" height="64" rx="5" fill="rgba(15,23,42,0.88)" stroke="#f59e0b" stroke-width="1.2"/>`;
      svg += `<text x="32" y="116" fill="#fbbf24" font-size="9.8" font-weight="700">標準楔形木固定規格 (1:6)</text>`;
      svg += `<polygon points="${refX},${refY + stdWedgeHPx} ${refX + stdWedgeLenPx},${refY + stdWedgeHPx} ${refX + stdWedgeLenPx},${refY}" fill="url(#wedge-grad)" stroke="#fef08a" stroke-width="1.4"/>`;
      svg += `<text x="${refX + stdWedgeLenPx + 6}" y="${refY + stdWedgeHPx}" fill="#fde047" font-size="9.5" font-weight="700">厚 5cm (=1/2枕木)</text>`;
      svg += `<text x="${refX}" y="${refY + stdWedgeHPx + 13}" fill="#cbd5e1" font-size="9.2">固定長 30cm × 寬 ${g.D_lumber}cm (單層最多1塊)</text>`;

      // 輔助函式：計算第 k 層頂面 (k = 0 為地面 0°，k = i+1 為第 i 層頂面) 在任意 X 座標之真實 Y 高程
      function getLayerTopY(layerIdx, x) {
        if (layerIdx < 0) return botY;
        const info = sched[layerIdx] || { cumulative_rise_cm: 0 };
        const baseLeftY = botY - (layerIdx + 1) * layerH;
        const risePxAtRight = info.cumulative_rise_cm * pxPerCmY;
        const slopeVal = risePxAtRight / Math.max(1, contactSpanPx);
        return baseLeftY - (x - leftContactX) * slopeVal;
      }

      for (let i = 0; i < layers; i++) {
        const isLongitudinal = (layers - 1 - i) % 2 === 0;
        const currInfo = sched[i] || {
          has_wedge: false,
          wedge_engage_h_cm: 0,
          wedge_insert_len_cm: 0,
          cumulative_rise_cm: 0,
          layer_angle_deg: 0
        };
        const currTopLeftY = getLayerTopY(i, leftContactX);
        const currTopRightY = getLayerTopY(i, rightContactX);
        const layerSlope = (currTopLeftY - currTopRightY) / Math.max(1, contactSpanPx);

        // 1. 若該層為加楔調斜層 (currInfo.has_wedge === true)：
        //    於高側交點繪製 1 塊「固定尺寸 stdWedgeLenPx × stdWedgeHPx (30×10×5 cm) 之標準直角三角形楔形木」！
        //    - 當全推入 (wedge_engage_h_cm = 5cm) 時：5cm 厚端正對齊高側交點外緣 rightContactX，墊高整整 +5cm。
        //    - 當部分推入 (wedge_engage_h_cm < 5cm) 時：同一塊 30×5cm 標準楔木向外突出 protrudePx，交點處有效厚度即為 wedge_engage_h_cm，完全不縮放楔木！
        if (currInfo.has_wedge) {
          const prevSlope =
            i === 0
              ? 0
              : (getLayerTopY(i - 1, leftContactX) - getLayerTopY(i - 1, rightContactX)) / Math.max(1, contactSpanPx);
          const prevAngleDeg = (Math.atan(prevSlope) * 180) / Math.PI;
          const engageRatio = clamp(currInfo.wedge_engage_h_cm / 5.0, 0.15, 1.0);
          const protrudePx = (1 - engageRatio) * stdWedgeLenPx;
          // 楔木厚端 X 位於 rightContactX + protrudePx，尖端 X 位於厚端往左 stdWedgeLenPx
          const wedgeThickX = rightContactX + protrudePx;
          const wedgeTipX = wedgeThickX - stdWedgeLenPx;
          const wedgeBaseYAtContact = getLayerTopY(i - 1, rightContactX);

          svg += `<g transform="rotate(${-prevAngleDeg}, ${rightContactX}, ${wedgeBaseYAtContact})">
            <polygon points="${wedgeTipX},${wedgeBaseYAtContact} ${wedgeThickX},${wedgeBaseYAtContact} ${wedgeThickX},${wedgeBaseYAtContact - stdWedgeHPx}" fill="url(#wedge-grad)" stroke="#fef08a" stroke-width="1.35"/>
          </g>`;

          // 若為 3×3 (中間也有交點)，中間交點推入一半深度 (2.5cm)
          if (positions.length === 3) {
            const midContactX = positions[1] + crossBlockW;
            const midProtrudePx = (1 - engageRatio * 0.5) * stdWedgeLenPx;
            const midThickX = midContactX + midProtrudePx;
            const midTipX = midThickX - stdWedgeLenPx;
            const midBaseY = getLayerTopY(i - 1, midContactX);
            svg += `<g transform="rotate(${-prevAngleDeg}, ${midContactX}, ${midBaseY})">
              <polygon points="${midTipX},${midBaseY} ${midThickX},${midBaseY} ${midThickX},${midBaseY - stdWedgeHPx}" fill="url(#wedge-grad)" stroke="#fef08a" stroke-width="1.1"/>
            </g>`;
          }
        }

        // 2. 繪製第 i 層枕木本體 (下方未加楔層維持 0° 水平；上方加楔層每加 1 塊標準 5cm 楔木即增加 +3.2° 斜率)
        if (isLongitudinal) {
          const yTopL = currTopLeftY + (leftContactX - beamLeftX) * layerSlope;
          const yTopR = currTopRightY - (beamRightX - rightContactX) * layerSlope;
          const yBotL = yTopL + layerH - 0.6;
          const yBotR = yTopR + layerH - 0.6;
          svg += `<polygon points="${beamLeftX},${yBotL} ${beamRightX},${yBotR} ${beamRightX},${yTopR} ${beamLeftX},${yTopL}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.25"/>`;
        } else {
          positions.forEach(function (px) {
            const yTopL = currTopLeftY - (px - leftContactX) * layerSlope;
            const yTopR = currTopLeftY - (px + crossBlockW - leftContactX) * layerSlope;
            const yBotL = yTopL + layerH - 0.6;
            const yBotR = yTopR + layerH - 0.6;
            svg += `<polygon points="${px},${yBotL} ${px + crossBlockW},${yBotR} ${px + crossBlockW},${yTopR} ${px},${yTopL}" fill="#f59e0b" stroke="#fef08a" stroke-width="1.4"/>`;
            svg += `<line x1="${px}" y1="${yTopL}" x2="${px + crossBlockW}" y2="${yBotR}" stroke="#78350f" stroke-width="1"/>`;
            svg += `<line x1="${px + crossBlockW}" y1="${yTopR}" x2="${px}" y2="${yBotL}" stroke="#78350f" stroke-width="1"/>`;
          });
        }

        // 3. 右側清楚標示每一塊標準楔形木的推入深度與墊高量 (僅縱向枕木層加楔，每一橫向枕木夾層嚴格 = 1枕木 + 1楔木 ≤ 2堆疊物)
        if (currInfo.has_wedge) {
          const labelY = currTopRightY + layerH * 0.85;
          const isPartial = currInfo.wedge_engage_h_cm < 4.95;
          const wedgeNote = isPartial
            ? `標準楔推入 ${currInfo.wedge_insert_len_cm}/30cm (+${currInfo.wedge_engage_h_cm}cm → 達 ${currInfo.layer_angle_deg}° 貼合)`
            : `標準楔全推入 30cm (+5.0cm → 累積 ${currInfo.layer_angle_deg}°)`;
          const tierTag = i > 0 ? `第${i}/${i + 1}層夾層 (1枕木+1楔木)` : `第1層底 (1枕木+1楔木)`;
          svg += `<text x="${beamRightX + 18}" y="${labelY}" fill="${i === layers - 1 ? "#34d399" : "#fde047"}" font-size="9.6" font-weight="700">← ${tierTag}：${wedgeNote}</text>`;
        } else if (g.slope_deg > 0 && i === 0) {
          svg += `<text x="${beamRightX + 18}" y="${currTopRightY + layerH * 0.65}" fill="#94a3b8" font-size="9.5" font-weight="600">← 下方維持 0° 水平；橫向枕木 [☒] 均平貼不加楔 (嚴守單層 ≤ 2 堆疊物)</text>`;
        }
      }

      // 4. 若為水平樓板 (slope_deg === 0)，於頂層各交點繪製 1 組 2 片標準 30×10×5cm 對向楔型木迫緊
      const flatWedgeH = g.slope_deg === 0 ? stdWedgeHPx : 0;
      if (g.slope_deg === 0) {
        positions.forEach(function (px) {
          svg += drawOpposingWedges2D(px - 4, topLowY - flatWedgeH, crossBlockW + 8, flatWedgeH);
        });
        svg += `<text x="${beamRightX + 14}" y="${topLowY - 2}" fill="#fbbf24" font-size="10.6" font-weight="700">← 頂層交點 1:6 標準對向楔木迫緊 (30×${g.D_lumber}×5cm，單層 ≤ 2 個堆疊物)</text>`;
      } else {
        svg += `<line x1="${leftContactX}" y1="${topLowY}" x2="${rightContactX + 18}" y2="${topLowY}" stroke="#38bdf8" stroke-width="1.1" stroke-dasharray="4,4"/>`;
      }

      // 5. 最上方受損混凝土樓板
      const finalRisePx = (sched.length > 0 ? sched[sched.length - 1].cumulative_rise_cm : 0) * pxPerCmY;
      const slabLeftX = beamLeftX - 28;
      const slabRightX = beamRightX + 28;
      const slabSlope = finalRisePx / Math.max(1, contactSpanPx);
      const slabBotLeftY = (topLowY - flatWedgeH) + (leftContactX - slabLeftX) * slabSlope;
      const slabBotRightY = (topLowY - flatWedgeH - finalRisePx) - (slabRightX - rightContactX) * slabSlope;
      const slabThick = 22;
      svg += `<polygon points="${slabLeftX},${slabBotLeftY} ${slabRightX},${slabBotRightY} ${slabRightX},${slabBotRightY - slabThick} ${slabLeftX},${slabBotLeftY - slabThick}" fill="url(#concrete-hatch)" stroke="#fbbf24" stroke-width="1.8"/>`;

      svg += drawDimLine(120, topLowY - flatWedgeH, 120, botY, `低側高 H = ${g.H_total} cm (${g.num_layers}層)`, "#38bdf8");
      svg += drawDimLine(beamLeftX, botY + 35, beamRightX, botY + 35, `枕木長 L = ${g.L_crib} cm (${g.members_per_layer}×${g.members_per_layer} = ${g.contact_points} 交點)`, "#38bdf8");
      svg += drawDimLine(beamLeftX, topLowY + 18, leftContactX, topLowY + 18, `懸突 ≥10cm`, "#fbbf24");
      svg += `<text x="410" y="94" fill="${g.slope_deg > 15 ? "#f87171" : "#34d399"}" font-size="11.4" font-weight="700" text-anchor="middle">耐壓 L = ${calcResult.slenderness.allowable_load_kg.toLocaleString()} kg ｜ 樓板 θ = ${g.slope_deg}° (${g.slope_deg > 0 ? `僅第 ${(g.wedged_layer_numbers || []).join("、")} 層縱向枕木下各夾 1 塊標準楔木，每夾層 = 1枕木+1楔木 ≤ 2堆疊物` : "水平堆疊 + 頂層對向楔木"})</text>`;
    }

    // =========================================================================
    // 4. V6 / V7 / V8: 斜樓板支撐 (Type 1 低角度 / Type 2 傾斜柱 / Type 3 垂直柱)
    //    採用真實等比例幾何縮放 (Uniform Scale pxPerCm)，確保 5°~45° 斜角與搜12/NFPA教材圖形 100% 吻合！
    // =========================================================================
    else if (
      g.type === "v6_sloped_type1" ||
      g.type === "v7_sloped_type2" ||
      g.type === "v8_sloped_type3"
    ) {
      const botY = 432;
      const thetaDeg = g.slope_deg;
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const isType1 = g.type === "v6_sloped_type1";
      const isType2 = g.type === "v7_sloped_type2";
      const isType3 = g.type === "v8_sloped_type3";
      const isPerp = isType1 || isType2;

      // 以真實 cm 座標計算未縮放幾何，再等比例映射至畫布 (絕不單獨裁切 Y 軸導致角度失真！)
      const S_cm = g.S_spacing;
      const Lshort_cm = g.L_post_short;
      const Ltall_cm = g.L_post_tall;

      let cm_sTopX, cm_sTopY, cm_sBotX, cm_sBotY;
      let cm_tTopX, cm_tTopY, cm_tBotX, cm_tBotY;

      if (isPerp) {
        // Type 1 (正交土壤) & Type 2 (正交底板)：支柱與斜樓板頂板呈 90° 正交！
        cm_sTopX = 0;
        cm_sTopY = Lshort_cm * Math.cos(thetaRad);
        cm_sBotX = Lshort_cm * Math.sin(thetaRad);
        cm_sBotY = 0;

        cm_tTopX = S_cm * Math.cos(thetaRad);
        cm_tTopY = cm_sTopY + S_cm * Math.sin(thetaRad);
        cm_tBotX = cm_tTopX + Ltall_cm * Math.sin(thetaRad);
        cm_tBotY = 0;
      } else {
        // Type 3 (垂直柱式)：支柱與水平底板呈 90° 鉛垂！
        cm_sBotX = 0;
        cm_sBotY = 0;
        cm_sTopX = 0;
        cm_sTopY = Lshort_cm;

        cm_tBotX = S_cm;
        cm_tBotY = 0;
        cm_tTopX = S_cm;
        cm_tTopY = Ltall_cm;
      }

      const soleExtLeftCm = 30;
      const soleExtRightCm = isType2 ? 75 : 30;
      const headExtLeftCm = 30;
      const headExtRightCm = isType3 ? 75 : 30;

      const minCmX = Math.min(cm_sBotX - soleExtLeftCm, cm_sTopX - headExtLeftCm * Math.cos(thetaRad));
      const maxCmX = Math.max(cm_tBotX + soleExtRightCm, cm_tTopX + headExtRightCm * Math.cos(thetaRad));
      const maxCmY = cm_tTopY + headExtRightCm * Math.sin(thetaRad) + 25;

      const totalWidthCm = Math.max(160, maxCmX - minCmX);
      const totalHeightCm = Math.max(160, maxCmY);
      const scale = Math.min(440 / totalWidthCm, 275 / totalHeightCm);

      const originX = 400 - ((minCmX + maxCmX) / 2) * scale;
      const plateH = g.D_lumber === 15 ? 18 : 14;
      const postW = g.D_lumber === 15 ? 20 : 15;
      const wedgeH = isType3 ? 9 : 0;
      const soleTopY = isType1 ? botY : botY - plateH;

      function toScreen(cmX, cmY) {
        return {
          x: Math.round((originX + cmX * scale) * 10) / 10,
          y: Math.round((soleTopY - wedgeH - cmY * scale) * 10) / 10
        };
      }

      const pSBot = toScreen(cm_sBotX, cm_sBotY);
      const pSTop = toScreen(cm_sTopX, cm_sTopY);
      const pTBot = toScreen(cm_tBotX, cm_tBotY);
      const pTTop = toScreen(cm_tTopX, cm_tTopY);

      const soleLeftX = originX + (cm_sBotX - soleExtLeftCm) * scale;
      const soleRightX = originX + (cm_tBotX + soleExtRightCm) * scale;

      // 1. 地面地坪與水平底板 (Type 1 無連續底板，改繪土壤承壓槽)
      if (isType1) {
        svg += `<rect x="${soleLeftX - 24}" y="${botY}" width="${soleRightX - soleLeftX + 48}" height="22" fill="rgba(120,53,15,0.28)" stroke="#92400e" stroke-dasharray="6,4"/>`;
        svg += `<rect x="${pSBot.x - 18}" y="${botY - 4}" width="36" height="12" rx="2" fill="#475569" stroke="#cbd5e1" stroke-width="1.2"/>`;
        svg += `<rect x="${pTBot.x - 18}" y="${botY - 4}" width="36" height="12" rx="2" fill="#475569" stroke="#cbd5e1" stroke-width="1.2"/>`;
        svg += `<text x="${pTBot.x + 26}" y="${botY + 14}" fill="#fbbf24" font-size="10" font-weight="700">← 泥土開挖垂直承壓槽 (無連續底板)</text>`;
      } else {
        svg += `<rect x="${soleLeftX - 24}" y="${botY}" width="${soleRightX - soleLeftX + 48}" height="20" fill="url(#concrete-hatch)" stroke="#64748b"/>`;
        svg += `<rect x="${soleLeftX}" y="${soleTopY}" width="${soleRightX - soleLeftX}" height="${plateH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      }

      // 2. 短柱與長柱本體
      svg += `<line x1="${pSTop.x}" y1="${pSTop.y}" x2="${pSBot.x}" y2="${pSBot.y}" stroke="#fde047" stroke-width="${postW + 2}" stroke-linecap="butt"/>`;
      svg += `<line x1="${pSTop.x}" y1="${pSTop.y}" x2="${pSBot.x}" y2="${pSBot.y}" stroke="url(#wood-main)" stroke-width="${postW}" stroke-linecap="butt"/>`;

      svg += `<line x1="${pTTop.x}" y1="${pTTop.y}" x2="${pTBot.x}" y2="${pTBot.y}" stroke="#fde047" stroke-width="${postW + 2}" stroke-linecap="butt"/>`;
      svg += `<line x1="${pTTop.x}" y1="${pTTop.y}" x2="${pTBot.x}" y2="${pTBot.y}" stroke="url(#wood-main)" stroke-width="${postW}" stroke-linecap="butt"/>`;

      // 3. 斜向頂板 (Sloped Header) 與上方受損斜樓板 (Sloped Concrete Slab)
      const ux = Math.cos(thetaRad);
      const uy = -Math.sin(thetaRad); // SVG Y 軸向上為負
      const nx = -Math.sin(thetaRad); // 垂直於斜板向上之法向量
      const ny = -Math.cos(thetaRad);

      const extLPx = headExtLeftCm * scale;
      const extRPx = headExtRightCm * scale;

      const hBotL = { x: pSTop.x - ux * extLPx, y: pSTop.y - uy * extLPx };
      const hBotR = { x: pTTop.x + ux * extRPx, y: pTTop.y + uy * extRPx };
      const hTopL = { x: hBotL.x + nx * plateH, y: hBotL.y + ny * plateH };
      const hTopR = { x: hBotR.x + nx * plateH, y: hBotR.y + ny * plateH };

      // 斜樓板混凝土剖面
      const slabThick = 18;
      const sTopL = { x: hTopL.x + nx * slabThick, y: hTopL.y + ny * slabThick };
      const sTopR = { x: hTopR.x + nx * slabThick, y: hTopR.y + ny * slabThick };
      svg += `<polygon points="${hTopL.x},${hTopL.y} ${hTopR.x},${hTopR.y} ${sTopR.x},${sTopR.y} ${sTopL.x},${sTopL.y}" fill="url(#concrete-hatch)" stroke="#fbbf24" stroke-width="1.4"/>`;

      // 斜向頂板木樑
      svg += `<polygon points="${hBotL.x},${hBotL.y} ${hBotR.x},${hBotR.y} ${hTopR.x},${hTopR.y} ${hTopL.x},${hTopL.y}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      // 4. 水平連板 (Horizontal Mid-Brace) 與 對角斜撐 (Diagonal Brace) — 對齊搜12與FEMA教材圖示
      const is5Nails = g.brace_end_nails === 5;
      const horizY = pSBot.y - (pSBot.y - pSTop.y) * 0.35;
      const horizX1 = pSBot.x + (pSTop.x - pSBot.x) * 0.35;
      const tRatio = (pTBot.y - horizY) / Math.max(1, pTBot.y - pTTop.y);
      const horizX2 = pTBot.x + (pTTop.x - pTBot.x) * tRatio;

      // 水平防挫屈連板
      svg += `<line x1="${horizX1 - 12}" y1="${horizY}" x2="${horizX2 + 12}" y2="${horizY}" stroke="#fef08a" stroke-width="11" stroke-linecap="round"/>`;
      svg += `<line x1="${horizX1 - 12}" y1="${horizY}" x2="${horizX2 + 12}" y2="${horizY}" stroke="url(#wood-brace)" stroke-width="8.5" stroke-linecap="round"/>`;
      svg += is5Nails
        ? draw5NailQuincunx(horizX1, horizY, 3.5, 2.5, 1.3, true) + draw5NailQuincunx(horizX2, horizY, 3.5, 2.5, 1.3, true)
        : draw3NailTriangle(horizX1, horizY, 3, 2.5, 1.3) + draw3NailTriangle(horizX2, horizY, 3, 2.5, 1.3);

      // 對角斜撐 (短柱頂端至長柱底端)
      const diagX1 = pSTop.x + (pSBot.x - pSTop.x) * 0.14;
      const diagY1 = pSTop.y + (pSBot.y - pSTop.y) * 0.14;
      const diagX2 = pTBot.x + (pTTop.x - pTBot.x) * 0.12;
      const diagY2 = pTBot.y + (pTTop.y - pTBot.y) * 0.12;
      svg += `<line x1="${diagX1}" y1="${diagY1}" x2="${diagX2}" y2="${diagY2}" stroke="#fef08a" stroke-width="11.5" stroke-linecap="round"/>`;
      svg += `<line x1="${diagX1}" y1="${diagY1}" x2="${diagX2}" y2="${diagY2}" stroke="url(#wood-brace)" stroke-width="9" stroke-linecap="round"/>`;
      svg += is5Nails
        ? draw5NailQuincunx(diagX1, diagY1, 3.5, 2.5, 1.3, true) + draw5NailQuincunx(diagX2, diagY2, 3.5, 2.5, 1.3, true)
        : draw3NailTriangle(diagX1, diagY1, 3, 2.5, 1.3) + draw3NailTriangle(diagX2, diagY2, 3, 2.5, 1.3);

      // 5. 60cm 止滑阻擋塊 (14支 16d 梅花釘)、對向楔型木與旋轉對齊之 30×30cm 全夾板 (8+5=13釘)
      if (isType1) {
        svg += `<text x="${pTBot.x + 24}" y="${botY - 8}" fill="#94a3b8" font-size="10" font-weight="700">Type 1 無楔木・直接嵌入土壤槽</text>`;
      } else if (isType2) {
        // Type 2 (傾斜柱)：柱底無楔木，於底板上表面長短柱右側(下坡側)釘設 60cm 止滑阻擋塊 (14釘)
        svg += drawCleatWithStaggeredNails(pSBot.x + postW / 2 + 2, soleTopY - 10, 40, 10, 14, false, 1.3);
        svg += drawCleatWithStaggeredNails(pTBot.x + postW / 2 + 2, soleTopY - 10, 40, 10, 14, false, 1.3);
        svg += `<text x="${pTBot.x + postW / 2 + 46}" y="${soleTopY - 3}" fill="#fca5a5" font-size="10" font-weight="700">← 60cm 止滑塊(14釘) + 留≥75cm</text>`;
      } else {
        // Type 3 (垂直柱)：柱底有 1:6 對向楔型木，頂板下緣上坡側釘設 60cm 止滑阻擋塊 (14釘，隨頂板旋轉 -thetaDeg)
        svg += drawOpposingWedges2D(pSBot.x - 16, soleTopY - wedgeH, 32, wedgeH);
        svg += drawOpposingWedges2D(pTBot.x - 16, soleTopY - wedgeH, 32, wedgeH);
        svg += `<g transform="translate(${pSTop.x}, ${pSTop.y}) rotate(${-thetaDeg})">${drawCleatWithStaggeredNails(postW / 2 + 2, 0, 36, 9, 14, false, 1.3)}</g>`;
        svg += `<g transform="translate(${pTTop.x}, ${pTTop.y}) rotate(${-thetaDeg})">${drawCleatWithStaggeredNails(postW / 2 + 2, 0, 36, 9, 14, false, 1.3)}</g>`;
        svg += `<text x="${pTTop.x + 28}" y="${pTTop.y + 18}" fill="#fca5a5" font-size="10" font-weight="700">← 頂板長側≥75cm 錨定與 60cm 擋塊(14釘)</text>`;
      }

      // 頂部全夾板 (隨斜頂板角度 -thetaDeg 旋轉對齊！)
      [pSTop, pTTop].forEach(function (pt) {
        svg += `<g transform="translate(${pt.x}, ${pt.y}) rotate(${-thetaDeg})">
          <rect x="-18" y="${-plateH + 1}" width="36" height="28" rx="2" fill="url(#gusset-grad)" stroke="#bae6fd" stroke-width="1.1"/>
          <line x1="-18" y1="0" x2="18" y2="0" stroke="rgba(255,255,255,0.45)" stroke-dasharray="2,2"/>
          ${draw5NailQuincunx(0, -plateH / 2 + 1, 9, 2.5, 1.3, false)}
          ${drawStaggered2ColNails(0, 3, 16, 4, 4, 1.3, false)}
        </g>`;
      });

      // 底部夾板 (Type 1 無連續底板故省略)
      if (!isType1) {
        [pSBot, pTBot].forEach(function (pt) {
          svg += `<g transform="translate(${pt.x}, ${soleTopY})">
            <rect x="-18" y="-16" width="36" height="28" rx="2" fill="url(#gusset-grad)" stroke="#bae6fd" stroke-width="1.1"/>
            <line x1="-18" y1="0" x2="18" y2="0" stroke="rgba(255,255,255,0.45)" stroke-dasharray="2,2"/>
            ${drawStaggered2ColNails(0, -13, -3, 4, 4, 1.3, false)}
            ${draw5NailQuincunx(0, 6, 9, 2.5, 1.3, false)}
          </g>`;
        });
      }

      // 標示水平基準虛線與真實斜角 θ 弧線標註
      svg += `<line x1="${hBotL.x}" y1="${hBotL.y}" x2="${hBotL.x + 95}" y2="${hBotL.y}" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4,3"/>`;
      svg += `<text x="${hBotL.x + 62}" y="${hBotL.y - 6}" fill="#fbbf24" font-size="11.5" font-weight="800">θ = ${thetaDeg}°</text>`;

      if (!isType1) {
        svg += drawDimLine(soleLeftX, botY + 34, soleRightX, botY + 34, `底板 L_sole = ${g.L_sole} cm (${isType2 ? "長柱側保留 ≥75cm / 嚴禁楔木" : "兩端保留 30cm + 對向楔木"})`, "#fbbf24");
      }
      svg += drawDimLine(Math.min(soleLeftX, hBotL.x) - 32, pSTop.y, Math.min(soleLeftX, hBotL.x) - 32, botY, `短柱 ${g.L_post_short} cm`, "#38bdf8");
      svg += drawDimLine(Math.max(soleRightX, hBotR.x) + 32, pTTop.y, Math.max(soleRightX, hBotR.x) + 32, botY, `長柱 ${g.L_post_tall} cm`, "#38bdf8");
      svg += `<text x="410" y="92" fill="#fbbf24" font-size="12" font-weight="700" text-anchor="middle">斜樓板傾角 θ = ${thetaDeg}° ｜ ${isType1 ? "Type 1 柱正交斜板・無底板入土槽 (僅限泥地)" : isType2 ? "Type 2 柱正交斜板・Hinging 鉸接 (無楔木)" : "Type 3 柱鉛垂地面・Unconnected (頂邊長側≥75cm)"} ｜ 頂板 ${g.L_header} cm</text>`;
    }

    // =========================================================================
    // 5. V9: 門窗開口垂直支撐 (高 H_opening 與寬 W_opening 即時縮放 + 1:6對向楔木 + 四角全夾板 + 內側阻擋塊)
    // =========================================================================
    else if (g.type === "v9_window_door") {
      const cx = 410;
      const scale = Math.min(410 / Math.max(60, g.W_opening), 295 / Math.max(90, g.H_opening));
      const openW = Math.round(g.W_opening * scale);
      const openH = Math.round(g.H_opening * scale);
      const botY = 425;
      const topY = botY - openH;
      const leftX = cx - openW / 2;
      const rightX = cx + openW / 2;
      const beamThick = clamp(Math.round(g.D_lumber * scale), 12, 24);

      // 外圍受損牆體開口
      svg += `<rect x="${leftX - 36}" y="${topY - 24}" width="${openW + 72}" height="${openH + 48}" fill="none" stroke="#64748b" stroke-width="16" stroke-dasharray="14,6"/>`;

      // 頂樑與底檻 + 右端 5cm 對向楔型木 (1:6 斜線剖面)
      svg += `<rect x="${leftX}" y="${topY}" width="${openW - 14}" height="${beamThick}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      svg += `<rect x="${leftX}" y="${botY - beamThick}" width="${openW - 14}" height="${beamThick}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      svg += drawOpposingWedges2D(rightX - 14, topY, 14, beamThick);
      svg += drawOpposingWedges2D(rightX - 14, botY - beamThick, 14, beamThick);

      // 左右立柱 + 底部 5cm 對向楔型木
      const postH = openH - 2 * beamThick - 10;
      svg += `<rect x="${leftX}" y="${topY + beamThick}" width="${beamThick}" height="${postH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      svg += `<rect x="${rightX - beamThick}" y="${topY + beamThick}" width="${beamThick}" height="${postH}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      svg += drawOpposingWedges2D(leftX, botY - beamThick - 10, beamThick, 10);
      svg += drawOpposingWedges2D(rightX - beamThick, botY - beamThick - 10, beamThick, 10);

      // 內側 2×4 阻擋塊 (依寬度自動繪製 11 釘或 14 釘梅花交錯)
      const cNails = g.cleat_nails || 11;
      svg += drawCleatWithStaggeredNails(leftX + beamThick + 16, topY + beamThick, openW - 2 * beamThick - 32, 11, cNails, false, 1.5);
      svg += drawCleatWithStaggeredNails(leftX + beamThick + 16, botY - beamThick - 11, openW - 2 * beamThick - 32, 11, cNails, false, 1.5);
      svg += drawCleatWithStaggeredNails(leftX + beamThick, topY + beamThick + 24, 11, postH - 48, cNails, true, 1.5);
      svg += drawCleatWithStaggeredNails(rightX - beamThick - 11, topY + beamThick + 24, 11, postH - 48, cNails, true, 1.5);

      // 四角落 30×30cm 全夾板 (5+8=13釘)
      [
        [leftX + beamThick / 2, topY + beamThick],
        [rightX - beamThick / 2, topY + beamThick],
        [leftX + beamThick / 2, botY - beamThick],
        [rightX - beamThick / 2, botY - beamThick]
      ].forEach(function (pt, idx) {
        const isTop = idx < 2;
        svg += `<rect x="${pt[0] - 14}" y="${isTop ? pt[1] - 12 : pt[1] - 14}" width="28" height="26" rx="2" fill="url(#gusset-grad)" stroke="#bae6fd" stroke-width="1.1"/>`;
        svg += draw5NailQuincunx(pt[0], isTop ? pt[1] - 5 : pt[1] + 5, 6, 2.2, 1.2, false);
        svg += drawStaggered2ColNails(pt[0], isTop ? pt[1] + 2 : pt[1] - 11, isTop ? pt[1] + 11 : pt[1] - 2, 3.5, 4, 1.2, false);
      });

      svg += `<text x="${cx}" y="${topY + beamThick + 26}" fill="#fca5a5" font-size="10.5" font-weight="700" text-anchor="middle">內側 ${g.cleat_len_cm}cm 阻擋塊 × 4支 (各 ${cNails} 支 16d 梅花釘) + 四角全夾板 (13釘/片)</text>`;
      svg += drawDimLine(leftX - 65, topY, leftX - 65, botY, `開口高 H = ${g.H_opening} cm (柱長 ${g.L_post} cm)`, "#38bdf8");
      svg += drawDimLine(leftX, botY + 38, rightX, botY + 38, `開口寬 W = ${g.W_opening} cm (橫樑 ${g.L_beam} cm + 5cm楔木)`, "#fbbf24");
    }

    // =========================================================================
    // 6. L1 / L2 / L3 / L4: 牆面 Raker 斜撐系列 (H_insertion、angle_deg、組數、間距完全動態連動)
    // =========================================================================
    else if (
      g.type === "l1_solid_sole_raker" ||
      g.type === "l2_split_sole_raker" ||
      g.type === "l3_flying_raker" ||
      g.type === "l4_double_raker"
    ) {
      const wallX = 215;
      const botY = 430;
      const thetaRad = (g.angle_deg * Math.PI) / 180;
      // X 與 Y 採用完全相同的等比例尺度，確保 45° / 60° 幾何與水平/垂直長度完全真實！
      const scale = Math.min(390 / Math.max(120, g.D_ground + 75), 295 / Math.max(120, g.H_insertion + 40));
      const insHeightPx = Math.round(g.H_insertion * scale);
      const insY = botY - insHeightPx;
      const groundSpanPx = Math.round(insHeightPx / Math.tan(thetaRad));
      const footX = wallX + groundSpanPx;
      const isFlying = g.type === "l3_flying_raker";
      const flyGapCm = isFlying ? g.H_fly_gap || Math.round(g.H_insertion * 0.38) : 0;
      const flyGapPx = isFlying ? Math.round(flyGapCm * scale) : 0;
      const wallPlateBotY = botY - flyGapPx;

      // 受損牆體與地面
      svg += `<rect x="${wallX - 28}" y="88" width="28" height="${botY - 68}" fill="url(#concrete-hatch)" stroke="#64748b"/>`;
      svg += `<rect x="${wallX - 28}" y="${botY}" width="510" height="20" fill="url(#concrete-hatch)" stroke="#64748b"/>`;

      const memberW = g.D_lumber === 15 ? 20 : 15;

      // Flying Raker 專屬：牆角下方崩塌瓦礫堆 (Debris / Rubble Zone) 與牆板懸空標示
      if (isFlying) {
        svg += `<polygon points="${wallX},${botY} ${wallX},${botY - flyGapPx * 0.72} ${wallX + 26},${botY - flyGapPx * 0.55} ${wallX + 54},${botY - flyGapPx * 0.28} ${wallX + 74},${botY}" fill="rgba(100,116,139,0.45)" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4,2"/>`;
        svg += `<text x="${wallX + 24}" y="${botY - 8}" fill="#cbd5e1" font-size="9.5" font-weight="700">牆角瓦礫堆 (閃避區)</text>`;
        svg += drawDimLine(wallX - 42, wallPlateBotY, wallX - 42, botY, `懸空 ${flyGapCm} cm`, "#fbbf24");
      }

      // 垂直牆板 Wall Plate (Flying Raker 時牆板只畫到 wallPlateBotY，底部真正懸空飛起！)
      svg += `<rect x="${wallX}" y="${insY - 46}" width="${memberW}" height="${wallPlateBotY - (insY - 46)}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      if (isFlying) {
        svg += `<circle cx="${wallX + memberW / 2}" cy="${wallPlateBotY}" r="13" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="3,2"/>`;
        svg += `<text x="${wallX + memberW + 18}" y="${wallPlateBotY + 14}" fill="#fbbf24" font-size="10.6" font-weight="700">← 懸空牆板底端 (離地懸空 ${flyGapCm} cm，不接觸地面)</text>`;
      }

      // 頂部動態阻擋塊 (4×4@45°: 60cm 14釘 / 4×4@60°: 75cm 20釘 / 6×6@45°: 60cm 20釘 / 6×6@60°: 75cm 29釘)
      const topCleatCm = g.top_cleat_cm || 60;
      const topCleatNails = g.top_cleat_nails || 14;
      const botCleatCm = g.bot_cleat_cm || 60;
      const botCleatNails = g.bot_cleat_nails || 14;
      svg += drawCleatWithStaggeredNails(wallX + memberW, insY - 44, 13, 44, Math.min(20, topCleatNails), true, 1.45);
      svg += `<text x="${wallX + memberW + 20}" y="${insY - 22}" fill="#fca5a5" font-size="10.6" font-weight="700">← ${topCleatCm}cm 頂阻擋塊 (${topCleatNails}支 16d 塗層釘)</text>`;

      // 底板 (實心 vs 分離/懸空) + 底部動態阻擋塊 (14 或 20 支 16d 塗層釘)
      if (!g.is_split_or_flying) {
        svg += `<rect x="${wallX}" y="${botY - memberW}" width="${groundSpanPx + 65}" height="${memberW}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      } else {
        svg += `<rect x="${footX - 28}" y="${botY - memberW}" width="85" height="${memberW}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
        svg += `<text x="${footX + 62}" y="${botY - 4}" fill="#fbbf24" font-size="10.8" font-weight="700">← 底槽錨固 +30 cm</text>`;
      }
      svg += drawCleatWithStaggeredNails(footX + 6, botY - memberW - 12, 44, 12, Math.min(20, botCleatNails), false, 1.45);
      svg += `<text x="${footX + 55}" y="${botY - memberW - 3}" fill="#fca5a5" font-size="10.2" font-weight="700">← ${botCleatCm}cm 底阻擋塊 (${botCleatNails}釘)</text>`;

      // 主斜撐桿 Raker
      svg += `<line x1="${wallX + memberW}" y1="${insY}" x2="${footX}" y2="${botY - memberW}" stroke="url(#wood-main)" stroke-width="${memberW + 2}" stroke-linecap="butt"/>`;

      // 雙層 Raker 內斜撐
      if (g.is_double) {
        const innerY = insY + (botY - insY) * 0.45;
        const innerFootX = wallX + groundSpanPx * 0.55;
        svg += `<line x1="${wallX + memberW}" y1="${innerY}" x2="${innerFootX}" y2="${botY - memberW}" stroke="url(#wood-main)" stroke-width="${memberW - 1}"/>`;
        svg += drawCleatWithStaggeredNails(wallX + memberW, innerY - 38, 12, 38, Math.min(20, topCleatNails), true, 1.35);
      }

      // 底部連桿 或 Flying Raker 專屬斜拉底撐桿 (Kick-Brace: 從懸空牆板底端拉向主斜撐中下段)
      if (isFlying) {
        const kickWallY = wallPlateBotY - 12;
        const kickRakerT = 0.62;
        const kickRakerX = wallX + memberW + (footX - (wallX + memberW)) * kickRakerT;
        const kickRakerY = insY + (botY - memberW - insY) * kickRakerT;
        svg += `<line x1="${wallX + memberW / 2}" y1="${kickWallY}" x2="${kickRakerX}" y2="${kickRakerY}" stroke="#fef08a" stroke-width="13" stroke-linecap="round"/>`;
        svg += `<line x1="${wallX + memberW / 2}" y1="${kickWallY}" x2="${kickRakerX}" y2="${kickRakerY}" stroke="url(#wood-brace)" stroke-width="10.5" stroke-linecap="round"/>`;
        svg += draw5NailQuincunx(wallX + memberW / 2, kickWallY, 4, 3, 1.4, true);
        svg += draw5NailQuincunx(kickRakerX, kickRakerY, 4, 3, 1.4, true);
      } else {
        const braceY = botY - memberW - 14;
        const braceRightX = footX - 18;
        svg += `<line x1="${wallX + 8}" y1="${braceY}" x2="${braceRightX}" y2="${braceY}" stroke="url(#wood-brace)" stroke-width="11"/>`;
      }

      // 強制中段分層連桿 (當 L_raker > 330cm 或 H > 240cm，且非 Flying 已繪製之斜拉桿衝突位置)
      if (g.needs_mid_brace && !isFlying) {
        const midX = (wallX + memberW + footX) / 2;
        const midY = (insY + botY - memberW) / 2;
        svg += `<line x1="${wallX + memberW}" y1="${botY - 26}" x2="${midX}" y2="${midY}" stroke="#38bdf8" stroke-width="8" stroke-dasharray="6,3"/>`;
        svg += `<text x="${midX + 14}" y="${midY - 6}" fill="#38bdf8" font-size="10.8" font-weight="700">← 中段分層連桿 (L>330 或 H>240cm)</text>`;
      }

      // 頂底三角全夾板 30×30cm (精確繪製 5梅花 + 8雙排 = 13釘)
      svg += `<polygon points="${wallX + 2},${insY - 8} ${wallX + 48},${insY + 30} ${wallX + 2},${insY + 38}" fill="url(#gusset-grad)" stroke="#e0f2fe"/>`;
      svg += draw5NailQuincunx(wallX + 10, insY + 14, 4, 6, 1.3, false);
      svg += drawStaggered2ColNails(wallX + 25, insY + 8, insY + 28, 3.5, 4, 1.3, false);

      svg += `<polygon points="${footX - 42},${botY - memberW + 2} ${footX + 8},${botY - memberW + 2} ${footX - 22},${botY - memberW - 38}" fill="url(#gusset-grad)" stroke="#e0f2fe"/>`;
      svg += draw5NailQuincunx(footX - 18, botY - memberW - 4, 9, 2.5, 1.3, false);
      svg += drawStaggered2ColNails(footX - 20, botY - memberW - 30, botY - memberW - 12, 3.5, 4, 1.3, false);

      // 右上角：成組 Raker 側視/俯視組間配置縮圖 (隨 shore_count 與 shore_spacing_cm 即時變化)
      const planW = 215;
      const planH = 95;
      const planX = W - planW - 22;
      const planY = 20;
      svg += `<g transform="translate(${planX}, ${planY})">
        <rect x="0" y="0" width="${planW}" height="${planH}" rx="6" fill="rgba(15,23,42,0.92)" stroke="rgba(56,189,248,0.4)"/>
        <text x="10" y="18" fill="#38bdf8" font-size="10.5" font-weight="700">成組並聯配置 (${g.shore_count} 組｜間距 ${g.shore_spacing_cm} cm)</text>
        ${Array.from({ length: g.shore_count })
          .map((_, idx) => {
            const step = g.shore_count > 1 ? clamp(g.shore_spacing_cm * 0.22, 28, 52) : 0;
            const startX = 107 - ((g.shore_count - 1) * step) / 2;
            const rx = startX + idx * step;
            let s = `<line x1="${rx}" y1="28" x2="${rx}" y2="74" stroke="#f59e0b" stroke-width="5"/>`;
            if (idx > 0) {
              const prevX = startX + (idx - 1) * step;
              s += `<line x1="${prevX}" y1="34" x2="${rx}" y2="68" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3,2"/>`;
              s += `<line x1="${rx}" y1="34" x2="${prevX}" y2="68" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3,2"/>`;
            }
            return s;
          })
          .join("")}
        <text x="107" y="88" fill="${g.shore_spacing_cm > 240 && g.shore_count > 1 ? "#f87171" : "#94a3b8"}" font-size="9.5" text-anchor="middle">${
        g.shore_count > 1 ? `組間距 ${g.shore_spacing_cm} cm (規範 ≤ 240 cm)` : "單組獨立斜撐模式"
      }</text>
      </g>`;

      svg += drawDimLine(135, insY, 135, botY, `H_ins = ${g.H_insertion} cm`, "#38bdf8");
      svg += drawDimLine(wallX, botY + 35, footX, botY + 35, `地面距 D = ${g.D_ground} cm (θ = ${g.angle_deg}°)`, "#38bdf8");
      svg += drawDimLine(
        wallX + 45,
        insY - 12,
        footX + 35,
        botY - 38,
        `L_raker = ${g.L_raker} cm (含 +${g.comp_cm}cm 切角${g.pocket_extra_cm > 0 ? " +30cm底槽" : ""})`,
        "#fbbf24",
        -12
      );
    }

    // =========================================================================
    // 7. L5 / L6: 水平對撐系統 & 溝槽重型水平頂撐 (跨距 W_span、牆高 H_wall、層數即時縮放)
    // =========================================================================
    else if (g.type === "l5_horizontal_shore" || g.type === "l6_trench_horizontal") {
      const cx = 410;
      // X 與 Y 採用完全相同的等比例尺度，絕不讓 200 cm 看起來比 120 cm 短
      const scale = Math.min(430 / Math.max(100, g.W_span), 305 / Math.max(150, g.H_wall));
      const spanPx = Math.round(g.W_span * scale);
      const wallHPx = Math.round(g.H_wall * scale);
      const botY = 430;
      const topY = botY - wallHPx;
      const leftWallX = cx - spanPx / 2;
      const rightWallX = cx + spanPx / 2;
      const layers = g.strut_layers;
      const memberW = clamp(Math.round(g.D_lumber * scale), 12, 24);

      // 左右平行危牆
      svg += `<rect x="${leftWallX - 26}" y="${topY}" width="26" height="${wallHPx}" fill="url(#concrete-hatch)" stroke="#64748b"/>`;
      svg += `<rect x="${rightWallX}" y="${topY}" width="26" height="${wallHPx}" fill="url(#concrete-hatch)" stroke="#64748b"/>`;

      // 左右垂直牆板 Wall Plates / Strongbacks
      svg += `<rect x="${leftWallX}" y="${topY + 8}" width="${memberW}" height="${wallHPx - 16}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
      svg += `<rect x="${rightWallX - memberW}" y="${topY + 8}" width="${memberW}" height="${wallHPx - 16}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;

      const stepY = (wallHPx - 50) / layers;
      for (let i = 0; i < layers; i++) {
        const sy = topY + 32 + i * stepY;
        // 水平頂撐橫樑 Strut
        svg += `<rect x="${leftWallX + memberW}" y="${sy}" width="${spanPx - 2 * memberW - 10}" height="${memberW}" fill="url(#wood-main)" stroke="#fde047" stroke-width="1.5"/>`;
        // 對向楔型木 5cm
        svg += `<rect x="${rightWallX - memberW - 10}" y="${sy}" width="10" height="${memberW}" fill="#fbbf24"/>`;
        // 下方 45cm 承托阻擋塊 (精確 11 支 16d 梅花交錯釘)
        svg += drawCleatWithStaggeredNails(leftWallX + 3, sy + memberW, 13, 34, 11, true, 1.4);
        svg += drawCleatWithStaggeredNails(rightWallX - 16, sy + memberW, 13, 34, 11, true, 1.4);
        // 全夾板 30×30cm (5+8=13釘)
        svg += `<rect x="${leftWallX + 2}" y="${sy - 6}" width="36" height="30" rx="2" fill="url(#gusset-grad)" stroke="#e0f2fe"/>`;
        svg += draw5NailQuincunx(leftWallX + 10, sy + 9, 3.5, 5, 1.3, false);
        svg += drawStaggered2ColNails(leftWallX + 26, sy - 1, sy + 18, 3.5, 4, 1.3, false);
      }

      // 垂直吊掛連板 Hanger Boards (標示每交點 3 釘或 5 釘)
      svg += `<rect x="${leftWallX + 48}" y="${topY + 18}" width="10" height="${wallHPx - 36}" fill="url(#wood-brace)" stroke="#fef08a"/>`;
      svg += `<rect x="${rightWallX - 58}" y="${topY + 18}" width="10" height="${wallHPx - 36}" fill="url(#wood-brace)" stroke="#fef08a"/>`;

      svg += `<text x="${cx}" y="${topY + 18}" fill="#fca5a5" font-size="10.8" font-weight="700" text-anchor="middle">每道橫樑下方 45cm 承托阻擋塊 (11支 16d 梅花釘) + 30×30cm 全夾板 (13支 8d 釘)</text>`;
      svg += drawDimLine(leftWallX, botY + 28, rightWallX, botY + 28, `巷道/牆間跨距 W_span = ${g.W_span} cm (橫樑 L_strut = ${g.L_strut} cm)`, "#38bdf8");
      svg += drawDimLine(leftWallX - 65, topY + 8, leftWallX - 65, botY - 8, `牆板長 H = ${g.H_wall} cm (${layers}層橫樑)`, "#fbbf24");
    }

    svg += drawTitleBlock(W, H, calcResult, shoreMeta, "2d");
    svg += `</svg>`;
    return svg;
  }

  return {
    renderBlueprintSVG: renderBlueprintSVG,
    render3DIsometricSVG: render3DIsometricSVG,
    renderFastenerDetailSVG: renderFastenerDetailSVG
  };
});
