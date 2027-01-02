(function () {
  const state = {
    lang: "ar",
    view: "dashboard",
    skills: [],
    category: "all",
    search: "",
    activeSkill: null,
    llmConfigured: false,
    chatSkillId: null
  };

  const t = (key) => (window.I18N[state.lang] && window.I18N[state.lang][key]) || key;

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSimpleMarkdown(md) {
    // Strip YAML frontmatter for clean reading
    let body = md.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
    const lines = body.split("\n");
    const out = [];
    let inList = false;
    let inTable = false;

    const inline = (s) =>
      escapeHtml(s)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "<strong>$1</strong>");

    const closeAll = () => {
      if (inList) { out.push("</ul>"); inList = false; }
      if (inTable) { out.push("</tbody></table>"); inTable = false; }
    };

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { closeAll(); continue; }
      if (line.startsWith("|")) {
        if (/^\|[\s:-]+\|/.test(line.replace(/[^|:\-\s]/g, ""))) continue;
        const cells = line.split("|").slice(1, -1).map((c) => c.trim());
        if (!inTable) {
          closeAll();
          out.push("<table><thead><tr>" + cells.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>");
          inTable = true;
        } else {
          out.push("<tr>" + cells.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>");
        }
        continue;
      }
      if (inTable) { out.push("</tbody></table>"); inTable = false; }
      if (line.startsWith("### ")) { closeAll(); out.push(`<h3>${inline(line.slice(4))}</h3>`); }
      else if (line.startsWith("## ")) { closeAll(); out.push(`<h2>${inline(line.slice(3))}</h2>`); }
      else if (line.startsWith("# ")) { closeAll(); out.push(`<h1>${inline(line.slice(2))}</h1>`); }
      else if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        if (!inList) { out.push("<ul>"); inList = true; }
        out.push(`<li>${inline(line.replace(/^([-*]|\d+\.)\s+/, ""))}</li>`);
      } else {
        closeAll();
        out.push(`<p>${inline(line)}</p>`);
      }
    }
    closeAll();
    return out.join("\n");
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.getElementById("lang-label").textContent = state.lang === "ar" ? "FR" : "AR";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      el.textContent = t(k);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
    });

    updatePageHeader();
    renderSkills();
    updateScaleInputLabel();
    updatePt100InputLabel();
    recalcCalibration();
    renderReport();
    if (window.Viewer3D && window.Viewer3D.canvas) {
      window.Viewer3D.setLang(state.lang);
    }
    const llmText = state.llmConfigured
      ? `${t("llmConnected")}${state.llmModel ? ` (${state.llmModel})` : ""}`
      : t("llmLocal");
    document.getElementById("kpi-llm-state").textContent = llmText;
    document.getElementById("chat-mode-badge").textContent = llmText;
  }

  function updatePageHeader() {
    const map = {
      dashboard: ["dashTitle", "dashSubtitle"],
      calc: ["calcPageTitle", "calcPageSub"],
      calibration: ["calPageTitle", "calPageSub"],
      reports: ["repPageTitle", "repPageSub"],
      viewer3d: ["vizPageTitle", "vizPageSub"],
      assistant: ["chatPageTitle", "chatPageSub"]
    };
    const [tk, sk] = map[state.view] || map.dashboard;
    document.getElementById("page-title").textContent = t(tk);
    document.getElementById("page-subtitle").textContent = t(sk);
  }

  function switchView(view) {
    state.view = view;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${view}`).classList.add("active");
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === view);
    });
    document.getElementById("sidebar").classList.remove("open");
    updatePageHeader();
    if (view === "viewer3d") {
      setTimeout(() => window.Viewer3D.resize(), 40);
    }
  }

  function catLabel(cat) {
    const map = {
      field: t("catField"),
      automation: t("catAutomation"),
      maintenance: t("catMaintenance"),
      engineering: t("catEngineering"),
      viz3d: t("catViz3d")
    };
    return map[cat] || cat;
  }

  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    const q = state.search.trim().toLowerCase();
    const list = state.skills.filter((s) => {
      if (state.category !== "all" && s.category !== state.category) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.title_ar.toLowerCase().includes(q) ||
        s.title_fr.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });

    if (!list.length) {
      grid.innerHTML = `<div class="panel muted">${state.lang === "ar" ? "لا توجد مهارات مطابقة للبحث." : "Aucune compétence trouvée."}</div>`;
      return;
    }

    const SKILL_SUMMARIES = {
      "calibration-procedures": {
        ar: "معايرة أجهزة الضغط والحرارة والتدفق والمستوى وصمامات التحكم وكواشف الغاز مع جداول As-Found / As-Left.",
        fr: "Étalonnage pression, température, débit, niveau, vannes de régulation et détecteurs gaz (As-Found / As-Left)."
      },
      "plc-dcs-scada-assistance": {
        ar: "دعم برمجة وتشخيص PLC وDCS وSCADA، ضبط حلقات PID، الشبكات الصناعية (Modbus/HART/OPC-UA)، ومنطق ESD.",
        fr: "Programmation et diagnostic PLC/DCS/SCADA, réglage PID, réseaux industriels (Modbus/HART/OPC-UA) et sécurité ESD."
      },
      "preventive-corrective-maintenance": {
        ar: "إعداد خطط الصيانة الوقائية والتصحيحية وقوائم الفحص وقطع الغيار ومؤشرات الموثوقية MTBF / MTTR.",
        fr: "Plans de maintenance préventive (PM) et corrective (CM), listes de pièces et indicateurs MTBF / MTTR."
      },
      "industrial-document-intelligence": {
        ar: "تحليل أدلة الشركات المصنّعة PDF وبطاقات البيانات ومخططات الحلقات واستخراج المواصفات والتوصيلات والإنذارات.",
        fr: "Extraction structurée depuis PDF OEM, datasheets, loop diagrams et matrices cause-effet avec références."
      },
      "pid-analysis": {
        ar: "قراءة ومراجعة مخططات P&ID وفق معيار ISA-5.1، تتبّع الحلقات، أوضاع أمان الصمامات FC/FO، وعناصر السلامة.",
        fr: "Lecture et revue de schémas P&ID (ISA-5.1), traçage des boucles, positions FC/FO et organes de sécurité."
      },
      "industrial-troubleshooting": {
        ar: "تشخيص منظم لأعطال حلقات 4–20 mA والمرسلات والصمامات ومصادر الطاقة وتحليل السبب الجذري RCA / 5 Whys.",
        fr: "Diagnostic structuré des boucles 4–20 mA, transmetteurs, vannes et alimentations avec analyse RCA / 5 Whys."
      },
      "sap-pm-assistant": {
        ar: "مساعدة في إنشاء إشعارات IW21/IW22 وأوامر العمل OT (IW31/IW32) وخطط الصيانة IP01 وقطع الغيار MB21.",
        fr: "Assistance SAP PM : avis (IW21/IW22), ordres de travail (IW31/IW32), plans IP01 et réservations MB21."
      },
      "technical-reports-generator": {
        ar: "توليد تقارير تقنية احترافية بالعربية أو الفرنسية (تدخل، معايرة، RCA، Loop Check، تسليم مناوبة) مع قالب جاهز.",
        fr: "Rédaction de rapports techniques bilingues : intervention, étalonnage, RCA, loop check et passation."
      },
      "industrial-calculations": {
        ar: "حسابات 4–20 mA الخطّية والجذر التربيعي لتدفق DP والمستوى الهيدروستاتيكي وPt100 وخطأ المعايرة ومقاومة الحلقة.",
        fr: "Calculs vérifiés : 4–20 mA, débit DP (√), niveau hydrostatique, Pt100, erreur % span et résistance de boucle."
      },
      "3d-equipment-visualization": {
        ar: "تصور ثلاثي الأبعاد تفاعلي لمعدات القياس والصمامات والوحدات لأغراض التدريب والفحص وربط التاغات.",
        fr: "Visualisation 3D interactive des vannes, transmetteurs et équipements liés aux tags pour formation et inspection."
      },
      "linkworks-3d-modeling": {
        ar: "إعداد وتنظيم النماذج ثلاثية الأبعاد وبياناتها الوصفية وتبادل ملفات STEP/IFC/glTF ضمن مسار LinkWorks.",
        fr: "Préparation des modèles 3D, arborescence, liaison tags/métadonnées et interopérabilité STEP/IFC/glTF (LinkWorks)."
      }
    };

    grid.innerHTML = list.map((s) => {
      const title = state.lang === "ar" ? s.title_ar : s.title_fr;
      const summary = (SKILL_SUMMARIES[s.id] && SKILL_SUMMARIES[s.id][state.lang]) || s.description;
      return `
        <article class="skill-card" data-skill-id="${escapeHtml(s.id)}" tabindex="0" role="button">
          <div class="skill-card-top">
            <span class="badge badge-${escapeHtml(s.category)}">${escapeHtml(catLabel(s.category))}</span>
            <span class="skill-num">#${String(s.order).padStart(2, "0")}</span>
          </div>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(summary)}</p>
          <div class="skill-card-foot">
            <span class="mono" dir="ltr" title="${escapeHtml(s.id)}">${escapeHtml(s.id)}</span>
            <span class="skill-open-link">${escapeHtml(t("openSkill"))}</span>
          </div>
        </article>`;
    }).join("");

    grid.querySelectorAll(".skill-card").forEach((card) => {
      const open = () => openSkillModal(card.dataset.skillId);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  function openSkillModal(id) {
    const s = state.skills.find((x) => x.id === id);
    if (!s) return;
    state.activeSkill = s;
    const cat = document.getElementById("modal-category");
    cat.className = `badge badge-${s.category}`;
    cat.textContent = catLabel(s.category);
    document.getElementById("modal-title").textContent = state.lang === "ar" ? s.title_ar : s.title_fr;
    document.getElementById("modal-id").textContent = `.agents/skills/${s.id}/SKILL.md`;
    document.getElementById("modal-body").innerHTML = renderSimpleMarkdown(s.content);

    const openTool = document.getElementById("modal-open-tool");
    const toolMap = {
      "industrial-calculations": ["calc", state.lang === "ar" ? "فتح حاسبة القياسات" : "Ouvrir les calculs"],
      "calibration-procedures": ["calibration", state.lang === "ar" ? "فتح بطاقة المعايرة" : "Ouvrir fiche d'étalonnage"],
      "technical-reports-generator": ["reports", state.lang === "ar" ? "فتح مولّد التقارير" : "Ouvrir générateur de rapports"],
      "3d-equipment-visualization": ["viewer3d", state.lang === "ar" ? "فتح العارض 3D" : "Ouvrir la vue 3D"],
      "linkworks-3d-modeling": ["viewer3d", state.lang === "ar" ? "فتح العارض 3D" : "Ouvrir la vue 3D"]
    };
    if (toolMap[s.id]) {
      openTool.hidden = false;
      openTool.textContent = toolMap[s.id][1];
      openTool.onclick = () => {
        closeSkillModal();
        switchView(toolMap[s.id][0]);
      };
    } else {
      openTool.hidden = true;
    }

    document.getElementById("skill-modal").hidden = false;
  }

  function closeSkillModal() {
    document.getElementById("skill-modal").hidden = true;
  }

  async function postJson(url, payload) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const raw = await res.text();
    let data = null;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch (_) {
      data = null;
    }
    if (!res.ok) {
      throw new Error((data && data.error) || `HTTP ${res.status}: ${raw.slice(0, 120) || res.statusText}`);
    }
    return data;
  }

  function statusText(code) {
    const m = {
      normal: ["signalNormal", "badge-ok"],
      open_loop: ["signalOpen", "badge-err"],
      namur_low_fault: ["signalLow", "badge-err"],
      namur_high_fault: ["signalHigh", "badge-err"],
      underrange: ["signalUnder", "badge-maintenance"],
      overrange: ["signalOver", "badge-maintenance"]
    };
    const [k, cls] = m[code] || ["signalNormal", "badge-ok"];
    return `<span class="badge ${cls}">${escapeHtml(t(k))}</span>`;
  }

  function updateScaleInputLabel() {
    const dir = document.getElementById("scale-dir").value;
    document.getElementById("scale-input-label").textContent = dir === "ma_to_pv" ? t("lblMaVal") : t("lblPvVal");
  }

  function updatePt100InputLabel() {
    const dir = document.getElementById("pt100-dir").value;
    document.getElementById("pt100-input-label").textContent = dir === "t_to_r" ? t("lblTemp") : t("lblRes");
  }

  function renderCalcResult(id, big, metaHtml, formula) {
    document.getElementById(id).innerHTML = `
      <div class="result-big">${big}</div>
      <div class="result-meta">${metaHtml}</div>
      ${formula ? `<div class="result-formula">${escapeHtml(formula)}</div>` : ""}`;
  }

  function renderCalcErr(id, msg) {
    document.getElementById(id).innerHTML = `<span class="badge badge-err">${escapeHtml(msg)}</span>`;
  }

  function setupCalculators() {
    document.querySelectorAll(".calc-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".calc-tab").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".calc-pane").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById(`pane-${btn.dataset.calc}`).classList.add("active");
      });
    });

    document.getElementById("scale-dir").addEventListener("change", updateScaleInputLabel);
    document.getElementById("pt100-dir").addEventListener("change", updatePt100InputLabel);

    const runScale = async () => {
      const f = new FormData(document.getElementById("form-scale"));
      const dir = f.get("dir");
      const lrv = Number(f.get("lrv")), urv = Number(f.get("urv")), val = Number(f.get("val"));
      try {
        if (dir === "ma_to_pv") {
          const r = await postJson("/api/calc/scale", { lrv, urv, ma: val });
          renderCalcResult("res-scale", `${r.pv} PV`, `<span><strong>${r.percent}%</strong></span>${statusText(r.status)}`, r.formula);
          document.getElementById("scale-bar-fill").style.width = `${Math.max(0, Math.min(100, r.percent))}%`;
        } else {
          const r = await postJson("/api/calc/pv-to-ma", { lrv, urv, pv: val });
          renderCalcResult("res-scale", `${r.ma} mA`, `<span><strong>${r.percent}%</strong></span>${statusText(r.status)}`, r.formula);
          document.getElementById("scale-bar-fill").style.width = `${Math.max(0, Math.min(100, r.percent))}%`;
        }
      } catch (e) { renderCalcErr("res-scale", e.message); }
    };
    document.getElementById("form-scale").addEventListener("submit", (e) => { e.preventDefault(); runScale(); });
    runScale();

    const runDpFlow = async () => {
      const f = new FormData(document.getElementById("form-dp-flow"));
      try {
        const r = await postJson("/api/calc/dp-flow", {
          q_max: Number(f.get("q_max")), dp: Number(f.get("dp")), dp_max: Number(f.get("dp_max"))
        });
        renderCalcResult("res-dp-flow", `${r.flow}`, `<span class="mono">${r.flow_fraction_pct}%</span><span class="badge badge-info mono">${r.signal_ma} mA</span>`, r.formula);
      } catch (e) { renderCalcErr("res-dp-flow", e.message); }
    };
    document.getElementById("form-dp-flow").addEventListener("submit", (e) => { e.preventDefault(); runDpFlow(); });
    runDpFlow();

    const runLevel = async () => {
      const f = new FormData(document.getElementById("form-level-dp"));
      try {
        const r = await postJson("/api/calc/level-dp", {
          dp_mbar: Number(f.get("dp_mbar")), density: Number(f.get("density")), suppression_mbar: Number(f.get("suppression_mbar") || 0)
        });
        renderCalcResult("res-level-dp", `${r.height_m} m`, `<span class="mono">${r.height_mm} mm</span><span class="badge badge-info mono">${r.effective_dp_pa} Pa</span>`, r.formula);
      } catch (e) { renderCalcErr("res-level-dp", e.message); }
    };
    document.getElementById("form-level-dp").addEventListener("submit", (e) => { e.preventDefault(); runLevel(); });
    runLevel();

    const runPt100 = async () => {
      const f = new FormData(document.getElementById("form-pt100"));
      const dir = f.get("direction");
      try {
        const r = await postJson("/api/calc/pt100", { direction: dir, value: Number(f.get("value")) });
        const big = dir === "t_to_r" ? `${r.resistance_ohm} Ω` : `${r.temperature_c} °C`;
        renderCalcResult("res-pt100", big, `<span class="mono">${r.temperature_c} °C ↔ ${r.resistance_ohm} Ω</span><span class="badge">${r.standard}</span>`, "");
      } catch (e) { renderCalcErr("res-pt100", e.message); }
    };
    document.getElementById("form-pt100").addEventListener("submit", (e) => { e.preventDefault(); runPt100(); });
    runPt100();

    const runLoopR = async () => {
      const f = new FormData(document.getElementById("form-loop-r"));
      try {
        const r = await postJson("/api/calc/loop-r", {
          v_supply: Number(f.get("v_supply")), v_min_tx: Number(f.get("v_min_tx")), i_max_ma: Number(f.get("i_max_ma"))
        });
        const badge = r.hart_compatible
          ? `<span class="badge badge-ok">${escapeHtml(t("hartOk"))}</span>`
          : `<span class="badge badge-err">${escapeHtml(t("hartWarn"))}</span>`;
        renderCalcResult("res-loop-r", `${r.r_max_ohm} Ω`, badge, r.formula);
      } catch (e) { renderCalcErr("res-loop-r", e.message); }
    };
    document.getElementById("form-loop-r").addEventListener("submit", (e) => { e.preventDefault(); runLoopR(); });
    runLoopR();

    const runError = async () => {
      const f = new FormData(document.getElementById("form-error"));
      try {
        const r = await postJson("/api/calc/error", {
          mode: f.get("mode"),
          expected: Number(f.get("expected")),
          measured: Number(f.get("measured")),
          tolerance_pct: Number(f.get("tolerance_pct")),
          lrv: Number(f.get("lrv")),
          urv: Number(f.get("urv"))
        });
        const badge = r.within_tolerance
          ? `<span class="badge badge-ok">${escapeHtml(t("withinTol"))}</span>`
          : `<span class="badge badge-err">${escapeHtml(t("outTol"))}</span>`;
        renderCalcResult("res-error", `${r.error_pct_span > 0 ? "+" : ""}${r.error_pct_span}%`, `<span class="mono">Δ = ${r.abs_error > 0 ? "+" : ""}${r.abs_error}</span>${badge}`, r.formula);
      } catch (e) { renderCalcErr("res-error", e.message); }
    };
    document.getElementById("form-error").addEventListener("submit", (e) => { e.preventDefault(); runError(); });
    runError();

    const runRel = async () => {
      const f = new FormData(document.getElementById("form-reliability"));
      try {
        const r = await postJson("/api/calc/reliability", {
          operating_hours: Number(f.get("operating_hours")),
          repair_hours: Number(f.get("repair_hours")),
          failures: Number(f.get("failures"))
        });
        renderCalcResult("res-reliability", `${r.availability_pct}%`, `<span class="badge badge-info mono">MTBF: ${r.mtbf_h} h</span><span class="badge mono">MTTR: ${r.mttr_h} h</span>`, "");
      } catch (e) { renderCalcErr("res-reliability", e.message); }
    };
    document.getElementById("form-reliability").addEventListener("submit", (e) => { e.preventDefault(); runRel(); });
    runRel();
  }

  // Calibration Sheet (5-point As-Found / As-Left)
  const calPoints = [0, 25, 50, 75, 100];
  const calValues = {
    found: [4.04, 8.06, 12.11, 16.05, 20.09],
    left: [4.00, 8.01, 12.02, 16.00, 20.01]
  };

  function setupCalibration() {
    document.getElementById("cal-date").value = new Date().toISOString().slice(0, 10);
    ["cal-lrv", "cal-urv", "cal-tol", "cal-eu"].forEach((id) => {
      document.getElementById(id).addEventListener("input", recalcCalibration);
    });
    document.getElementById("btn-cal-fill-ok").addEventListener("click", () => {
      calValues.left = [4.00, 8.00, 12.01, 16.00, 20.00];
      recalcCalibration();
    });
    document.getElementById("btn-cal-print").addEventListener("click", () => window.print());
    recalcCalibration();
  }

  function recalcCalibration() {
    const lrv = Number(document.getElementById("cal-lrv").value || 0);
    const urv = Number(document.getElementById("cal-urv").value || 100);
    const tol = Math.abs(Number(document.getElementById("cal-tol").value || 0.5));
    const eu = document.getElementById("cal-eu").value || "EU";
    const tbody = document.getElementById("cal-table-body");
    let maxFound = 0, maxLeft = 0, allOk = true;

    tbody.innerHTML = calPoints.map((pct, i) => {
      const inputEu = (lrv + (pct / 100) * (urv - lrv)).toFixed(2);
      const expMa = 4 + (pct / 100) * 16;
      const found = Number(calValues.found[i]);
      const left = Number(calValues.left[i]);
      const errF = ((found - expMa) / 16) * 100;
      const errL = ((left - expMa) / 16) * 100;
      maxFound = Math.max(maxFound, Math.abs(errF));
      maxLeft = Math.max(maxLeft, Math.abs(errL));
      const ok = Math.abs(errL) <= tol;
      if (!ok) allOk = false;

      return `
        <tr>
          <td class="mono"><strong>${pct}%</strong></td>
          <td class="mono">${inputEu} ${escapeHtml(eu)}</td>
          <td class="mono">${expMa.toFixed(3)}</td>
          <td><input type="number" step="0.001" data-kind="found" data-idx="${i}" value="${found.toFixed(3)}" /></td>
          <td class="mono ${Math.abs(errF) <= tol ? "status-ok" : "status-err"}">${errF >= 0 ? "+" : ""}${errF.toFixed(2)}%</td>
          <td><input type="number" step="0.001" data-kind="left" data-idx="${i}" value="${left.toFixed(3)}" /></td>
          <td class="mono ${ok ? "status-ok" : "status-err"}">${errL >= 0 ? "+" : ""}${errL.toFixed(2)}%</td>
          <td><span class="badge ${ok ? "badge-ok" : "badge-err"}">${ok ? "OK" : "NOK"}</span></td>
        </tr>`;
    }).join("");

    tbody.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("change", () => {
        calValues[inp.dataset.kind][Number(inp.dataset.idx)] = Number(inp.value || 0);
        recalcCalibration();
      });
    });

    const summary = document.getElementById("cal-summary");
    summary.innerHTML = state.lang === "ar"
      ? `<span>أقصى خطأ As-Found: <strong class="mono">${maxFound.toFixed(2)}%</strong></span>
         <span>أقصى خطأ As-Left: <strong class="mono">${maxLeft.toFixed(2)}%</strong></span>
         <span class="badge ${allOk ? "badge-ok" : "badge-err"}">${allOk ? t("withinTol") : t("outTol")}</span>`
      : `<span>Erreur max As-Found : <strong class="mono">${maxFound.toFixed(2)}%</strong></span>
         <span>Erreur max As-Left : <strong class="mono">${maxLeft.toFixed(2)}%</strong></span>
         <span class="badge ${allOk ? "badge-ok" : "badge-err"}">${allOk ? t("withinTol") : t("outTol")}</span>`;
  }

  // Technical Report Generator
  function buildReportText() {
    const type = document.getElementById("rep-type").value;
    const lang = document.getElementById("rep-lang").value;
    const tag = document.getElementById("rep-tag").value.trim() || "[Tag ID]";
    const unit = document.getElementById("rep-unit").value.trim() || "[Unité / الوحدة]";
    const ot = document.getElementById("rep-ot").value.trim() || "[À compléter / يُستكمل]";
    const ptw = document.getElementById("rep-ptw").value.trim() || "[À compléter / يُستكمل]";
    const symptom = document.getElementById("rep-symptom").value.trim() || "[À compléter / يُستكمل]";
    const actions = document.getElementById("rep-actions").value.trim() || "[À compléter / يُستكمل]";
    const cause = document.getElementById("rep-cause").value.trim() || "[À compléter / يُستكمل]";
    const st = document.getElementById("rep-state").value;
    const date = new Date().toISOString().slice(0, 10);

    const typeNames = {
      intervention: ["تقرير تدخل صيانة", "Rapport d'intervention"],
      calibration: ["تقرير معايرة", "Rapport d'étalonnage"],
      rca: ["تقرير تحليل السبب الجذري (RCA)", "Rapport d'analyse cause racine (RCA)"],
      loopcheck: ["تقرير اختبار حلقة (Loop Check)", "Rapport Loop Check"],
      handover: ["تقرير تسليم مناوبة", "Rapport de passation de consigne"]
    };
    const stNames = {
      in_service: ["أُعيد للخدمة", "Remis en service"],
      monitoring: ["تحت المراقبة", "Sous surveillance"],
      oos: ["خارج الخدمة", "Hors service"]
    };

    const ar = `# ${typeNames[type][0]} — ${tag}
