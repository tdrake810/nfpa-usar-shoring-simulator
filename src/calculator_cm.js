/**
 * NFPA 1006 / FEMA US&R Shoring Simulator (Metric CM Edition)
 * 核心公制工程計算引擎 (calculator_cm.js)
 * ------------------------------------------------------------
 * 實作規範：
 * 1. 垂直支撐支柱長度: L_post = H_total - (2 × D_lumber) - 5 cm (楔型木空間)
 * 2. 雙支柱/箱型支撐頂底板長度: L_plate = S_spacing + 60 cm (兩端各保留 30 cm 懸突)
 * 3. 分層高度基準: 180 cm (1層中板)、330 cm (2層中板)、510 cm (箱型最高上限)
 * 4. 井字型堆疊耐壓公式: L = A × N × P (4×4枕木 2×2 四交點 = 10,900 kg / 24,000 lbs；每邊懸突 ≥ 10 cm；最大高 120 cm；斜樓板上限 15°)
 * 5. 斜樓板支撐 (5°~45°):
 *    - Type 2 (傾斜柱): 頂邊懸突 30 cm、底邊長柱側保留 ≥ 75 cm (無楔型木)
 *    - Type 3 (垂直柱): 頂邊短邊 ≥ 30 cm、長邊 ≥ 75 cm、底邊保留 30 cm
 * 6. 牆面 Raker 斜撐切割公式:
 *    - L_raker = H_insertion / sin(θ) + 切角補償 (45° 加 7 cm；60° 加 9 cm)
 *    - Flying / Split Sole Raker 額外加 30 cm (1 ft) 底槽錨固長度
 *    - 兩組間距 ≤ 240 cm；當 L_raker > 330 cm 或 H > 240 cm 時強制提示水平分層
 * 7. 鐵釘與夾板規範:
 *    - 夾板 (1.5~1.8cm 用 8d 釘 3.3×63.5mm): 半夾板 15×30cm (4+4=8釘)、全夾板 30×30cm (5+8=13釘)、雙夾板 60×30cm (5+5+14=24釘)
 *    - 阻擋塊 (5×10cm 用 16d 釘 3.8×90mm 梅花釘，距尾端 ≥ 15cm、釘距 ≤ 5cm): 30cm(8釘)、45cm(11釘)、60cm(14釘)、75cm(17釘)
 *    - 連結板: 2×4 (5×10cm) 端點 3 釘；2×6 (5×15cm) 端點 5 釘
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ShoringCalculator = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const LUMBER_TABLE = {
    "4x4": {
      id: "4x4",
      label: "4×4 角材 (名義 10×10 / 實寸 8.9×8.9 cm)",
      depth_cm: 10.0,
      actual_cm: 8.9,
      area_cm2: 100.0,
      max_post_load_kg: 3629, // 8,000 lbs (≤ 8 ft / 244 cm)
      unit_weight_kg_m: 5.2,
      crib_bearing_stress_kg_cm2: 27.25 // 100 cm² × 4 交點 × 27.25 = 10,900 kg (24,000 lbs)
    },
    "6x6": {
      id: "6x6",
      label: "6×6 角材 (名義 15×15 / 實寸 14.0×14.0 cm)",
      depth_cm: 15.0,
      actual_cm: 14.0,
      area_cm2: 225.0,
      max_post_load_kg: 9072, // 20,000 lbs (≤ 12 ft / 366 cm)
      unit_weight_kg_m: 12.0,
      crib_bearing_stress_kg_cm2: 30.2222 // 225 cm² × 4 交點 × 30.2222 = 27,200 kg (60,000 lbs)
    },
    "2x4": {
      id: "2x4",
      label: "2×4 板材 (5×10 cm)",
      thickness_cm: 5.0,
      width_cm: 10.0,
      end_nails_16d: 3,
      unit_weight_kg_m: 2.6
    },
    "2x6": {
      id: "2x6",
      label: "2×6 板材 (5×15 cm)",
      thickness_cm: 5.0,
      width_cm: 15.0,
      end_nails_16d: 5,
      unit_weight_kg_m: 3.9
    }
  };

  // FEMA US&R SOG / USACE FOG 木材樹種折減係數
  const SPECIES_TABLE = {
    df_syp: { id: "df_syp", label: "花旗松 / 南方松 (Douglas Fir / SYP)", factor: 1.0, badge: "100% 基準材" },
    hem_spf: { id: "hem_spf", label: "鐵杉 / SPF (Hem-Fir / Spruce-Pine-Fir)", factor: 0.85, badge: "折減 -15% (×0.85)" },
    cedar_soft: { id: "cedar_soft", label: "東部軟木 / 西部紅雪松 (Cedar / Softwood)", factor: 0.75, badge: "折減 -25% (×0.75)" }
  };

  const CLEAT_NAILS = {
    30: 8,
    35: 5,  // 14" Horizontal Shore 承托墊塊
    45: 11, // 18" 立柱/水平撐剪力擋塊
    60: 14, // 24" 4×4 45° Raker 頂底擋塊 / 斜樓板止滑塊
    75: 20  // 30" 4×4 60° Raker 頂部擋塊 (6×6 60° 升級為 29 釘)
  };

  const GUSSET_SPECS = {
    half: { name: "半夾板 (15×30 cm)", size: "15×30 cm", nails_8d: 8, pattern: "4+4 釘 (兩側構件各 4 支 8d 釘)" },
    full: { name: "全夾板 (30×30 cm)", size: "30×30 cm", nails_8d: 13, pattern: "8+5 = 13 釘 (滿邊 3-2-3 八釘 + 柱側 5 釘梅花)" },
    double: { name: "雙夾板 (60×30 cm)", size: "60×30 cm", nails_8d: 24, pattern: "14+5+5 = 24 釘 (頂樑雙排 14 釘 + 雙柱各 5 釘梅花)" }
  };

  /**
   * FEMA US&R SOG / USACE StS FOG 官方垂直/水平單柱階梯載重表 (Douglas Fir / SYP 基準)
   */
  function getFemaPostCapacityKg(unbracedHeightCm, lumberKey) {
    const h = Number(unbracedHeightCm) || 240;
    if (lumberKey === "6x6") {
      if (h <= 366) return 9072; // ≤ 12 ft -> 20,000 lbs
      if (h <= 427) return 6577; // 12-14 ft -> 14,500 lbs
      if (h <= 488) return 5443; // 14-16 ft -> 12,000 lbs
      if (h <= 549) return 4082; // 16-18 ft -> 9,000 lbs
      return 3402;               // 18-20 ft -> 7,500 lbs
    }
    // 4x4 基準
    if (h <= 244) return 3629; // ≤ 8 ft -> 8,000 lbs
    if (h <= 305) return 2268; // 8-10 ft -> 5,000 lbs
    if (h <= 366) return 1588; // 10-12 ft -> 3,500 lbs
    return Math.max(900, Math.round(1588 * Math.pow(366 / h, 2)));
  }

  /**
   * FEMA US&R SOG / DHS BIPS 08 Raker 動態擋塊釘數與錨定矩陣 (4×4/6×6 × 45°/60°)
   */
  function getRakerCleatSpec(lumberKey, angleDeg) {
    const is6x6 = lumberKey === "6x6";
    const isSteep = Number(angleDeg) > 50; // 60° 等級
    if (is6x6 && isSteep) {
      return { top_cm: 75, top_nails: 29, top_pattern: "三排交錯 10-9-10 (務必採 16d Cooler 塗層釘防劈裂)", bot_cm: 60, bot_nails: 20, bot_pattern: "三排交錯 7-6-7", wall_anchors: 3, soil_pickets: 4, pave_pickets: 2 };
    }
    if (is6x6 && !isSteep) {
      return { top_cm: 60, top_nails: 20, top_pattern: "三排交錯 7-6-7 (16d Coated Cooler)", bot_cm: 60, bot_nails: 20, bot_pattern: "三排交錯 7-6-7", wall_anchors: 2, soil_pickets: 4, pave_pickets: 2 };
    }
    if (!is6x6 && isSteep) {
      return { top_cm: 75, top_nails: 20, top_pattern: "雙排交錯 10-10 (16d Coated Cooler)", bot_cm: 60, bot_nails: 14, bot_pattern: "雙排交錯 7-7", wall_anchors: 3, soil_pickets: 4, pave_pickets: 2 };
    }
    // 4x4 @ 45° 標準優先
    return { top_cm: 60, top_nails: 14, top_pattern: "雙排交錯 7-7 (DHS 14-16釘；舊版17釘已優化降為14釘防劈裂)", bot_cm: 60, bot_nails: 14, bot_pattern: "雙排交錯 7-7", wall_anchors: 2, soil_pickets: 4, pave_pickets: 2 };
  }

  function round1(val) {
    return Math.round(Number(val) * 10) / 10;
  }

  function degToRad(deg) {
    return (Number(deg) * Math.PI) / 180;
  }

  function radToDeg(rad) {
    return (Number(rad) * 180) / Math.PI;
  }

  /**
   * Raker 切角補償值 (45° 加 7 cm；60° 加 9 cm；其他角度線性內插或依區間計算)
   */
  function getRakerAngleCompensationCm(angleDeg) {
    const theta = Number(angleDeg);
    if (Math.abs(theta - 45) < 0.5) return 7.0;
    if (Math.abs(theta - 60) < 0.5) return 9.0;
    if (theta < 45) return round1(5.0 + ((theta - 30) / 15) * 2.0);
    if (theta > 60) return round1(9.0 + ((theta - 60) / 15) * 2.0);
    return round1(7.0 + ((theta - 45) / 15) * 2.0);
  }

  /**
   * 垂直支撐分層計算：
   * H <= 180 cm -> 0 層中板 (單層)
   * 180 < H <= 330 cm -> 1 層中板 (2 分層)
   * 330 < H <= 510 cm -> 2 層中板 (3 分層)
   * H > 510 cm -> 超出木作箱型支撐安全上限
   */
  function getVerticalTierInfo(heightCm) {
    const h = Number(heightCm);
    if (h <= 180) {
      return {
        midbrace_layers: 0,
        tier_count: 1,
        tier_label: "單層標準配置 (H ≤ 180 cm，免設水平中板)",
        exceeds_box_max: false
      };
    } else if (h <= 330) {
      return {
        midbrace_layers: 1,
        tier_count: 2,
        tier_label: "1 層水平中板分層 (180 cm < H ≤ 330 cm)",
        exceeds_box_max: false
      };
    } else if (h <= 510) {
      return {
        midbrace_layers: 2,
        tier_count: 3,
        tier_label: "2 層水平中板分層 (330 cm < H ≤ 510 cm，箱型高處基準)",
        exceeds_box_max: false
      };
    } else {
      return {
        midbrace_layers: 3,
        tier_count: 4,
        tier_label: "超出 510 cm 木作支撐安全上限 (危險)",
        exceeds_box_max: true
      };
    }
  }

  /**
   * 細長比 (L/D <= 25，採實際淨斷面檢核) 與 FEMA SOG 分段容許承重檢核 (含樹種折減)
   */
  function evaluateSlenderness(unbracedLengthCm, lumberKey, postCount, baseLoadOverrideKg, speciesFactor) {
    const lumber = LUMBER_TABLE[lumberKey] || LUMBER_TABLE["4x4"];
    const depthActual = lumber.actual_cm || lumber.depth_cm;
    const ratio = round1(unbracedLengthCm / depthActual);
    const maxRatio = 25;
    const isSafe = ratio <= maxRatio;
    const spFactor = speciesFactor !== undefined ? Number(speciesFactor) : 1.0;

    let singlePostCapacity;
    let factor = 1.0;
    if (baseLoadOverrideKg) {
      singlePostCapacity = baseLoadOverrideKg;
      if (ratio > 25) {
        factor = Math.max(0.35, Math.pow(25 / ratio, 2) * 0.85);
      }
    } else {
      // 採 FEMA US&R SOG 官方高度階梯表
      singlePostCapacity = getFemaPostCapacityKg(unbracedLengthCm, lumberKey);
      factor = round1((singlePostCapacity / lumber.max_post_load_kg) * 100) / 100;
    }

    const allowableLoadKg = Math.round(singlePostCapacity * postCount * (baseLoadOverrideKg ? factor : 1.0) * spFactor);

    return {
      unbraced_length_cm: round1(unbracedLengthCm),
      lumber_depth_cm: depthActual,
      slenderness_ratio: ratio,
      max_ratio: maxRatio,
      is_safe: isSafe,
      buckling_factor: round1((baseLoadOverrideKg ? factor : singlePostCapacity / lumber.max_post_load_kg) * spFactor * 100),
      species_factor: spFactor,
      allowable_load_kg: allowableLoadKg,
      allowable_load_lbs: Math.round(allowableLoadKg * 2.20462)
    };
  }

  /**
   * 計算總木料重量與鐵釘彙整
   */
  function summarizeMaterials(cutList, fasteners) {
    let totalWoodWeightKg = 0;
    let totalLinearMeters = 0;

    cutList.forEach(function (item) {
      const lenM = (Number(item.length_cm) || 0) / 100;
      const qty = Number(item.qty) || 0;
      const spec = LUMBER_TABLE[item.material_key];
      if (spec && spec.unit_weight_kg_m) {
        const w = round1(lenM * qty * spec.unit_weight_kg_m);
        item.weight_kg = w;
        totalWoodWeightKg += w;
        totalLinearMeters += lenM * qty;
      } else if (item.material_key === "plywood") {
        const areaM2 = (((item.width_cm || 30) * (item.length_cm || 30)) / 10000) * qty;
        const w = round1(areaM2 * 11.0);
        item.weight_kg = w;
        totalWoodWeightKg += w;
      } else {
        item.weight_kg = round1(qty * 0.8);
        totalWoodWeightKg += item.weight_kg;
      }
    });

    let total8d = 0;
    let total16d = 0;
    let totalDuplex = 0;

    fasteners.forEach(function (f) {
      if (f.nail_type === "8d") total8d += f.total_nails;
      if (f.nail_type === "16d") total16d += f.total_nails;
      if (f.nail_type === "16d_duplex") totalDuplex += f.total_nails;
    });

    return {
      total_wood_weight_kg: round1(totalWoodWeightKg),
      total_linear_m: round1(totalLinearMeters),
      total_nails_8d: total8d,
      total_nails_16d: total16d,
      total_nails_duplex: totalDuplex,
      total_nails_all: total8d + total16d + totalDuplex
    };
  }

  /**
   * 主計算入口：根據支撐類型 ID 與輸入參數計算完整公制工程結果
   */
  function calculateShore(shoreId, rawParams) {
    const params = Object.assign(
      {
        height_cm: 260,
        spacing_cm: 120,
        lumber: "4x4",
        brace_lumber: "2x6",
        slope_deg: 20,
        height_short_cm: 180,
        crib_length_cm: 120,
        members_per_layer: 2,
        width_cm: 100,
        insertion_height_cm: 240,
        angle_deg: 45,
        shore_count: 2,
        shore_spacing_cm: 200,
        span_width_cm: 240,
        wall_height_cm: 300,
        strut_layers: 2
      },
      rawParams || {}
    );

    const mainLumber = LUMBER_TABLE[params.lumber] || LUMBER_TABLE["4x4"];
    const braceLumber = LUMBER_TABLE[params.brace_lumber] || LUMBER_TABLE["2x6"];
    const speciesInfo = SPECIES_TABLE[params.species] || SPECIES_TABLE["df_syp"];
    const spFactor = speciesInfo.factor;
    const wedgeMatLabel = params.lumber === "6x6" ? "6×6 楔木 (30×15×5 cm)" : "4×4 楔木 (30×10×5 cm)";
    const D = mainLumber.depth_cm;
    const W_wedge = 5.0; // 對向楔型木空間 5 cm

    const cutList = [];
    const fasteners = [];
    const formulasUsed = [];
    const warnings = [];
    let slenderness = null;
    let geometry = {};
    let tierInfo = null;

    // =========================================================================
    // V1: T型臨時點支撐 (T-Spot Shore) — 支援樓板傾角 slope_deg 動態連動
    // =========================================================================
    if (shoreId === "v1_t_spot") {
      const H = Number(params.height_cm);
      const slopeDeg = Number(params.slope_deg) || 0;
      const slopeRad = degToRad(slopeDeg);
      const L_header = round1(90 / Math.cos(slopeRad));
      const L_post = round1(H - D / Math.cos(slopeRad) - 1.8);
      tierInfo = getVerticalTierInfo(H);
      const slopeFactor = Math.max(0.7, Math.cos(slopeRad));
      const tSpotBaseKg = Math.round((params.lumber === "6x6" ? 3629 : 1814) * slopeFactor);
      slenderness = evaluateSlenderness(L_post, params.lumber, 1, tSpotBaseKg, spFactor);
      if (H <= 335) {
        // FEMA SOG T-Spot Shore 在總高 ≤ 11 ft (335 cm) 內以已折半之 4,000 lbs (1,814 kg) 為額定值，不重複二次挫屈折減
        slenderness.allowable_load_kg = Math.round(tSpotBaseKg * spFactor);
        slenderness.allowable_load_lbs = Math.round(slenderness.allowable_load_kg * 2.20462);
      }

      formulasUsed.push(
        `支柱長度 L_post = H_total (${H} cm) - D_proj (${round1(D / Math.cos(slopeRad))} cm) - 1.8 cm (底墊夾板) = ${L_post} cm`,
        slopeDeg > 0
          ? `斜樓板傾角 θ = ${slopeDeg}° → 頂板長度 L_header = 90 / cos(${slopeDeg}°) = ${L_header} cm (柱頂斜切 ${slopeDeg}° 貼合頂板)`
          : `頂板長度 L_header = 90 cm (標準 3 ft 臨時頂板)`,
        `細長比檢核 L/D = ${L_post} / ${D} = ${slenderness.slenderness_ratio} (上限 ≤ 25)`
      );

      if (H > 300) {
        warnings.push({
          level: "danger",
          text: `T型臨時支撐總高 (${H} cm) 超過 300 cm 安全上限，請立即改用雙柱或箱型支撐！`
        });
      }
      if (slopeDeg > 5) {
        warnings.push({
          level: "danger",
          text: `樓板傾角 (${slopeDeg}°) > 5°！T型臨時點支撐無底板與斜撐，受斜向分力極易滑脫傾倒，請立即改用「V-06 / V-07 / V-08 斜樓板雙柱支撐」！`
        });
      } else if (slopeDeg > 0) {
        warnings.push({
          level: "warning",
          text: `緩斜樓板 (θ = ${slopeDeg}° ≤ 5°)：柱頂須裁切 ${slopeDeg}° 斜角並加釘 30cm 止滑阻擋塊 (8支 16d 釘)。`
        });
      }
      if (!slenderness.is_safe) {
        warnings.push({
          level: "warning",
          text: `單柱細長比 L/D = ${slenderness.slenderness_ratio} > 25，建議改用 6×6 角材 (${LUMBER_TABLE["6x6"].label}) 或雙柱分層支撐。`
        });
      }

      cutList.push(
        { part: "頂板 (Header)", material: mainLumber.label, material_key: params.lumber, length_cm: L_header, qty: 1, cut_angle: "90° 平切", note: slopeDeg > 0 ? `貼合 ${slopeDeg}° 斜樓板` : "T型頂部承壓板" },
        { part: "垂直支柱 (Post)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post, qty: 1, cut_angle: slopeDeg > 0 ? `柱頂斜切 ${slopeDeg}°` : "90° 平切", note: "單柱中心支撐" },
        { part: "全夾板 (Full Gusset)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 30, length_cm: 30, qty: 2, cut_angle: "30×30 cm", note: "T字頂部雙面鎖固 (5+8=13釘/片)" },
        { part: "底墊夾板 (Base Pad)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 30, length_cm: 30, qty: 1, cut_angle: "30×30 cm", note: "柱底防刺穿墊片" }
      );

      fasteners.push({
        component: "頂部雙面全夾板 (30×30 cm × 2片)",
        nail_type: "8d",
        nail_spec: "8d (Ø3.3×63.5 mm)",
        pattern: "每片 5+8 = 13 釘 (橫板5釘五點梅花、立柱8釘雙排交錯)",
        qty_sets: 2,
        nails_per_set: 13,
        total_nails: 26
      });

      geometry = {
        type: "v1_t_spot",
        H_total: H,
        L_post: L_post,
        L_header: L_header,
        D_lumber: D,
        slope_deg: slopeDeg
      };
    }

    // =========================================================================
    // V2: 單柱垂直支撐 (Single Post Shore) — 支援樓板傾角 slope_deg 動態連動
    // =========================================================================
    else if (shoreId === "v2_single_post") {
      const H = Number(params.height_cm);
      const slopeDeg = Number(params.slope_deg) || 0;
      const slopeRad = degToRad(slopeDeg);
      const L_plate = 90;
      const L_header = round1(90 / Math.cos(slopeRad));
      const L_post = round1(H - D - D / Math.cos(slopeRad) - W_wedge);
      tierInfo = getVerticalTierInfo(H);
      const slopeFactor = Math.max(0.7, Math.cos(slopeRad));
      slenderness = evaluateSlenderness(
        L_post,
        params.lumber,
        1,
        Math.round(getFemaPostCapacityKg(H, params.lumber) * slopeFactor),
        spFactor
      );

      formulasUsed.push(
        `支柱長度 L_post = H_total (${H} cm) - 底板 (${D} cm) - 頂板垂直投影 (${round1(D / Math.cos(slopeRad))} cm) - 5 cm (楔型木空間) = ${L_post} cm`,
        slopeDeg > 0
          ? `斜樓板傾角 θ = ${slopeDeg}° → 頂板 L_header = ${L_header} cm、底板 L_sole = ${L_plate} cm (柱頂裁切 ${slopeDeg}° 斜角 + 30cm 止滑阻擋塊)`
          : `頂/底板長度 L_plate = 90 cm (兩側均勻傳遞載重)`,
        `細長比檢核 L/D = ${L_post} / ${D} = ${slenderness.slenderness_ratio} (上限 ≤ 25)`
      );

      if (slopeDeg > 10) {
        warnings.push({
          level: "danger",
          text: `樓板傾角 (${slopeDeg}°) > 10°！單柱垂直支撐缺乏平面內對角斜撐抵抗斜樓板側推力，請改用「V-06 / V-07 / V-08 斜樓板雙柱支撐」！`
        });
      } else if (slopeDeg > 0) {
        warnings.push({
          level: "info",
          text: `緩斜樓板模式 (θ = ${slopeDeg}°)：已自動將柱頂設為 ${slopeDeg}° 斜切角，並於頂板下緣增配 30 cm 止滑阻擋塊 (8支 16d 釘)。`
        });
      }

      if (!slenderness.is_safe) {
        warnings.push({
          level: "danger",
          text: `細長比 L/D = ${slenderness.slenderness_ratio} 超過 25！單柱無水平中板易發生挫屈，請改用 6×6 角材或改用「雙柱垂直支撐 (V-03)」加設水平中板。`
        });
      }

      cutList.push(
        { part: "頂板 (Header)", material: mainLumber.label, material_key: params.lumber, length_cm: L_header, qty: 1, cut_angle: "90° 平切", note: slopeDeg > 0 ? `貼合 ${slopeDeg}° 斜樓板` : "上方受壓橫樑" },
        { part: "底板 (Sole Plate)", material: mainLumber.label, material_key: params.lumber, length_cm: L_plate, qty: 1, cut_angle: "90° 平切", note: "地面分散壓力底板" },
        { part: "垂直支柱 (Post)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post, qty: 1, cut_angle: slopeDeg > 0 ? `柱頂斜切 ${slopeDeg}°` : "90° 平切", note: "扣除頂底板與 5cm 楔木" },
        { part: "全夾板 (Full Gusset)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 30, length_cm: 30, qty: 2, cut_angle: "30×30 cm", note: "頂板與支柱雙面 (5+8=13釘/片)" },
        { part: "半夾板 (Half Gusset)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 15, length_cm: 30, qty: 2, cut_angle: "15×30 cm", note: "底部定位防側移 (4+4=8釘/片)" },
        { part: "對向楔型木 (Wedges)", material: params.lumber === "6x6" ? "6×6 楔木 (15cm寬)" : "4×4 楔木 (10cm寬)", material_key: "wedge", length_cm: 30, qty: 2, cut_angle: "斜率 1:6", note: "1組2片對敲 (5cm厚)" }
      );

      if (slopeDeg > 0) {
        cutList.push({
          part: "頂板止滑阻擋塊 (Cleat 2×4)",
          material: LUMBER_TABLE["2x4"].label,
          material_key: "2x4",
          length_cm: 30,
          qty: 1,
          cut_angle: "90° 平切",
          note: `釘於斜頂板下緣防滑 (8支 16d 塗層梅花釘)`
        });
        fasteners.push({
          component: "斜頂板止滑阻擋塊 (30cm × 1支)",
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: "8 釘雙排梅花交錯 (4+4，距尾端 ≥ 15cm)",
          qty_sets: 1,
          nails_per_set: 8,
          total_nails: 8
        });
      }

      fasteners.push(
        {
          component: "頂部全夾板 (30×30 cm × 2片)",
          nail_type: "8d",
          nail_spec: "8d (Ø3.3×63.5 mm)",
          pattern: "5+8 = 13 釘/片 (頂板5釘梅花 + 立柱8釘雙排)",
          qty_sets: 2,
          nails_per_set: 13,
          total_nails: 26
        },
        {
          component: "底部半夾板 (15×30 cm × 2片)",
          nail_type: "8d",
          nail_spec: "8d (Ø3.3×63.5 mm)",
          pattern: "4+4 = 8 釘/片 (底板4釘 + 立柱4釘)",
          qty_sets: 2,
          nails_per_set: 8,
          total_nails: 16
        },
        {
          component: "楔型木防滑鎖固釘 (Toe-nail)",
          nail_type: "16d_duplex",
          nail_spec: "16d 雙頭釘 (Ø3.8×90 mm)",
          pattern: "楔木側面斜釘入底板",
          qty_sets: 1,
          nails_per_set: 2,
          total_nails: 2
        }
      );

      geometry = {
        type: "v2_single_post",
        H_total: H,
        L_post: L_post,
        L_plate: L_plate,
        L_header: L_header,
        D_lumber: D,
        wedge_cm: W_wedge,
        slope_deg: slopeDeg
      };
    }

    // =========================================================================
    // V3: 雙T型垂直支撐 (Double-T Shore — 雙支撐柱 + 60×30cm 雙夾板 Gusset 連結加固)
    //     符合 FEMA US&R SOG / NFPA 1006 Class 2 Spot Shore：
    //     以兩根外距 60cm (24") 之支撐柱，透過頂部 60×30cm 雙夾板 (5+5+14=24釘)
    //     與中段 (H>180cm) 60×30cm 連結夾板 (8+8=16釘) 橫跨鎖固成高穩定性雙柱點支撐 (無K型對角斜撐)
    // =========================================================================
    else if (shoreId === "v3_double_post") {
      const H = Number(params.height_cm);
      // Double-T 標準兩柱外緣總寬 S_outer = 60 cm (24 in)，與 60×30 cm (24"×12") 雙夾板寬度完全齊平
      const rawS = Number(params.spacing_cm);
      const S = rawS && rawS <= 90 ? rawS : 60;
      const overhangCm = Number(params.overhang_cm) || 15; // FEMA 標準兩端各 15cm (6") 懸突 → 頂底板 90cm (3ft)；亦支援 30cm 懸突 (120cm)
      const slopeDeg = Number(params.slope_deg) || 0;
      const slopeRad = degToRad(slopeDeg);
      // 兩柱中心距 S_center = S - D；外緣跨距 = S
      const S_center = Math.max(D + 10, S - D);
      const slopeRiseCm = round1(S_center * Math.tan(slopeRad));
      const H_tall = round1(H + slopeRiseCm);

      const L_post_short = round1(H - D - D / Math.cos(slopeRad) - W_wedge);
      const L_post_tall = round1(H_tall - D - D / Math.cos(slopeRad) - W_wedge);
      const L_post = L_post_short;
      const L_plate = round1(S + 2 * overhangCm);
      const L_header = slopeDeg > 0 ? round1(S / Math.cos(slopeRad) + 2 * overhangCm) : L_plate;
      tierInfo = getVerticalTierInfo(H_tall);

      const unbracedLen = round1(L_post_tall / tierInfo.tier_count);
      const slopeFactor = Math.max(0.7, Math.cos(slopeRad));
      const doubleTBasePerPost = H_tall <= 244 ? (params.lumber === "6x6" ? 9072 : 3629) : (params.lumber === "6x6" ? 6577 : 2268);
      slenderness = evaluateSlenderness(
        unbracedLen,
        params.lumber,
        2,
        Math.round(doubleTBasePerPost * slopeFactor),
        spFactor
      );

      const gussetW = Math.max(60, S); // 標準 60×30 cm (24"×12") 雙夾板

      formulasUsed.push(
        slopeDeg > 0
          ? `斜樓板傾角 θ = ${slopeDeg}° → 低側高 H_short = ${H} cm、高側高 H_tall = ${H} + ${S_center}×tan(${slopeDeg}°) = ${H_tall} cm；短柱 ${L_post_short} cm / 長柱 ${L_post_tall} cm`
          : `支柱長度 L_post = H_total (${H} cm) - (2 × ${D} cm) - 5 cm (楔型木空間) = ${L_post} cm (左右雙柱共 2 支)`,
        `雙柱外緣間距 S_outer = ${S} cm (中心距 ${S_center} cm、柱間淨距 ${round1(S - 2 * D)} cm)，直接以 ${gussetW}×30 cm 雙夾板 (Double Gusset) 橫跨兩柱連結加固`,
        slopeDeg > 0
          ? `斜頂板長度 L_header = ${S}/cos(${slopeDeg}°) + 2×${overhangCm} = ${L_header} cm；水平底板 L_sole = ${S} + 2×${overhangCm} = ${L_plate} cm`
          : `頂/底板長度 L_plate = 雙柱外距 (${S} cm) + 兩端懸突 (2 × ${overhangCm} cm) = ${L_plate} cm (FEMA 標準 3ft = 90 cm；若採 30cm 懸突則為 ${S + 60} cm)`,
        `中段夾板加固判定：高度 ${H_tall} cm → ${
          tierInfo.midbrace_layers > 0
            ? `超過 180 cm (6 ft)，於雙柱中段橫向加釘 ${tierInfo.midbrace_layers} 層 ${gussetW}×30 cm 連結夾板 (Mid-Brace Gusset，每片 8+8=16 支 8d 釘)，單段有效長 ${unbracedLen} cm`
            : `≤ 180 cm (6 ft)，僅需頂部雙面 ${gussetW}×30 cm 雙夾板 (5+5+14=24 釘) 與底部半夾板即可穩定鎖固`
        }`,
        `細長比檢核 L_eff / D = ${unbracedLen} / ${D} = ${slenderness.slenderness_ratio} (上限 ≤ 25)`
      );

      if (slopeDeg > 15) {
        warnings.push({
          level: "danger",
          text: `樓板傾角 (${slopeDeg}°) 超過 Double-T 點支撐安全上限 (15°)！請切換至「V-07 斜樓板支撐 Type 2 (傾斜柱)」或「V-08 斜樓板支撐 Type 3 (垂直柱)」。`
        });
      } else if (slopeDeg > 0) {
        warnings.push({
          level: "info",
          text: `緩斜樓板連動模式 (θ = ${slopeDeg}°)：Double-T 兩根支柱已自動差額裁切 (${L_post_short} cm / ${L_post_tall} cm)，柱頂斜切 ${slopeDeg}° 並由頂部 ${gussetW}×30cm 雙夾板鎖固！`
        });
      }

      if (H_tall > 180 && tierInfo.midbrace_layers >= 1) {
        warnings.push({
          level: "info",
          text: `FEMA Double-T 中段夾板加固啟動：總高 ${H_tall} cm > 180 cm (6 ft)，已於兩支柱中段配置 ${tierInfo.midbrace_layers} 層「${gussetW}×30 cm 中段連結夾板 (Midpoint Gusset，每片左柱8釘+右柱8釘=16支 8d釘)」防止雙柱挫屈！`
        });
      }
      if (H_tall > 360) {
        warnings.push({
          level: "danger",
          text: `Double-T 支撐總高 (${H_tall} cm) 超過 FEMA 規範上限 360 cm (12 ft)，存在平面外傾倒風險，強制建議改用「V-04 多柱框架箱型支撐 (4柱 K型斜撐塔架，上限 510 cm)」！`
        });
      }
      if (!slenderness.is_safe) {
        warnings.push({
          level: "danger",
          text: `分層後細長比 (${slenderness.slenderness_ratio}) 仍超過 25，請改用 6×6 角材！`
        });
      }

      cutList.push(
        {
          part: "頂板 (Header)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_header,
          qty: 1,
          cut_angle: "90° 平切",
          note: slopeDeg > 0 ? `貼合 ${slopeDeg}° 斜樓板 (兩端懸突 ${overhangCm} cm)` : `兩端各保留 ${overhangCm} cm 懸突`
        },
        {
          part: "底板 (Sole Plate)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_plate,
          qty: 1,
          cut_angle: "90° 平切",
          note: `兩端各保留 ${overhangCm} cm 懸突`
        }
      );

      if (slopeDeg > 0) {
        cutList.push(
          {
            part: "短側垂直支柱 (Short Post)",
            material: mainLumber.label,
            material_key: params.lumber,
            length_cm: L_post_short,
            qty: 1,
            cut_angle: `柱頂斜切 ${slopeDeg}°`,
            note: "低側立柱 (預留 5cm 楔木空間)"
          },
          {
            part: "長側垂直支柱 (Tall Post)",
            material: mainLumber.label,
            material_key: params.lumber,
            length_cm: L_post_tall,
            qty: 1,
            cut_angle: `柱頂斜切 ${slopeDeg}°`,
            note: "高側立柱 (預留 5cm 楔木空間)"
          }
        );
      } else {
        cutList.push({
          part: "垂直支撐柱 (Vertical Posts)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_post,
          qty: 2,
          cut_angle: "90° 平切",
          note: `兩柱外距 ${S} cm 並排，預留 5cm 楔木空間`
        });
      }

      // 頂部 60×30 cm 雙夾板 (Double Gusset — 橫跨兩支撐柱與頂板，正反雙面共 2 片)
      cutList.push({
        part: "頂部雙夾板 (Top Double Gussets)",
        material: "1.8cm 結構夾板",
        material_key: "plywood",
        width_cm: 30,
        length_cm: gussetW,
        qty: 2,
        cut_angle: `${gussetW}×30 cm (24"×12")`,
        note: "正反雙面橫跨兩根支柱與頂板 (每片 5+5+14 = 24支 8d釘)"
      });

      // 中段 60×30 cm 連結夾板 (Midpoint Gusset Brace — 當 H > 180 cm 時橫跨兩支柱中段，正反雙面)
      if (tierInfo.midbrace_layers > 0) {
        cutList.push({
          part: "中段連結雙夾板 (Mid-Brace Gussets)",
          material: "1.8cm 結構夾板",
          material_key: "plywood",
          width_cm: 30,
          length_cm: gussetW,
          qty: tierInfo.midbrace_layers * 2,
          cut_angle: `${gussetW}×30 cm (24"×12")`,
          note: `橫跨連結兩支柱中段防挫屈 (${tierInfo.midbrace_layers} 層 × 正反 2 面，每片左柱8釘+右柱8釘 = 16支 8d釘)`
        });
      }

      cutList.push(
        {
          part: "底部半夾板 (Bottom Half Gussets)",
          material: "1.8cm 結構夾板",
          material_key: "plywood",
          width_cm: 15,
          length_cm: 30,
          qty: 4,
          cut_angle: "15×30 cm (6\"×12\")",
          note: "兩柱底部與底板正反雙面鎖固 (共4片，4+4=8釘/片)"
        },
        {
          part: "對向楔型木 (Opposing Wedges)",
          material: params.lumber === "6x6" ? "6×6 楔木 (15cm寬)" : "4×4 楔木 (10cm寬)",
          material_key: "wedge",
          length_cm: 30,
          qty: 4,
          cut_angle: "斜率 1:6",
          note: "每柱底 1 組 2 片對敲 (共 2 組 4 片)"
        }
      );

      fasteners.push({
        component: `頂部雙夾板 (${gussetW}×30 cm × 2片｜橫跨雙柱與頂板)`,
        nail_type: "8d",
        nail_spec: "8d (Ø3.3×63.5 mm)",
        pattern: "5+5+14 = 24 釘/片 (頂板14釘雙排交錯 + 左柱5釘梅花 + 右柱5釘梅花)",
        qty_sets: 2,
        nails_per_set: 24,
        total_nails: 48
      });

      if (tierInfo.midbrace_layers > 0) {
        const midGussetCount = tierInfo.midbrace_layers * 2;
        fasteners.push({
          component: `中段連結雙夾板 (${gussetW}×30 cm × ${midGussetCount}片｜橫跨雙柱中段)`,
          nail_type: "8d",
          nail_spec: "8d (Ø3.3×63.5 mm)",
          pattern: "8+8 = 16 釘/片 (左柱8釘雙排 + 右柱8釘雙排，連結兩柱防挫屈)",
          qty_sets: midGussetCount,
          nails_per_set: 16,
          total_nails: midGussetCount * 16
        });
      }

      fasteners.push(
        {
          component: "底部半夾板 (15×30 cm × 4片｜鎖固雙柱與底板)",
          nail_type: "8d",
          nail_spec: "8d (Ø3.3×63.5 mm)",
          pattern: "4+4 = 8 釘/片 (底板4釘 + 立柱4釘)",
          qty_sets: 4,
          nails_per_set: 8,
          total_nails: 32
        },
        {
          component: "楔型木防滑鎖固釘 (Toe-nail)",
          nail_type: "16d_duplex",
          nail_spec: "16d 雙頭釘 (Ø3.8×90 mm)",
          pattern: "兩組對向楔木側面斜釘入底板",
          qty_sets: 2,
          nails_per_set: 2,
          total_nails: 4
        }
      );

      geometry = {
        type: "v3_double_post",
        H_total: H,
        H_tall: H_tall,
        S_spacing: S,
        S_center: S_center,
        overhang_cm: overhangCm,
        gusset_w_cm: gussetW,
        L_post: L_post_short,
        L_post_short: L_post_short,
        L_post_tall: L_post_tall,
        L_plate: L_plate,
        L_header: L_header,
        D_lumber: D,
        midbrace_layers: tierInfo.midbrace_layers,
        tier_count: tierInfo.tier_count,
        slope_deg: slopeDeg
      };
    }

    // =========================================================================
    // V4: 多柱框架箱型支撐 (Laced Post / Box Shore — 支援四面 K 型支撐與樓板傾角 slope_deg 連動)
    // =========================================================================
    else if (shoreId === "v4_laced_post") {
      const H = Number(params.height_cm);
      const S = Number(params.spacing_cm);
      const slopeDeg = Number(params.slope_deg) || 0;
      const slopeRad = degToRad(slopeDeg);
      const slopeRiseCm = round1(S * Math.tan(slopeRad));
      const H_tall = round1(H + slopeRiseCm);

      const bracePattern = params.brace_pattern || "k_brace";
      const isXPattern = bracePattern === "x_brace";
      const L_post_short = round1(H - D - D / Math.cos(slopeRad) - W_wedge);
      const L_post_tall = round1(H_tall - D - D / Math.cos(slopeRad) - W_wedge);
      const L_post = L_post_short;
      const L_plate = round1(S + 60);
      const L_header = slopeDeg > 0 ? round1(S / Math.cos(slopeRad) + 60) : L_plate;
      tierInfo = getVerticalTierInfo(H_tall);

      const effectiveMidLayers = Math.max(1, tierInfo.midbrace_layers);
      const effectiveTiers = effectiveMidLayers + 1;
      const unbracedLen = round1(L_post_tall / effectiveTiers);
      const slopeFactor = Math.max(0.7, Math.cos(slopeRad));
      slenderness = evaluateSlenderness(
        unbracedLen,
        params.lumber,
        4,
        Math.round(getFemaPostCapacityKg(unbracedLen, params.lumber) * slopeFactor),
        spFactor
      );

      const L_midbrace = round1(S + 2 * D + 20);
      const segH = round1(((L_post_short + L_post_tall) / 2) / effectiveTiers);
      const L_diagonal = round1(Math.sqrt(Math.pow(S + D, 2) + Math.pow(segH, 2)) + 20);

      formulasUsed.push(
        slopeDeg > 0
          ? `斜樓板傾角 θ = ${slopeDeg}° → 低側 2 柱長 L_short = ${L_post_short} cm、高側 2 柱長 L_tall = ${L_post_tall} cm (高差 ΔH = ${slopeRiseCm} cm)`
          : `4根支柱長度 L_post = H_total (${H} cm) - (2 × ${D} cm) - 5 cm (楔型木空間) = ${L_post} cm`,
        `頂/底板長度：底板 L_sole = ${L_plate} cm；頂板 L_header = ${L_header} cm (兩端各保留 12" / 30 cm 懸突)`,
        isXPattern
          ? `FEMA Laced Post 前後反向 X 型斜撐 (X-Bracing)：配置 ${effectiveMidLayers} 層四面水平中板 + 前後立面反向交叉對角斜撐 (單支長 ${L_diagonal} cm ≤ 225 cm [7'-6"])`
          : `FEMA 箱型 K 型支撐 (K-Brace)：配置 ${effectiveMidLayers} 層四面水平中板 + 上下反向交會於立柱與水平中板節點之 K 型對角斜撐 (單支長 L_kbrace = ${L_diagonal} cm ≤ 225 cm [7'-6"])`,
        `細長比檢核 L_eff / D = ${unbracedLen} / ${D} = ${slenderness.slenderness_ratio} (上限 ≤ 25)`
      );

      if (slopeDeg > 15) {
        warnings.push({
          level: "danger",
          text: `樓板傾角 (${slopeDeg}°) > 15°！箱型支撐於大角度斜板易受側向剪力扭轉，請改用多組並聯之「V-07 斜樓板支撐 Type 2」或「V-08 斜樓板支撐 Type 3」。`
        });
      }

      if (L_diagonal > 225) {
        warnings.push({
          level: "warning",
          text: `FEMA SOG 斜撐長度提示：單支對角斜撐長度 (${L_diagonal} cm) 超過 225 cm (7'-6") 壓桿上限，依 FEMA 規範必須增設水平中板分層或改為雙向 X 型拉桿！`
        });
      }

      if (tierInfo.exceeds_box_max) {
        warnings.push({
          level: "danger",
          text: `危險：總高度 ${H_tall} cm 超過箱型支撐最高安全上限 (510 cm / 17 ft)！禁止單純以木作箱型支撐架設。`
        });
      }

      cutList.push(
        { part: "頂板 (Headers)", material: mainLumber.label, material_key: params.lumber, length_cm: L_header, qty: 2, cut_angle: "90° 平切", note: slopeDeg > 0 ? `貼合 ${slopeDeg}° 斜樓板 (前後兩榀)` : "前後兩榀頂樑 (兩端懸突 30cm)" },
        { part: "底板 (Sole Plates)", material: mainLumber.label, material_key: params.lumber, length_cm: L_plate, qty: 2, cut_angle: "90° 平切", note: "前後兩榀底板 (兩端懸突 30cm)" }
      );

      if (slopeDeg > 0) {
        cutList.push(
          { part: "短側垂直支柱 (Short Posts)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post_short, qty: 2, cut_angle: `柱頂斜切 ${slopeDeg}°`, note: "低側 2 根立柱 (預留 5cm 楔木)" },
          { part: "長側垂直支柱 (Tall Posts)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post_tall, qty: 2, cut_angle: `柱頂斜切 ${slopeDeg}°`, note: "高側 2 根立柱 (預留 5cm 楔木)" }
        );
      } else {
        cutList.push(
          { part: "垂直支柱 (Posts)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post, qty: 4, cut_angle: "90° 平切", note: "四隅立柱 (預留 5cm 楔木)" }
        );
      }

      cutList.push(
        { part: "四面水平中板 (Horizontal Lacing)", material: braceLumber.label, material_key: params.brace_lumber, length_cm: L_midbrace, qty: effectiveMidLayers * 4, cut_angle: "90° 平切", note: `${effectiveMidLayers} 層 × 4 個立面 (每端 ${braceLumber.end_nails_16d} 釘)` },
        {
          part: isXPattern ? "四面交叉對角斜撐 (X-Brace Diagonals)" : "四面 K 型對角斜撐 (K-Brace Diagonals)",
          material: braceLumber.label,
          material_key: params.brace_lumber,
          length_cm: L_diagonal,
          qty: effectiveTiers * 4,
          cut_angle: "依對角斜角修齊",
          note: isXPattern
            ? `前後對向立面斜撐反向釘設形成視覺 X 型 (${effectiveTiers} 分層 × 4 立面，每端 ${braceLumber.end_nails_16d} 釘)`
            : `上下斜撐反向交會於立柱與水平中板節點形成 K 字型 (${effectiveTiers} 分層 × 4 立面，每端 ${braceLumber.end_nails_16d} 釘)`
        },
        { part: "頂部全夾板 (Full Gussets)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 30, length_cm: 30, qty: 8, cut_angle: "30×30 cm", note: "4柱頂部內外雙面 (5+8=13釘/片)" },
        { part: "底部半夾板 (Half Gussets)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 15, length_cm: 30, qty: 8, cut_angle: "15×30 cm", note: "4柱底部固定 (4+4=8釘/片)" },
        { part: "對向楔型木 (Wedges)", material: wedgeMatLabel, material_key: "wedge", length_cm: 30, qty: 8, cut_angle: "斜率 1:6", note: "4柱底部各1組 (共8片)" }
      );

      const endNails = braceLumber.end_nails_16d;
      const laceQty = effectiveMidLayers * 4;
      const diagQty = effectiveTiers * 4;
      fasteners.push(
        {
          component: "頂部全夾板 (30×30 cm × 8片)",
          nail_type: "8d",
          nail_spec: "8d (Ø3.3×63.5 mm)",
          pattern: "5+8 = 13 釘/片 (橫板5釘梅花 + 立柱8釘雙排)",
          qty_sets: 8,
          nails_per_set: 13,
          total_nails: 104
        },
        {
          component: "底部半夾板 (15×30 cm × 8片)",
          nail_type: "8d",
          nail_spec: "8d (Ø3.3×63.5 mm)",
          pattern: "4+4 = 8 釘/片 (底板4釘 + 立柱4釘)",
          qty_sets: 8,
          nails_per_set: 8,
          total_nails: 64
        },
        {
          component: `四面水平中板 (${braceLumber.label} × ${laceQty}支)`,
          nail_type: "16d",
          nail_spec: "16d (Ø3.8×90 mm)",
          pattern: `兩端各 ${endNails} 釘`,
          qty_sets: laceQty,
          nails_per_set: endNails * 2,
          total_nails: laceQty * endNails * 2
        },
        {
          component: `${isXPattern ? "四面交叉對角斜撐 (X-Brace)" : "四面 K 型對角斜撐 (K-Brace)"} (${braceLumber.label} × ${diagQty}支)`,
          nail_type: "16d",
          nail_spec: "16d (Ø3.8×90 mm)",
          pattern: isXPattern
            ? `兩端各 ${endNails} 釘 (前後對向立面反向形成 X 型)`
            : `兩端各 ${endNails} 釘 (於水平中板節點交會成 K 型)`,
          qty_sets: diagQty,
          nails_per_set: endNails * 2,
          total_nails: diagQty * endNails * 2
        },
        {
          component: "四柱對向楔型木鎖固釘 (Keeper Nails)",
          nail_type: "16d_duplex",
          nail_spec: "16d 雙頭釘 (ASTM F1667)",
          pattern: "每組對向楔木 2 支雙頭釘鎖固於底板防震脫",
          qty_sets: 4,
          nails_per_set: 2,
          total_nails: 8
        }
      );

      geometry = {
        type: "v4_laced_post",
        H_total: H,
        H_tall: H_tall,
        S_spacing: S,
        L_post: L_post_short,
        L_post_short: L_post_short,
        L_post_tall: L_post_tall,
        L_plate: L_plate,
        L_header: L_header,
        L_diagonal: L_diagonal,
        D_lumber: D,
        brace_width_cm: braceLumber.width_cm,
        brace_end_nails: endNails,
        midbrace_layers: effectiveMidLayers,
        tier_count: effectiveTiers,
        brace_pattern: bracePattern,
        slope_deg: slopeDeg
      };
    }

    // =========================================================================
    // V5: 井字型枕木堆疊支撐 (Box Cribbing)
    //     規範核心：
    //     1. 標準楔形木具備固定規格：長 30 cm × 寬 10 cm × 尾端厚 5 cm (斜率 1:6 ≈ 9.5°)。
    //     2. 同一層交點嚴禁超過 2 個堆疊物 (1 根 10cm 枕木 + 1 塊 5cm 標準楔形木)，故單層最多墊高 +5 cm (約 +3.2°)。
    //     3. 面對斜樓板 (≤15°) 時，底層保持水平 0°，往上於 K = ceil(ΔH / 5cm) 個層間高側各夾入 1 塊相同規格之 30×10×5cm 標準楔形木
    //        (最後 1 塊依剩餘高差控制 1:6 推入深度)，逐層累加斜率使頂層剛好平貼抵到斜樓板！
    // =========================================================================
    else if (shoreId === "v5_box_cribbing") {
      const H = Number(params.height_cm);
      const L_crib = Number(params.crib_length_cm) || 120;
      const mPerLayer = Number(params.members_per_layer) || 2; // 2 (2×2=4交點) 或 3 (3×3=9交點)
      const slopeDeg = Number(params.slope_deg) || 0;
      const slopeRad = degToRad(slopeDeg);

      const N_points = mPerLayer * mPerLayer; // 4 或 9 交點
      const A_single = mainLumber.area_cm2; // 100 cm² (4×4) 或 225 cm² (6×6)
      const P_stress = mainLumber.crib_bearing_stress_kg_cm2;
      const baseCapacityKg = Math.round(A_single * N_points * P_stress);

      // 標準楔形木固定規格 (30 cm 長 × 10/15 cm 寬 × 5 cm 尾端厚，斜率 1:6)
      const WEDGE_LEN_CM = 30;
      const WEDGE_MAX_H_CM = 5.0;
      const overhangEachSide = 10; // 每邊懸突 ≥ 10 cm
      // 低側與高側交點中心跨距 (120 - 2×10 - 10 = 90 cm)
      const bearingSpanCm = round1(L_crib - 2 * overhangEachSide - D);
      const effectiveSpan = round1(L_crib - 2 * overhangEachSide - 2 * D);
      const slopeDropCm = round1(bearingSpanCm * Math.tan(slopeRad));
      const H_high = round1(H + slopeDropCm);

      // 單塊標準 5cm 楔形木全推入時，單層固定增加之斜率 Δθ_step = arctan(5 / bearingSpanCm)
      const singleWedgeStepDeg = round1(radToDeg(Math.atan(WEDGE_MAX_H_CM / bearingSpanCm)));

      // 井字堆疊總層數：由於橫向枕木 ([☒]) 與縱向枕木 (═══════) 正交交錯，
      // 若在橫向枕木下放楔木、又在縱向枕木下放楔木，同一橫向夾層會出現「2 個楔形木 + 1 個枕木 = 3 個堆疊物」！
      // 故嚴格規定：橫向枕木 ([☒]) 必須直接平貼於下方縱向枕木上（不放楔木），
      // 僅能於「縱向枕木層 (isLongitudinal)」下方（即橫向枕木頂面）放入 1 塊標準楔形木，確保每一夾層嚴格為「1 個枕木 + 1 個楔形木 = 2 個堆疊物」！
      const numLayers = Math.max(3, Math.floor(H / D));
      const longitudinalIndices = [];
      for (let i = 0; i < numLayers; i++) {
        if ((numLayers - 1 - i) % 2 === 0) {
          longitudinalIndices.push(i);
        }
      }
      const maxTransitions = longitudinalIndices.length; // 每個正交夾層最多 1 塊標準楔木 (共 ceil(numLayers / 2) 個可用層位)

      // 計算需要幾個正交夾層放入「標準 30×10×5cm 楔形木」(每夾層高側最多 1 橫向枕木 + 1 標準楔木 = 2 個堆疊物)
      const requiredWedgeLayers = slopeDeg > 0 ? Math.max(1, Math.ceil(slopeDropCm / WEDGE_MAX_H_CM)) : 0;
      const activeWedgeLayers = Math.min(maxTransitions, requiredWedgeLayers);
      const fullWedgeLayers = slopeDeg > 0 ? Math.min(activeWedgeLayers, Math.floor(slopeDropCm / WEDGE_MAX_H_CM)) : 0;
      const partialWedgeRiseCm =
        slopeDeg > 0
          ? round1(Math.min(WEDGE_MAX_H_CM, Math.max(0, slopeDropCm - fullWedgeLayers * WEDGE_MAX_H_CM)))
          : 0;
      const partialWedgeInsertCm = round1(partialWedgeRiseCm * 6); // 1:6 斜率 → 推入深度 = 6 × 有效厚度
      const maxAchievableDropCm = round1(maxTransitions * WEDGE_MAX_H_CM);
      const maxAchievableDeg = round1(radToDeg(Math.atan(maxAchievableDropCm / bearingSpanCm)));
      const isLayerCountSufficient = requiredWedgeLayers <= maxTransitions;

      // 取上方 activeWedgeLayers 個「縱向枕木層」作為加楔層 (橫向枕木層絕不重複加楔，避免同一夾層出現 2 楔木 + 1 枕木)
      const activeLongitudinalSet = new Map();
      const chosenLongitudinal = longitudinalIndices.slice(longitudinalIndices.length - activeWedgeLayers);
      chosenLongitudinal.forEach((layerIdx, wIdx) => {
        activeLongitudinalSet.set(layerIdx, wIdx);
      });
      const wedgedLayerNumbers = chosenLongitudinal.map((idx) => idx + 1);

      // 建立每一層 (0 .. numLayers-1) 的真實累積高差與該層楔木推入狀態
      const layerWedgeSchedule = [];
      let cumulativeRiseCm = 0;
      for (let i = 0; i < numLayers; i++) {
        let wedgeEngageCm = 0;
        if (slopeDeg > 0 && activeLongitudinalSet.has(i)) {
          const wIdx = activeLongitudinalSet.get(i);
          if (wIdx < fullWedgeLayers) {
            wedgeEngageCm = WEDGE_MAX_H_CM; // 標準 5cm 楔木 100% 全推入 (30cm)
          } else if (partialWedgeRiseCm > 0.1) {
            wedgeEngageCm = partialWedgeRiseCm; // 標準 5cm 楔木部分推入 (推入 6×h cm，尾端 5cm 厚頭外露)
          } else {
            wedgeEngageCm = WEDGE_MAX_H_CM;
          }
        }
        cumulativeRiseCm = round1(cumulativeRiseCm + wedgeEngageCm);
        const layerAngleDeg = round1(radToDeg(Math.atan(cumulativeRiseCm / bearingSpanCm)));
        layerWedgeSchedule.push({
          layer_index: i,
          is_longitudinal: (numLayers - 1 - i) % 2 === 0,
          has_wedge: wedgeEngageCm > 0,
          wedge_engage_h_cm: wedgeEngageCm,
          wedge_insert_len_cm: round1(wedgeEngageCm * 6),
          cumulative_rise_cm: cumulativeRiseCm,
          layer_angle_deg: layerAngleDeg
        });
      }

      // 斜率對承載力影響：θ = 0° 為 100%；0° < θ ≤ 15° 依 cos²(θ) 折減垂直承重；θ > 15° 大幅滑移折減並報警
      const slopeLoadFactor =
        slopeDeg === 0
          ? 1.0
          : slopeDeg <= 15
          ? Math.pow(Math.cos(slopeRad), 2)
          : Math.max(0.4, Math.pow(Math.cos(slopeRad), 3) * 0.7);
      const capacityKg = Math.round(baseCapacityKg * slopeLoadFactor * spFactor);
      const capacityLbs = Math.round(capacityKg * 2.20462);

      const totalTimbers = numLayers * mPerLayer;
      const interLayerWedgeQty = slopeDeg > 0 ? activeWedgeLayers * mPerLayer : N_points * 2;

      formulasUsed.push(
        `基準耐壓公式 L_0 = A (${A_single} cm²) × N (${N_points} 交點) × P (${round1(P_stress)} kg/cm²) = ${baseCapacityKg.toLocaleString()} kg`,
        `標準楔形木固定規格：長 ${WEDGE_LEN_CM} cm × 寬 ${D} cm × 尾端厚 ${WEDGE_MAX_H_CM} cm (斜率 1:6)；因正交橫向枕木 ([☒]) 夾層嚴禁超過 2 個堆疊物 (1 根橫向枕木 + 1 塊標準楔木)，故僅於縱向枕木層加楔，每夾層最多墊高 +${WEDGE_MAX_H_CM} cm (+${singleWedgeStepDeg}°)`,
        slopeDeg > 0
          ? `同規格楔木調斜計算 (θ = ${slopeDeg}°)：高低側跨距 ${bearingSpanCm} cm 需總高差 ΔH = ${slopeDropCm} cm → 於第 ${wedgedLayerNumbers.join("、")} 層縱向枕木下方各夾入 1 塊標準 5cm 楔木 (${
              fullWedgeLayers > 0 ? `${fullWedgeLayers} 處全推入 30cm [+${fullWedgeLayers * 5}cm]` : ""
            }${
              partialWedgeRiseCm > 0.1
                ? `${fullWedgeLayers > 0 ? " + " : ""}頂層推入 ${partialWedgeInsertCm}cm [+${partialWedgeRiseCm}cm，尾端 5cm 厚頭外露]`
                : ""
            })，橫向枕木層直接平貼不重複放楔木！`
          : `水平樓板 (θ = 0°)：共 ${numLayers} 層 0° 水平交錯堆疊，頂層交點以 1 組 (2片) 30×${D}×5 cm 對向楔型木迫緊抵住樓板`
      );

      if (!isLayerCountSufficient) {
        const minNeededLayers = requiredWedgeLayers * 2 - 1;
        warnings.push({
          level: "danger",
          text: `層數不足物理警告：單塊標準楔形木固定厚 5 cm，且同一正交夾層不得超過 2 個堆疊物（1 橫向枕木 + 1 標準楔木，絕不可上下夾 2 塊楔木）！目前總高 ${H} cm (${numLayers} 層) 僅有 ${maxTransitions} 個縱向夾層可放楔木，最高只能達到 ${maxAchievableDeg}° (+${maxAchievableDropCm} cm)；要達到 ${slopeDeg}° (+${slopeDropCm} cm) 至少需 ${minNeededLayers} 層 (H ≥ ${minNeededLayers * D} cm)！`
        });
      }
      if (H > 120 || H_high > 135) {
        warnings.push({
          level: "danger",
          text: `井字型堆疊高度 (低側 ${H} cm / 高側 ${H_high} cm) 超過 120 cm (4 ft) 規範安全上限！高寬比過大極易發生傾覆。`
        });
      }
      if (slopeDeg > 15) {
        warnings.push({
          level: "danger",
          text: `樓板傾角 (${slopeDeg}°) 超過井字型枕木堆疊上限 (15°)！高差達 ${slopeDropCm} cm 極易滑脫，請改用「V-07 斜樓板支撐 Type 2」或「V-08 斜樓板支撐 Type 3」。`
        });
      } else if (slopeDeg > 0 && isLayerCountSufficient) {
        warnings.push({
          level: "info",
          text: `嚴守「同一層 ≤ 2 個堆疊物」規範：橫向枕木 ([☒]) 直接平貼於下方縱向枕木上（不放楔木），僅於第 ${wedgedLayerNumbers.join("、")} 層縱向枕木下方各放入 1 塊 30×${D}×5 cm 標準楔形木（每夾層 = 1 橫向枕木 + 1 標準楔木 = 2 個堆疊物），逐層累加 +${singleWedgeStepDeg}° 剛好抵到 ${slopeDeg}° 斜樓板！`
        });
      }

      slenderness = {
        unbraced_length_cm: H_high,
        lumber_depth_cm: L_crib - 20,
        slenderness_ratio: round1(H_high / (L_crib - 20)),
        max_ratio: 1.0,
        is_safe: H <= 120 && slopeDeg <= 15 && isLayerCountSufficient,
        buckling_factor: round1(slopeLoadFactor * 100),
        allowable_load_kg: capacityKg,
        allowable_load_lbs: capacityLbs
      };

      cutList.push({
        part: `井字型堆疊主枕木 (${mPerLayer}×${mPerLayer} 交錯堆疊)`,
        material: mainLumber.label,
        material_key: params.lumber,
        length_cm: L_crib,
        qty: totalTimbers,
        cut_angle: "90° 平切 (免釘)",
        note:
          slopeDeg > 0
            ? `共 ${numLayers} 層 × 每層 ${mPerLayer} 支（橫向枕木平貼不加楔，僅於第 ${wedgedLayerNumbers.join("、")} 層縱向枕木下各夾 1 塊標準 5cm 楔木）`
            : `共 ${numLayers} 層 × 每層 ${mPerLayer} 支，每端懸突 ≥ 10 cm`
      });

      if (slopeDeg > 0) {
        cutList.push({
          part: `標準規格調斜楔形木 (Standard 1:6 Slope Wedges)`,
          material: params.lumber === "6x6" ? "6×6 標準楔木 (30×15×5 cm)" : "4×4 標準楔木 (30×10×5 cm)",
          material_key: "wedge",
          length_cm: WEDGE_LEN_CM,
          qty: interLayerWedgeQty,
          cut_angle: `固定規格：長 30 × 寬 ${D} × 尾端厚 5 cm (斜率 1:6)`,
          note: `配置於第 ${wedgedLayerNumbers.join("、")} 層縱向枕木高側交點（${
            fullWedgeLayers > 0 ? `${fullWedgeLayers} 處全推入墊高 5cm` : ""
          }${
            partialWedgeRiseCm > 0.1
              ? `${fullWedgeLayers > 0 ? "、" : ""}頂層推入 ${partialWedgeInsertCm}cm 墊高 ${partialWedgeRiseCm}cm`
              : ""
          }，每夾層 = 1 枕木 + 1 楔木 ≤ 2 個堆疊物）`
        });
      } else {
        cutList.push({
          part: "頂層迫緊對向楔型木 (Top Opposing Wedges)",
          material: params.lumber === "6x6" ? "6×6 標準楔木 (30×15×5 cm)" : "4×4 標準楔木 (30×10×5 cm)",
          material_key: "wedge",
          length_cm: WEDGE_LEN_CM,
          qty: interLayerWedgeQty,
          cut_angle: `固定規格：長 30 × 寬 ${D} × 尾端厚 5 cm (斜率 1:6)`,
          note: `於頂層 ${N_points} 個交點各置 1 組 2 片對敲迫緊（同一層 ≤ 2 個堆疊物）`
        });
      }

      geometry = {
        type: "v5_box_cribbing",
        H_total: H,
        H_high: H_high,
        slope_drop_cm: slopeDropCm,
        bearing_span_cm: bearingSpanCm,
        wedge_len_cm: WEDGE_LEN_CM,
        wedge_max_h_cm: WEDGE_MAX_H_CM,
        single_wedge_step_deg: singleWedgeStepDeg,
        required_wedge_layers: requiredWedgeLayers,
        active_wedge_layers: activeWedgeLayers,
        wedged_layer_numbers: wedgedLayerNumbers,
        full_wedge_layers: fullWedgeLayers,
        partial_wedge_rise_cm: partialWedgeRiseCm,
        partial_wedge_insert_cm: partialWedgeInsertCm,
        layer_wedge_schedule: layerWedgeSchedule,
        per_layer_deg: singleWedgeStepDeg,
        L_crib: L_crib,
        D_lumber: D,
        members_per_layer: mPerLayer,
        num_layers: numLayers,
        contact_points: N_points,
        overhang_cm: overhangEachSide,
        effective_span_cm: effectiveSpan,
        slope_deg: slopeDeg
      };
    }

    // =========================================================================
    // V6 / V7 / V8: 斜樓板支撐 Type 1 / Type 2 (傾斜柱) / Type 3 (垂直柱)
    // =========================================================================
    else if (
      shoreId === "v6_sloped_type1" ||
      shoreId === "v7_sloped_type2" ||
      shoreId === "v8_sloped_type3"
    ) {
      const H_short = Number(params.height_short_cm || params.height_cm || 180);
      const S = Number(params.spacing_cm) || 120;
      const thetaDeg = Number(params.slope_deg) || 20;
      const thetaRad = degToRad(thetaDeg);

      const isType1 = shoreId === "v6_sloped_type1";
      const isType2 = shoreId === "v7_sloped_type2"; // 傾斜柱 (垂直於斜樓板，無楔型木)
      const isType3 = shoreId === "v8_sloped_type3"; // 垂直柱 (垂直於水平地面)

      let L_header, L_sole, L_post_short, L_post_tall, H_tall;
      const cleatLen = 60;
      const cleatNails = CLEAT_NAILS[cleatLen];

      if (isType2) {
        // Type 2 (傾斜柱，柱與斜樓板呈90°，頂邊兩端懸突 30cm，底邊短柱側 30cm + 長柱側 ≥ 75cm，無楔型木)
        L_header = round1(S + 60);
        L_sole = round1(S / Math.cos(thetaRad) + 30 + 75);
        L_post_short = round1(H_short - 2 * D);
        L_post_tall = round1(L_post_short + S * Math.tan(thetaRad));
        H_tall = round1(H_short + S * Math.tan(thetaRad));

        formulasUsed.push(
          `[Type 2 傾斜柱] 頂板長度 L_header = S (${S} cm) + 60 cm (頂邊兩端各懸突 30 cm) = ${L_header} cm`,
          `[Type 2 傾斜柱] 底板長度 L_sole = S / cos(${thetaDeg}°) + 30 cm (短邊) + 75 cm (長柱側保留 ≥ 75 cm) = ${L_sole} cm`,
          `[Type 2 無楔型木] 短柱 L_short = ${L_post_short} cm；長柱 L_tall = L_short + S × tan(${thetaDeg}°) = ${L_post_tall} cm`
        );
      } else if (isType3) {
        // Type 3 (垂直柱，頂邊短邊 ≥ 30cm、長邊 ≥ 75cm，底邊兩端保留 30cm，有楔型木)
        L_header = round1(S / Math.cos(thetaRad) + 30 + 75);
        L_sole = round1(S + 60);
        H_tall = round1(H_short + S * Math.tan(thetaRad));
        const verticalHeaderAllowance = round1(D / Math.cos(thetaRad));
        L_post_short = round1(H_short - D - verticalHeaderAllowance - W_wedge);
        L_post_tall = round1(H_tall - D - verticalHeaderAllowance - W_wedge);

        formulasUsed.push(
          `[Type 3 垂直柱] 頂板長度 L_header = S / cos(${thetaDeg}°) + 30 cm (短邊 ≥ 30cm) + 75 cm (長邊 ≥ 75cm) = ${L_header} cm`,
          `[Type 3 垂直柱] 底板長度 L_sole = S (${S} cm) + 60 cm (底邊兩端各保留 30 cm) = ${L_sole} cm`,
          `[Type 3 含楔木] 短柱 L_short = ${L_post_short} cm；長柱 L_tall = ${L_post_tall} cm (已扣除 5 cm 楔型木與斜頂板投影)`
        );
      } else {
        // Type 1 (Perpendicular Type 1 — 柱垂直於斜板 90°，無連續底板，嵌入土壤承壓溝槽，無楔型木)
        L_header = round1(S + 60);
        L_sole = 0; // 無連續底板
        L_post_short = round1(H_short - D);
        L_post_tall = round1(L_post_short + S * Math.tan(thetaRad));
        H_tall = round1(H_short + S * Math.tan(thetaRad));

        formulasUsed.push(
          `[Type 1 正交土壤承壓] 頂板 L_header = S (${S} cm) + 60 cm (兩端各懸突 30 cm / 12\") = ${L_header} cm`,
          `[Type 1 無連續底板] 支柱與斜板呈 90° 正交：短柱 L_short = ${L_post_short} cm；長柱 L_tall = ${L_post_tall} cm（底端直接嵌入泥土垂直承壓槽，無 Sole Plate 與楔木）`,
          `[FEMA 實務提醒] Type 1 僅限泥土／軟土地面；都市水泥硬鋪面請改用 Type 2 (V-07) 或 Type 3 (V-08)`
        );
      }

      if (isType1) {
        warnings.push({
          level: "warning",
          text: `FEMA Type 1 限制：本構型「無連續底板」，僅適用於可開挖垂直承壓溝槽之泥土地面；若現場為混凝土／柏油硬鋪面，請切換至「Type 2 (V-07)」或「Type 3 (V-08)」！`
        });
      }
      if (thetaDeg < 5 || thetaDeg > 45) {
        warnings.push({
          level: "danger",
          text: `斜樓板角度 (${thetaDeg}°) 超出 5°~45° 規範作業範圍（> 45° 須改依 Raker 外牆斜撐原則設計）！`
        });
      }
      if (isType2) {
        warnings.push({
          level: "info",
          text: `Type 2 (傾斜柱 / 鉸接斜板) 規定：支柱正交斜板、底邊長柱側保留 ≥ 75 cm (30") 設 60 cm 擋塊與錨定，且「嚴禁使用楔型木」；實務須成對雙排 (Pair) 構築成 Class 3 系統！`
        });
      }
      if (isType3) {
        warnings.push({
          level: "info",
          text: `Type 3 (鉛垂柱 / 斷裂易滑移斜板) 規定：支柱鉛垂地面、頂板長柱側保留 ≥ 75 cm (30") 設擋塊與膨脹錨栓固定於斜板底面，實務須成對雙排 (Pair) 構築成 Class 3 系統！`
        });
      }

      tierInfo = getVerticalTierInfo(H_tall);
      const unbraced = round1(L_post_tall / tierInfo.tier_count);
      const slopeFactor = Math.max(0.65, Math.cos(thetaRad));
      slenderness = evaluateSlenderness(
        unbraced,
        params.lumber,
        2,
        Math.round(getFemaPostCapacityKg(unbraced, params.lumber) * slopeFactor),
        spFactor
      );

      const L_diagonal = round1(Math.sqrt(Math.pow(S + 20, 2) + Math.pow((L_post_short + L_post_tall) / 2, 2)));
      const L_horiz_brace = round1((isType2 || isType1 ? S / Math.cos(thetaRad) : S) + 2 * D + 15);

      cutList.push(
        { part: "斜樓板頂板 (Header)", material: mainLumber.label, material_key: params.lumber, length_cm: L_header, qty: 1, cut_angle: "90° 平切", note: isType3 ? "短邊懸突30cm / 長邊懸突75cm (頂板錨定)" : "兩端各懸突 30 cm (12\")" }
      );
      if (isType1) {
        cutList.push({
          part: "獨立土壤承壓墊板 (Earth Bearing Pads)",
          material: "1.8cm 結構夾板 / 枕木墊片",
          material_key: "plywood",
          width_cm: 45,
          length_cm: 45,
          qty: 2,
          cut_angle: "45×45 cm",
          note: "嵌入泥土垂直承壓槽底部（Type 1 無連續水平底板）"
        });
      } else {
        cutList.push({
          part: "水平底板 (Sole Plate)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_sole,
          qty: 1,
          cut_angle: "90° 平切",
          note: isType2 ? "短邊30cm / 長柱側保留≥75cm (30\")" : "兩端各保留 30 cm (12\")"
        });
      }
      cutList.push(
        { part: "短側支柱 (Short Post)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post_short, qty: 1, cut_angle: isType1 ? "柱底平切入土槽" : isType2 ? `柱底切 ${thetaDeg}°` : `柱頂切 ${thetaDeg}°`, note: isType1 ? "垂直於斜板 (嵌入土槽/無楔木)" : isType2 ? "垂直於斜樓板 (無楔木)" : "鉛垂立柱 (含5cm楔木)" },
        { part: "長側支柱 (Tall Post)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post_tall, qty: 1, cut_angle: isType1 ? "柱底平切入土槽" : isType2 ? `柱底切 ${thetaDeg}°` : `柱頂切 ${thetaDeg}°`, note: isType1 ? "垂直於斜板 (嵌入土槽/無楔木)" : isType2 ? "垂直於斜樓板 (無楔木)" : "鉛垂立柱 (含5cm楔木)" },
        { part: "止滑阻擋塊 (Cleats 5×10cm)", material: LUMBER_TABLE["2x4"].label, material_key: "2x4", length_cm: cleatLen, qty: 2, cut_angle: "90° 平切", note: isType1 ? "頂板兩側定位強化 (各14釘)" : isType2 ? "柱底長短側防滑鎖固 (各14釘)" : "頂板下緣抵抗斜向剪力 (各14釘)" },
        { part: "對角斜撐 (Diagonal Braces)", material: braceLumber.label, material_key: params.brace_lumber, length_cm: L_diagonal, qty: 2, cut_angle: "依對角修齊", note: `正反雙面斜撐 (每端 ${braceLumber.end_nails_16d} 釘)` },
        { part: "長柱水平連板 (Horizontal Mid-Braces)", material: braceLumber.label, material_key: params.brace_lumber, length_cm: L_horiz_brace, qty: 2, cut_angle: "90° 平切", note: `由短柱連至長柱中段防挫屈 (正反雙面，每端 ${braceLumber.end_nails_16d} 釘)` },
        { part: "全夾板 (Full Gussets)", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 30, length_cm: 30, qty: isType1 ? 4 : 8, cut_angle: "30×30 cm", note: isType1 ? "頂部節點雙面全夾板鎖固 (8+5=13釘/片)" : "頂底節點雙面全夾板鎖固 (8+5=13釘/片)" }
      );

      if (isType3) {
        cutList.push({
          part: "對向楔型木 (Wedges)",
          material: wedgeMatLabel,
          material_key: "wedge",
          length_cm: 30,
          qty: 4,
          cut_angle: "斜率 1:6",
          note: "兩柱底部各 1 組 (Type 1 / Type 2 不用楔木)"
        });
        fasteners.push({
          component: "柱底對向楔型木鎖固釘 (Keeper Nails)",
          nail_type: "16d_duplex",
          nail_spec: "16d 雙頭釘 (ASTM F1667)",
          pattern: "兩組對向楔木各 2 支雙頭釘鎖固",
          qty_sets: 2,
          nails_per_set: 2,
          total_nails: 4
        });
      }

      const slopedGussetQty = isType1 ? 4 : 8;
      fasteners.push(
        {
          component: `${isType1 ? "頂部節點" : "頂底節點"}全夾板 (30×30 cm × ${slopedGussetQty}片)`,
          nail_type: "8d",
          nail_spec: "8d (Ø3.33×63.5 mm)",
          pattern: "8+5 = 13 釘/片 (滿邊 3-2-3 八釘 + 柱側 5 釘梅花)",
          qty_sets: slopedGussetQty,
          nails_per_set: 13,
          total_nails: slopedGussetQty * 13
        },
        {
          component: `止滑阻擋塊 (2×4 長 ${cleatLen} cm × 2支)`,
          nail_type: "16d",
          nail_spec: "16d (Ø3.8×90 mm 梅花釘)",
          pattern: `距尾端 ≥ 15cm、釘距 ≤ 5cm (${cleatNails} 釘/支雙排交錯)`,
          qty_sets: 2,
          nails_per_set: cleatNails,
          total_nails: cleatNails * 2
        },
        {
          component: `對角斜撐與水平連板 (${braceLumber.label} × 4支)`,
          nail_type: "16d",
          nail_spec: "16d (Ø3.8×90 mm)",
          pattern: `兩端各 ${braceLumber.end_nails_16d} 釘`,
          qty_sets: 4,
          nails_per_set: braceLumber.end_nails_16d * 2,
          total_nails: braceLumber.end_nails_16d * 8
        }
      );

      geometry = {
        type: shoreId,
        H_short: H_short,
        H_tall: H_tall,
        S_spacing: S,
        slope_deg: thetaDeg,
        L_header: L_header,
        L_sole: L_sole,
        L_post_short: L_post_short,
        L_post_tall: L_post_tall,
        L_diagonal: L_diagonal,
        L_horiz_brace: L_horiz_brace,
        D_lumber: D,
        brace_end_nails: braceLumber.end_nails_16d,
        use_wedges: isType3
      };
    }

    // =========================================================================
    // V9: 門窗開口垂直支撐 (Window / Door Opening Shore — FEMA SOG 核對校正)
    //     4×4 系統額定 2,000 lbs (907 kg) / 最大寬 10 ft (305 cm)
    //     6×6 系統額定 6,000 lbs (2,722 kg) / 最大寬 16 ft (488 cm)
    // =========================================================================
    else if (shoreId === "v9_window_door") {
      const H = Number(params.height_cm) || 210;
      const W = Number(params.width_cm) || 100;
      const L_beam = round1(W - W_wedge);
      const L_post = round1(H - 2 * D - W_wedge);
      const L_prefab_w = round1(W - 3.8);
      const L_prefab_h = round1(H - 3.8);
      const cleatLen = W >= 120 ? 60 : 45;
      const cleatNails = CLEAT_NAILS[cleatLen];

      // 依 FEMA SOG / DHS BIPS 08 門窗開口額定載重 (非純雙柱軸壓！)
      const doorRatedTotalKg = params.lumber === "6x6" ? 2722 : 907;
      const maxWidthCm = params.lumber === "6x6" ? 488 : 305;
      slenderness = evaluateSlenderness(L_post, params.lumber, 1, doorRatedTotalKg, spFactor);

      formulasUsed.push(
        `[FEMA SOG 核對載重] 門窗支撐頂樑受彎且為楔木側向迫緊：${params.lumber === "6x6" ? "6×6 額定 6,000 lbs (2,722 kg)" : "4×4 額定 2,000 lbs (907 kg)"} × 樹種係數 ${spFactor} = ${slenderness.allowable_load_kg.toLocaleString()} kg`,
        `現場構築式 (BIP)：頂樑/底檻 L_beam = W (${W} cm) - 5 cm = ${L_beam} cm；左右立柱 L_post = H (${H} cm) - 2×${D} - 5 = ${L_post} cm`,
        `預製式 (Prefabricated) 安全區預組外框：總寬 ${L_prefab_w} cm × 總高 ${L_prefab_h} cm（長寬各較淨開口縮減 3.8 cm / 1.5"）`,
        `節點優先採 15×30 cm 半結合板 (4+4=8支 8d 釘) 減少危險區震動，輔以 ${cleatLen} cm 阻擋塊 (${cleatNails} 支 16d 塗層釘) 與雙頭釘鎖楔`
      );

      if (W > maxWidthCm) {
        warnings.push({
          level: "danger",
          text: `開口寬度 (${W} cm) 超過 FEMA SOG ${params.lumber} 門窗支撐上限 (${maxWidthCm} cm)！請升級 6×6 或由結構技師 (StS) 設計多柱支撐。`
        });
      }
      if (H > 244 && params.lumber === "4x4") {
        warnings.push({
          level: "warning",
          text: `4×4 門窗立柱高 (${H} cm) 超過 244 cm (8 ft) 建議基準，須注意立柱挫屈並視需要改用 6×6 或加設水平中撐。`
        });
      }

      cutList.push(
        { part: "頂樑 (Header)", material: mainLumber.label, material_key: params.lumber, length_cm: L_beam, qty: 1, cut_angle: "90° 平切", note: "一端配對向楔木迫緊 (受彎構件)" },
        { part: "底檻 (Sill)", material: mainLumber.label, material_key: params.lumber, length_cm: L_beam, qty: 1, cut_angle: "90° 平切", note: "一端配對向楔木迫緊" },
        { part: "左右立柱 (Posts)", material: mainLumber.label, material_key: params.lumber, length_cm: L_post, qty: 2, cut_angle: "90° 平切", note: "立於底檻，頂緊頂樑" },
        { part: "內側限位阻擋塊 (Cleats 5×10cm)", material: LUMBER_TABLE["2x4"].label, material_key: "2x4", length_cm: cleatLen, qty: 4, cut_angle: "90° 平切", note: `頂樑下緣、底檻上緣與兩柱內側 (各 ${cleatNails} 支 16d 塗層釘)` },
        { part: "角落半結合板 (Half Gussets 6\"×12\")", material: "1.8cm 結構夾板", material_key: "plywood", width_cm: 15, length_cm: 30, qty: 4, cut_angle: "15×30 cm", note: "四角低衝擊鎖固 (4+4=8支 8d 釘/片；重載可升級全結合板)" },
        { part: "對向楔型木 (Wedges)", material: wedgeMatLabel, material_key: "wedge", length_cm: 30, qty: 8, cut_angle: "斜率 1:6", note: "頂樑、底檻與雙柱共 4 組 8 片" }
      );

      fasteners.push(
        {
          component: `內側阻擋塊 (2×4 長 ${cleatLen} cm × 4支)`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: `雙排梅花交錯 (${cleatNails} 釘/支，優先採塗層釘防劈裂)`,
          qty_sets: 4,
          nails_per_set: cleatNails,
          total_nails: cleatNails * 4
        },
        {
          component: "四角半結合板 (15×30 cm × 4片)",
          nail_type: "8d",
          nail_spec: "8d Coated (Ø3.33×63.5 mm)",
          pattern: "4+4 = 8 釘/片 (兩側構件各 4 釘，低敲擊震動)",
          qty_sets: 4,
          nails_per_set: 8,
          total_nails: 32
        },
        {
          component: "4 組對向楔型木鎖固釘 (Keeper Nails)",
          nail_type: "16d_duplex",
          nail_spec: "8d / 16d 雙頭釘 (ASTM F1667)",
          pattern: "每組楔木 2 支雙頭釘斜釘防震鬆脫",
          qty_sets: 4,
          nails_per_set: 2,
          total_nails: 8
        }
      );

      geometry = {
        type: "v9_window_door",
        H_opening: H,
        W_opening: W,
        L_beam: L_beam,
        L_post: L_post,
        L_prefab_w: L_prefab_w,
        L_prefab_h: L_prefab_h,
        cleat_len_cm: cleatLen,
        cleat_nails: cleatNails,
        D_lumber: D
      };
    }

    // =========================================================================
    // L1 / L2 / L3 / L4: 牆面 Raker 斜撐系列 (Solid Sole / Split Sole / Flying / Double)
    // =========================================================================
    else if (
      shoreId === "l1_solid_sole_raker" ||
      shoreId === "l2_split_sole_raker" ||
      shoreId === "l3_flying_raker" ||
      shoreId === "l4_double_raker"
    ) {
      const H_ins = Number(params.insertion_height_cm) || 240;
      const thetaDeg = Number(params.angle_deg) || 45;
      const thetaRad = degToRad(thetaDeg);
      const count = Math.max(1, Number(params.shore_count) || 2);
      const spacing = Number(params.shore_spacing_cm) || 200;

      const isSplitOrFlying =
        shoreId === "l2_split_sole_raker" || shoreId === "l3_flying_raker";
      const isFlying = shoreId === "l3_flying_raker";
      const isDouble = shoreId === "l4_double_raker";

      const compCm = getRakerAngleCompensationCm(thetaDeg);
      const pocketExtraCm = isSplitOrFlying ? 30.0 : 0.0;

      const rawSlopeLen = round1(H_ins / Math.sin(thetaRad));
      const L_raker = round1(rawSlopeLen + compCm + pocketExtraCm);
      const D_ground = round1(H_ins / Math.tan(thetaRad));

      // Flying Raker 牆板懸空設計 (FEMA SOG: 牆板不落地以閃避牆角崩塌瓦礫，底端距地懸空 H_fly_gap ≈ 75~120 cm)
      const H_fly_gap = isFlying ? Math.max(60, round1(H_ins * 0.38)) : 0;
      const L_wall_plate = isFlying ? round1(H_ins - H_fly_gap + 75) : round1(H_ins + 75);
      const L_sole_plate = isSplitOrFlying ? 90 : round1(D_ground + 75);
      const L_bottom_brace = isFlying
        ? round1(Math.sqrt(Math.pow(D_ground * 0.72, 2) + Math.pow(H_fly_gap * 0.65, 2)) + 20)
        : round1(D_ground - 20);

      const rakerCleat = getRakerCleatSpec(params.lumber, thetaDeg);
      const midBraceLimitCm = params.lumber === "6x6" ? 488 : 335; // 4×4 > 11ft (335cm); 6×6 > 16ft (488cm)
      const needsMidBrace = L_raker > midBraceLimitCm || H_ins > 244 || isDouble;
      const unbracedRaker = needsMidBrace ? round1(L_raker / 2) : L_raker;

      // FEMA US&R SOG / DHS BIPS 08 額定單組水平抗推容量：
      // Solid/Split Sole: 4×4 = 2,500 lbs (1,134 kg), 6×6 = 3,600 lbs (1,633 kg)
      // Flying Raker (Class 1 臨時): 1,000 lbs (454 kg)
      const singleRakerHorizKg = isFlying
        ? 454
        : (params.lumber === "6x6" ? 1633 : 1134) * (isDouble ? 1.5 : 1.0);
      slenderness = evaluateSlenderness(unbracedRaker, params.lumber, count, singleRakerHorizKg, spFactor);

      const singleVertKickKg = Math.round(singleRakerHorizKg * spFactor * Math.tan(thetaRad));
      const singleAxialKg = Math.round((singleRakerHorizKg * spFactor) / Math.cos(thetaRad));

      formulasUsed.push(
        `[FEMA SOG 額定側向力] 單組水平抗推力 F_H = ${Math.round(singleRakerHorizKg * spFactor).toLocaleString()} kg｜垂直上頂分力 F_V = F_H·tan(${thetaDeg}°) = ${singleVertKickKg.toLocaleString()} kg｜斜撐軸壓 P = ${singleAxialKg.toLocaleString()} kg`,
        `斜撐切割公式 L_raker = H (${H_ins} cm) / sin(${thetaDeg}°) [${rawSlopeLen} cm] + 切角補償 (${compCm} cm)${
          pocketExtraCm > 0 ? ` + 底槽錨固 (${pocketExtraCm} cm)` : ""
        } = ${L_raker} cm（FEMA 速算：${thetaDeg > 50 ? "H(ft)×14\"" : "H(ft)×17\""}）`,
        `地面水平距 D_ground = ${D_ground} cm｜${
          isFlying
            ? `Flying Raker 懸空牆板距地 ${H_fly_gap} cm（Class 1 臨時防護，額定僅 1,000 lbs / 454 kg）`
            : `動態擋塊規範 (${params.lumber} @ ${thetaDeg}°)：頂部 ${rakerCleat.top_cm}cm (${rakerCleat.top_nails} 支 16d 釘)、底部 ${rakerCleat.bot_cm}cm (${rakerCleat.bot_nails} 支 16d 釘)`
        }`,
        `錨定強制規定：牆板 1/2\" 膨脹錨栓 ≥ ${rakerCleat.wall_anchors} 支/組 (埋深≥10cm)；地錨 1\" 鋼樁 土壤 ≥ ${rakerCleat.soil_pickets} 支 / 鋪面 ≥ ${rakerCleat.pave_pickets} 支（底板錨座每側 7 支 16d 釘）`
      );

      if (thetaDeg > 60) {
        warnings.push({
          level: "danger",
          text: `嚴重警告：Raker 斜撐角 (${thetaDeg}°) 超過 FEMA SOG 安全上限 60°！垂直上頂力暴增至水平力之 ${round1(Math.tan(thetaRad))} 倍，極易導致牆板滑脫破壞！`
        });
      }
      if (!isFlying && count < 2) {
        warnings.push({
          level: "danger",
          text: `FEMA Class 3 系統禁令：Solid / Split Sole Raker 嚴禁單組獨立使用！請至少配置 2 組以上並以水平連繫板與 X 型斜撐鎖成三維系統。`
        });
      }
      if (isFlying) {
        warnings.push({
          level: "warning",
          text: `Class 1 臨時防護提示：Flying Raker 單組水平抗力僅 1,000 lbs (454 kg)，抗餘震能力弱，僅供初期快速穩定，須儘速升級為 Solid / Split Sole Class 3 系統！`
        });
      }

      if (isDouble) {
        const H_inner = round1(H_ins * 0.55);
        const L_inner = round1(H_inner / Math.sin(thetaRad) + compCm);
        formulasUsed.push(
          `[雙層 Raker] 內斜撐插入高 H_inner = ${H_inner} cm → 內斜撐長 L_inner = ${L_inner} cm`
        );
      }

      if (spacing > 244 && count > 1) {
        warnings.push({
          level: "danger",
          text: `兩組 Raker 間距 (${spacing} cm) 超過 FEMA 244 cm (8 ft o.c.) 規範上限！請縮小間距或增加 Raker 組數。`
        });
      }

      if (L_raker > midBraceLimitCm || H_ins > 244) {
        warnings.push({
          level: "warning",
          text: `強制中點撐提示：因 ${params.lumber} 斜撐長 L_raker (${L_raker} cm) 或插入高 H (${H_ins} cm) 達分層門檻，系統已強制加設「中段分層連桿 (Mid-point Brace)」與組間水平連繫板！`
        });
      }

      if (!slenderness.is_safe) {
        warnings.push({
          level: "danger",
          text: `Raker 斜撐細長比 L/D = ${slenderness.slenderness_ratio} > 25，請改用 6×6 角材或增設中段支撐！`
        });
      }

      cutList.push(
        {
          part: isFlying ? "懸空短牆板 (Flying Wall Plates)" : "垂直牆板 (Wall Plates)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_wall_plate,
          qty: count,
          cut_angle: "90° 平切",
          note: isFlying
            ? `牆板底端懸空離地 ${H_fly_gap} cm (閃避牆角瓦礫，不落地)`
            : `每組 1 支 (頂部留 75cm 阻擋塊空間)`
        },
        {
          part: isSplitOrFlying ? "分離式底槽錨固墊板 (Anchor Pads)" : "實心連續底板 (Solid Sole Plates)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_sole_plate,
          qty: count,
          cut_angle: "90° 平切",
          note: isSplitOrFlying ? "獨立底部錨固槽墊木" : "預留底部 60cm 阻擋塊空間"
        },
        {
          part: "主斜撐桿 (Main Rakers)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_raker,
          qty: count,
          cut_angle: `兩端切角 (${thetaDeg}° / ${90 - thetaDeg}°)`,
          note: `含 +${compCm}cm 切角補償${pocketExtraCm > 0 ? "與 +30cm 底槽錨固" : ""}`
        }
      );

      if (isDouble) {
        const L_inner = round1((H_ins * 0.55) / Math.sin(thetaRad) + compCm);
        cutList.push({
          part: "內側副斜撐桿 (Inner Rakers)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_inner,
          qty: count,
          cut_angle: `兩端切角 (${thetaDeg}° / ${90 - thetaDeg}°)`,
          note: "第二道下層斜撐"
        });
      }

      cutList.push(
        {
          part: isFlying ? "懸空牆板斜拉底撐桿 (Flying Kick-Brace)" : "底部水平連桿 (Bottom Braces)",
          material: braceLumber.label,
          material_key: params.brace_lumber,
          length_cm: L_bottom_brace,
          qty: count * 2,
          cut_angle: isFlying ? "斜向鎖固於懸空牆板底端" : "90° 平切",
          note: isFlying
            ? `雙面拉住懸空牆板下端至主斜撐中下段 (每端 ${braceLumber.end_nails_16d} 釘)`
            : `連接牆板與斜撐底座 (每端 ${braceLumber.end_nails_16d} 釘)`
        },
        {
          part: `牆板頂部主阻擋塊 (Top Cleats ${rakerCleat.top_cm}cm)`,
          material: params.lumber === "6x6" ? LUMBER_TABLE["2x6"].label : LUMBER_TABLE["2x4"].label,
          material_key: params.lumber === "6x6" ? "2x6" : "2x4",
          length_cm: rakerCleat.top_cm,
          qty: count * (isDouble ? 2 : 1),
          cut_angle: "90° 平切",
          note: `每支 ${rakerCleat.top_nails} 支 16d 塗層釘｜${rakerCleat.top_pattern}`
        },
        {
          part: `底板止退阻擋塊 (Bottom Cleats ${rakerCleat.bot_cm}cm)`,
          material: params.lumber === "6x6" ? LUMBER_TABLE["2x6"].label : LUMBER_TABLE["2x4"].label,
          material_key: params.lumber === "6x6" ? "2x6" : "2x4",
          length_cm: rakerCleat.bot_cm,
          qty: count * (isDouble ? 2 : 1),
          cut_angle: "90° 平切",
          note: `每支 ${rakerCleat.bot_nails} 支 16d 塗層釘｜${rakerCleat.bot_pattern}`
        },
        {
          part: "三角/方形全夾板 (30×30 cm Gussets)",
          material: "1.8cm 結構夾板",
          material_key: "plywood",
          width_cm: 30,
          length_cm: 30,
          qty: count * 6,
          cut_angle: "30×30 cm",
          note: "頂、底、牆角節點雙面鎖固 (8+5=13支 8d 釘/片)"
        }
      );

      if (needsMidBrace) {
        const L_mid = round1((L_raker / 2) * Math.cos(thetaRad) + 30);
        cutList.push({
          part: "中段分層連桿 (Mid-point Braces)",
          material: braceLumber.label,
          material_key: params.brace_lumber,
          length_cm: L_mid,
          qty: count * 2,
          cut_angle: "90° 平切",
          note: `防止斜撐中段挫屈 (每端 ${braceLumber.end_nails_16d} 釘)`
        });
      }

      if (count > 1) {
        const L_lacing = round1(spacing * (count - 1) + 60);
        const L_xbrace = round1(Math.sqrt(Math.pow(spacing, 2) + Math.pow(H_ins * 0.7, 2)) + 30);
        cutList.push(
          {
            part: "組間水平縱向連繫板 (Horizontal Lacing)",
            material: braceLumber.label,
            material_key: params.brace_lumber,
            length_cm: L_lacing,
            qty: 4,
            cut_angle: "90° 平切",
            note: `串聯 ${count} 組 Raker (間距 ${spacing} cm ≤ 240 cm)`
          },
          {
            part: "組間 X 型交叉斜撐 (X-Bracing)",
            material: braceLumber.label,
            material_key: params.brace_lumber,
            length_cm: L_xbrace,
            qty: (count - 1) * 2,
            cut_angle: "依對角修齊",
            note: "強化成組 Raker 側向抗震穩定"
          }
        );
      }

      const topCleatQty = count * (isDouble ? 2 : 1);
      const botCleatQty = count * (isDouble ? 2 : 1);
      const gussetQty = count * 6;
      const braceEndNails = braceLumber.end_nails_16d;
      // 修正並聯組數 > 2 時的精確釘點計算：
      // 單組連桿（底連桿2 + 中點連桿2）每支2端；組間4支水平連繫板貫穿 count 組 (各 count 交點)；組間 (count-1)*2 支 X-Brace (兩端 + 交叉點3釘)
      const inPlaneBraceNails = count * (needsMidBrace ? 4 : 2) * braceEndNails * 2;
      const interLacingNails = count > 1 ? 4 * count * braceEndNails : 0;
      const interXBraceNails = count > 1 ? (count - 1) * 2 * (braceEndNails * 2) + (count - 1) * 3 : 0;
      const totalBraceSets = count * (needsMidBrace ? 4 : 2) + (count > 1 ? 4 + (count - 1) * 2 : 0);

      fasteners.push(
        {
          component: `牆板頂部 ${rakerCleat.top_cm}cm 阻擋塊 (× ${topCleatQty}支)`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: `${rakerCleat.top_nails} 釘/支｜${rakerCleat.top_pattern}`,
          qty_sets: topCleatQty,
          nails_per_set: rakerCleat.top_nails,
          total_nails: topCleatQty * rakerCleat.top_nails
        },
        {
          component: `底板 ${rakerCleat.bot_cm}cm 止退阻擋塊 (× ${botCleatQty}支)`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: `${rakerCleat.bot_nails} 釘/支｜${rakerCleat.bot_pattern}`,
          qty_sets: botCleatQty,
          nails_per_set: rakerCleat.bot_nails,
          total_nails: botCleatQty * rakerCleat.bot_nails
        },
        {
          component: `底板止推錨座側板 (Sole Anchor × ${count}組雙側)`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: "FEMA 7-Nail 規則：每側 7 支 (4-3 交錯) = 14 釘/組",
          qty_sets: count,
          nails_per_set: 14,
          total_nails: count * 14
        },
        {
          component: `節點全夾板 (30×30 cm × ${gussetQty}片)`,
          nail_type: "8d",
          nail_spec: "8d Coated (Ø3.33×63.5 mm)",
          pattern: "8+5 = 13 釘/片 (滿邊 3-2-3 八釘 + 斜撐/板 5 釘梅花)",
          qty_sets: gussetQty,
          nails_per_set: 13,
          total_nails: gussetQty * 13
        },
        {
          component: `水平連桿、中點撐與組間 X 型斜撐 (${braceLumber.label})`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: `每交點/端點 ${braceEndNails} 釘${count > 1 ? "＋X交叉點各 3 釘" : ""}`,
          qty_sets: totalBraceSets,
          nails_per_set: braceEndNails * 2,
          total_nails: inPlaneBraceNails + interLacingNails + interXBraceNails
        }
      );

      geometry = {
        type: shoreId,
        H_insertion: H_ins,
        H_fly_gap: H_fly_gap,
        L_wall_plate: L_wall_plate,
        angle_deg: thetaDeg,
        D_ground: D_ground,
        L_raker: L_raker,
        comp_cm: compCm,
        pocket_extra_cm: pocketExtraCm,
        shore_count: count,
        shore_spacing_cm: spacing,
        D_lumber: D,
        brace_end_nails: braceEndNails,
        top_cleat_cm: rakerCleat.top_cm,
        top_cleat_nails: rakerCleat.top_nails,
        bot_cleat_cm: rakerCleat.bot_cm,
        bot_cleat_nails: rakerCleat.bot_nails,
        wall_anchors: rakerCleat.wall_anchors,
        soil_pickets: rakerCleat.soil_pickets,
        pave_pickets: rakerCleat.pave_pickets,
        needs_mid_brace: needsMidBrace,
        is_double: isDouble,
        is_flying: isFlying,
        is_split_or_flying: isSplitOrFlying
      };
    }

    // =========================================================================
    // L5 / L6: 水平對撐系統 & 狹窄通道/溝槽重型水平頂撐
    // =========================================================================
    else if (shoreId === "l5_horizontal_shore" || shoreId === "l6_trench_horizontal") {
      const W_span = Number(params.span_width_cm) || 240;
      const H_wall = Number(params.wall_height_cm) || 300;
      const layers = Math.max(2, Number(params.strut_layers) || 2);
      const isTrench = shoreId === "l6_trench_horizontal";

      const plywoodDeduct = isTrench ? 3.6 : 0;
      const L_strut = round1(W_span - 2 * D - plywoodDeduct - W_wedge);
      const L_wall_plate = H_wall;
      const cleatLen = 45;
      const cleatNails = CLEAT_NAILS[cleatLen];

      slenderness = evaluateSlenderness(L_strut, params.lumber, layers, null, spFactor);

      formulasUsed.push(
        `水平頂撐橫樑 L_strut = W_span (${W_span} cm) - (2 × ${D} cm)${
          isTrench ? " - 3.6 cm (雙側護壁板)" : ""
        } - 5 cm (對向楔型木) = ${L_strut} cm`,
        `承托阻擋塊：每道橫樑兩端下方釘設 ${cleatLen} cm 阻擋塊 (${cleatNails} 支 16d 梅花釘，尾端≥15cm、釘距≤5cm)`,
        `細長比檢核 L_strut / D = ${L_strut} / ${D} = ${slenderness.slenderness_ratio} (上限 ≤ 25)`
      );

      if (!slenderness.is_safe) {
        warnings.push({
          level: "danger",
          text: `水平跨距細長比 (${slenderness.slenderness_ratio}) > 25！跨距 ${W_span} cm 對 4×4 角材過大，請立即改選 6×6 角材 (15×15 cm)！`
        });
      }

      cutList.push(
        {
          part: isTrench ? "垂直強背樑 (Strongbacks)" : "兩側垂直牆板 (Wall Plates)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_wall_plate,
          qty: 2,
          cut_angle: "90° 平切",
          note: "貼合左右兩側平行牆面"
        },
        {
          part: "水平頂撐橫樑 (Horizontal Struts)",
          material: mainLumber.label,
          material_key: params.lumber,
          length_cm: L_strut,
          qty: layers,
          cut_angle: "90° 平切",
          note: `共 ${layers} 層水平對撐 (預留 5cm 楔木)`
        },
        {
          part: "橫樑下方承托阻擋塊 (Support Cleats 45cm)",
          material: LUMBER_TABLE["2x4"].label,
          material_key: "2x4",
          length_cm: cleatLen,
          qty: layers * 2,
          cut_angle: "90° 平切",
          note: `每支 ${cleatNails} 支 16d 梅花釘`
        },
        {
          part: "垂直防落吊掛板 / 對角隅撐",
          material: braceLumber.label,
          material_key: params.brace_lumber,
          length_cm: round1(H_wall - 30),
          qty: 2,
          cut_angle: "90° 平切",
          note: `貫穿鎖固各層橫樑 (每交點 ${braceLumber.end_nails_16d} 釘)`
        },
        {
          part: "節點全夾板 (Full Gussets)",
          material: "1.8cm 結構夾板",
          material_key: "plywood",
          width_cm: 30,
          length_cm: 30,
          qty: layers * 2,
          cut_angle: "30×30 cm",
          note: "橫樑與牆板交點鎖固 (5+8=13釘/片)"
        },
        {
          part: "對向楔型木 (Wedges)",
          material: wedgeMatLabel,
          material_key: "wedge",
          length_cm: 30,
          qty: layers * 2,
          cut_angle: "斜率 1:6",
          note: `每層橫樑單側 1 組 2 片`
        }
      );

      if (isTrench) {
        cutList.push({
          part: "雙側護壁夾板 (Sheeting Plywood 3/4\")",
          material: "1.8cm 結構夾板 (芬蘭板)",
          material_key: "plywood",
          width_cm: 120,
          length_cm: L_wall_plate,
          qty: 2,
          cut_angle: `120 × ${L_wall_plate} cm`,
          note: "貼合雙側溝壁/牆體分散壓力 (厚 1.8 cm × 2 = 3.6 cm)"
        });
      }

      const cleatTotalSets = layers * 2;
      fasteners.push(
        {
          component: `承托阻擋塊 (2×4 長 ${cleatLen} cm × ${cleatTotalSets}支)`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: `${cleatNails} 釘/支雙排梅花交錯（FEMA 14" 承托墊塊基準 5 釘 / 18" 強化 11 釘）`,
          qty_sets: cleatTotalSets,
          nails_per_set: cleatNails,
          total_nails: cleatTotalSets * cleatNails
        },
        {
          component: `節點全夾板 (30×30 cm × ${cleatTotalSets}片)`,
          nail_type: "8d",
          nail_spec: "8d Coated (Ø3.33×63.5 mm)",
          pattern: "8+5 = 13 釘/片 (滿邊 3-2-3 八釘 + 橫樑 5 釘梅花)",
          qty_sets: cleatTotalSets,
          nails_per_set: 13,
          total_nails: cleatTotalSets * 13
        },
        {
          component: `垂直吊掛連板 (${braceLumber.label} × 2支)`,
          nail_type: "16d",
          nail_spec: "16d Coated Cooler (Ø3.76×82.6 mm)",
          pattern: `每交點 ${braceLumber.end_nails_16d} 釘`,
          qty_sets: 2,
          nails_per_set: layers * braceLumber.end_nails_16d,
          total_nails: 2 * layers * braceLumber.end_nails_16d
        },
        {
          component: `對向楔型木鎖固釘 (${layers} 組 Keeper Nails)`,
          nail_type: "16d_duplex",
          nail_spec: "16d 雙頭釘 (ASTM F1667)",
          pattern: "每組楔木 2 支雙頭釘防震脫",
          qty_sets: layers,
          nails_per_set: 2,
          total_nails: layers * 2
        }
      );

      geometry = {
        type: shoreId,
        W_span: W_span,
        H_wall: H_wall,
        L_strut: L_strut,
        strut_layers: layers,
        D_lumber: D,
        brace_end_nails: braceLumber.end_nails_16d,
        is_trench: isTrench
      };
    }

    const summary = summarizeMaterials(cutList, fasteners);

    return {
      shore_id: shoreId,
      params: params,
      lumber_spec: mainLumber,
      brace_spec: braceLumber,
      tier_info: tierInfo,
      slenderness: slenderness,
      formulas_used: formulasUsed,
      warnings: warnings,
      cut_list: cutList,
      fasteners: fasteners,
      summary: summary,
      geometry: geometry,
      reference_tables: {
        gussets: GUSSET_SPECS,
        cleat_nails: CLEAT_NAILS
      }
    };
  }

  return {
    LUMBER_TABLE: LUMBER_TABLE,
    SPECIES_TABLE: SPECIES_TABLE,
    CLEAT_NAILS: CLEAT_NAILS,
    GUSSET_SPECS: GUSSET_SPECS,
    getFemaPostCapacityKg: getFemaPostCapacityKg,
    getRakerCleatSpec: getRakerCleatSpec,
    getRakerAngleCompensationCm: getRakerAngleCompensationCm,
    getVerticalTierInfo: getVerticalTierInfo,
    evaluateSlenderness: evaluateSlenderness,
    calculateShore: calculateShore
  };
});