التاريخ: ${date} | الوحدة: ${unit}
مرجع SAP PM (OT / Avis): ${ot} | تصريح العمل (PTW): ${ptw}

## 1. الأعراض / الهدف
${symptom}

## 2. الفحوصات والأعمال المنفذة
${actions}

## 3. السبب الجذري والتوصيات
${cause}

## 4. الحالة النهائية
- حالة الجهاز: ${stNames[st][0]}
- تأكيد السلامة: [ ] PTW/ATEX  [ ] إزالة Bypass  [ ] مطابقة القراءة مع DCS/SCADA

## 5. التوقيعات
- أعدّه (فني/مهندس): [يُستكمل]
- راجعه (مشرف الأجهزة): [يُستكمل]
- اعتمده (التشغيل): [يُستكمل]`;

    const fr = `# ${typeNames[type][1]} — ${tag}
Date : ${date} | Unité : ${unit}
Référence SAP PM (OT / Avis) : ${ot} | Permis de travail (PTW) : ${ptw}

## 1. Symptômes / Objectif
${symptom}

## 2. Vérifications et travaux réalisés
${actions}

## 3. Cause racine et recommandations
${cause}

## 4. État final
- Statut de l'équipement : ${stNames[st][1]}
- Sécurité HSE : [ ] PTW/ATEX  [ ] Retrait Bypass  [ ] Concordance Terrain ↔ DCS/SCADA

## 5. Signatures
- Préparé par (Technicien / Ingénieur) : [À compléter]
- Vérifié par (Superviseur Instrument) : [À compléter]
- Approuvé par (Exploitation) : [À compléter]`;

    if (lang === "ar") return ar;
    if (lang === "fr") return fr;
    return `${ar}\n\n---\n\n${fr}`;
  }

  function renderReport() {
    document.getElementById("report-preview").textContent = buildReportText();
  }

  function setupReports() {
    document.getElementById("report-form").addEventListener("input", renderReport);
    document.getElementById("report-form").addEventListener("change", renderReport);
    document.getElementById("btn-rep-copy").addEventListener("click", async () => {
      await navigator.clipboard.writeText(buildReportText());
      showToast(t("copiedToast"));
    });
    document.getElementById("btn-rep-download").addEventListener("click", () => {
      const tag = document.getElementById("rep-tag").value.trim() || "report";
      const blob = new Blob([buildReportText()], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `inst-solution-${tag}.md`;
      a.click();
    });
    document.getElementById("btn-rep-print").addEventListener("click", () => window.print());
    renderReport();
  }

  // 3D Viewer
  function setupViewer3D() {
    const canvas = document.getElementById("canvas3d");
    const renderInspector = (hs, all) => {
      const pills = document.getElementById("hotspot-list");
      pills.innerHTML = all.map((h) =>
        `<button class="hotspot-pill ${h.id === hs.id ? "active" : ""}" data-hid="${escapeHtml(h.id)}">${escapeHtml(h.label)}</button>`
      ).join("");
      pills.querySelectorAll(".hotspot-pill").forEach((b) => {
        b.addEventListener("click", () => window.Viewer3D.selectHotspot(b.dataset.hid));
      });
      const info = hs.info[state.lang];
      const lbls = state.lang === "ar"
        ? [["الرمز (Tag)", info.tag], ["الوصف", info.name], ["المجال / التصميم", info.range], ["وضع الأمان", info.fail], ["التصنيف", info.atex], ["الحالة", info.status], ["SAP FLOC", info.sap]]
        : [["Tag", info.tag], ["Désignation", info.name], ["Plage / Design", info.range], ["Sécurité", info.fail], ["Zone ATEX", info.atex], ["Statut", info.status], ["SAP FLOC", info.sap]];
      document.getElementById("inspector-card").innerHTML = lbls.map(([k, v]) =>
        `<div class="inspector-row"><span>${escapeHtml(k)}</span><strong class="mono">${escapeHtml(v)}</strong></div>`
      ).join("");
    };

    window.Viewer3D.init(canvas, renderInspector);

    document.querySelectorAll("#asset-switcher button").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#asset-switcher button").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        window.Viewer3D.setAsset(b.dataset.asset);
      });
    });
    document.querySelectorAll(".camera-presets button").forEach((b) => {
      b.addEventListener("click", () => window.Viewer3D.setCamera(b.dataset.cam));
    });
    document.getElementById("explode-slider").addEventListener("input", (e) => {
      window.Viewer3D.explode = Number(e.target.value);
      document.getElementById("explode-val").textContent = `${e.target.value}%`;
    });
    document.getElementById("xray-toggle").addEventListener("change", (e) => {
      window.Viewer3D.xray = e.target.checked;
    });
    document.getElementById("autorotate-toggle").addEventListener("change", (e) => {
      window.Viewer3D.autoRotate = e.target.checked;
    });
  }

  // AI Assistant
  function appendChatMsg(role, text, extraHtml = "") {
    const log = document.getElementById("chat-log");
    const div = document.createElement("div");
    div.className = `msg ${role === "user" ? "msg-user" : "msg-bot"}`;
    const formatted = escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code class=\"mono\">$1</code>");
    div.innerHTML = formatted + extraHtml;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  async function sendChat(msg, skillId = null) {
    if (!state.chatHistory) state.chatHistory = [];
    const formBtn = document.querySelector("#chat-form button[type='submit']");
    const log = document.getElementById("chat-log");
    appendChatMsg("user", msg);

    const loadingEl = document.createElement("div");
    loadingEl.className = "msg msg-bot muted";
    loadingEl.textContent = state.lang === "ar" ? "جاري المعالجة..." : "Traitement en cours...";
    log.appendChild(loadingEl);
    log.scrollTop = log.scrollHeight;
    if (formBtn) formBtn.disabled = true;

    try {
      const historyPayload = state.chatHistory.slice(-10);
      const r = await postJson("/api/chat", {
        message: msg,
        lang: state.lang,
        skill_id: skillId,
        history: historyPayload
      });
      loadingEl.remove();

      state.chatHistory.push({ role: "user", content: msg });
      if (r.mode === "llm") {
        state.chatHistory.push({ role: "assistant", content: r.reply });
      }
      if (state.chatHistory.length > 20) {
        state.chatHistory = state.chatHistory.slice(-20);
      }

      let extra = "";
      if (r.matched_skill_id) {
        const label = state.lang === "ar" ? "فتح الدليل" : "Ouvrir le guide";
        extra += `<div class="msg-actions"><button class="mini-btn" data-open-skill="${escapeHtml(r.matched_skill_id)}">${label}</button></div>`;
      }
      if (r.safety_note) {
        extra += `<div class="msg-safety">${escapeHtml(r.safety_note)}</div>`;
      }
      appendChatMsg("bot", r.reply, extra);
      const last = log.lastElementChild;
      const btn = last.querySelector("[data-open-skill]");
      if (btn) btn.addEventListener("click", () => openSkillModal(btn.dataset.openSkill));
    } catch (e) {
      loadingEl.remove();
      appendChatMsg("bot", `Error: ${e.message}`);
    } finally {
      if (formBtn) formBtn.disabled = false;
    }
  }

  
function setupChat() {
    appendChatMsg("bot", t("welcomeChat"));

    const inp = document.getElementById("chat-input");
    const micBtn = document.getElementById("mic-btn");

    document.getElementById("chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = inp.value.trim();
      if (!msg) return;

      inp.value = "";
      sendChat(msg, state.chatSkillId);
      state.chatSkillId = null;
    });

    document.querySelectorAll(".prompt-chip").forEach((c) => {
      c.addEventListener("click", () => sendChat(c.dataset.prompt));
    });

    // Voice Assistant
    if (micBtn) {
      micBtn.addEventListener("click", startVoiceRecognition);
    }
}


let voiceRecognition = null;
let voiceTranscript = "";

function startVoiceRecognition() {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice recognition is not supported by this browser.");
        return;
    }

    if (voiceRecognition) {
        voiceRecognition.stop();
        return;
    }

    voiceTranscript = "";

    const recognition = new SpeechRecognition();
    voiceRecognition = recognition;

    recognition.lang =
        document.documentElement.lang.startsWith("ar")
        ? "ar-DZ"
        : "fr-FR";

    recognition.continuous = false;
    recognition.interimResults = true;

    const micBtn = document.getElementById("mic-btn");
    const inp = document.getElementById("chat-input");

    micBtn.classList.add("recording");

    recognition.onresult = (event) => {
        voiceTranscript = "";

        for (let i = 0; i < event.results.length; i++) {
            voiceTranscript += event.results[i][0].transcript;
        }

        inp.value = voiceTranscript;
    };

    recognition.onend = () => {
        micBtn.classList.remove("recording");
        voiceRecognition = null;

        const msg = voiceTranscript.trim();

        if (msg) {
            inp.value = "";
            sendChat(msg, state.chatSkillId);
            state.chatSkillId = null;
        }
    };

    recognition.onerror = (event) => {
        console.error("Voice recognition error:", event.error);
    };

    recognition.start();
}

  async function init() {
    // Nav & controls
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.addEventListener("click", () => switchView(b.dataset.view));
    });
    document.getElementById("menu-toggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });
    document.getElementById("lang-toggle").addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "fr" : "ar";
      applyI18n();
    });
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const html = document.documentElement;
      const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
      html.setAttribute("data-theme", next);
      document.getElementById("theme-icon-sun").hidden = next === "dark";
      document.getElementById("theme-icon-moon").hidden = next !== "dark";
    });

    // Dashboard search & category filter
    document.getElementById("skill-search").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderSkills();
    });
    document.querySelectorAll("#skill-filters .filter-tab").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#skill-filters .filter-tab").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.category = b.dataset.cat;
        renderSkills();
      });
    });

    // Modal close & ask button
    document.getElementById("modal-close").addEventListener("click", closeSkillModal);
    document.getElementById("skill-modal").addEventListener("click", (e) => {
      if (e.target.id === "skill-modal") closeSkillModal();
    });
    document.getElementById("modal-ask-assistant").addEventListener("click", () => {
      if (!state.activeSkill) return;
      const s = state.activeSkill;
      closeSkillModal();
      switchView("assistant");
      sendChat(state.lang === "ar" ? s.title_ar : s.title_fr, s.id);
    });

    // Fetch live health & skills from Rust backend
    try {
      const [health, skills] = await Promise.all([
        fetch("/api/health").then((r) => r.json()),
        fetch("/api/skills").then((r) => r.json())
      ]);
      state.skills = skills;
      state.llmConfigured = health.llm_configured;
      state.llmModel = health.llm_model || null;
      document.getElementById("kpi-skills-count").textContent = String(skills.length);
      document.getElementById("server-status-text").textContent = `Rust · ${health.version} · ${skills.length} skills`;
    } catch (e) {
      document.getElementById("server-status-text").textContent = "Offline";
    }

    setupCalculators();
    setupCalibration();
    setupReports();
    setupViewer3D();
    setupChat();
    applyI18n();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
