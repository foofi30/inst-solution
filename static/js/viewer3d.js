/**
 * Zero-dependency interactive 3D industrial equipment viewer (Canvas 3D projection).
 * Supports drag-to-orbit, zoom, camera presets, exploded view, X-ray mode, and tag hotspots.
 */
(function () {
  const ASSETS = {
    fcv: {
      nameAr: "صمام تحكم FCV-201",
      nameFr: "Vanne de régulation FCV-201",
      parts: [
        { id: "pipe-in", type: "cylX", x: -2.1, y: -0.9, z: 0, len: 1.5, r: 0.34, color: [98, 118, 140], exp: [-0.9, 0, 0] },
        { id: "pipe-out", type: "cylX", x: 2.1, y: -0.9, z: 0, len: 1.5, r: 0.34, color: [98, 118, 140], exp: [0.9, 0, 0] },
        { id: "flange-l", type: "cylX", x: -1.15, y: -0.9, z: 0, len: 0.22, r: 0.68, color: [72, 88, 106], exp: [-0.55, 0, 0] },
        { id: "flange-r", type: "cylX", x: 1.15, y: -0.9, z: 0, len: 0.22, r: 0.68, color: [72, 88, 106], exp: [0.55, 0, 0] },
        { id: "body", type: "box", x: 0, y: -0.9, z: 0, w: 1.9, h: 1.15, d: 1.15, color: [58, 92, 128], exp: [0, 0, 0], hotspot: "FCV-201-BODY" },
        { id: "bonnet", type: "cylY", x: 0, y: -0.05, z: 0, len: 0.72, r: 0.42, color: [78, 106, 136], exp: [0, 0.35, 0] },
        { id: "stem", type: "cylY", x: 0, y: 0.65, z: 0, len: 1.0, r: 0.1, color: [196, 206, 218], exp: [0, 0.65, 0] },
        { id: "yoke-l", type: "box", x: -0.45, y: 0.7, z: 0, w: 0.12, h: 1.1, d: 0.2, color: [60, 74, 90], exp: [-0.35, 0.7, 0] },
        { id: "yoke-r", type: "box", x: 0.45, y: 0.7, z: 0, w: 0.12, h: 1.1, d: 0.2, color: [60, 74, 90], exp: [0.35, 0.7, 0] },
        { id: "actuator-bot", type: "cylY", x: 0, y: 1.45, z: 0, len: 0.38, r: 1.15, color: [217, 107, 20], exp: [0, 1.05, 0] },
        { id: "actuator-top", type: "cylY", x: 0, y: 1.85, z: 0, len: 0.42, r: 1.12, color: [232, 126, 36], exp: [0, 1.55, 0], hotspot: "ACT-201" },
        { id: "positioner", type: "box", x: 0.85, y: 0.75, z: 0.48, w: 0.62, h: 0.54, d: 0.36, color: [30, 122, 92], exp: [0.95, 0.65, 0.65], hotspot: "ZC-201" },
        { id: "pos-screen", type: "box", x: 0.85, y: 0.8, z: 0.68, w: 0.38, h: 0.2, d: 0.04, color: [165, 228, 240], exp: [0.95, 0.65, 0.75] }
      ],
      hotspots: [
        {
          id: "FCV-201-BODY",
          label: "FCV-201",
          pos: [0, -0.9, 0.68],
          exp: [0, 0, 0],
          info: {
            ar: { tag: "FCV-201", name: "جسم صمام التحكم (Globe Valve)", range: "DN100 · PN40", fail: "FC (Fail Closed)", atex: "Ex d IIC T4", status: "في الخدمة (OK)", sap: "FLOC-V101-FCV201" },
            fr: { tag: "FCV-201", name: "Corps de vanne (Globe)", range: "DN100 · PN40", fail: "FC (Fail Closed)", atex: "Ex d IIC T4", status: "En service (OK)", sap: "FLOC-V101-FCV201" }
          }
        },
        {
          id: "ACT-201",
          label: "ACT-201",
          pos: [0, 2.08, 0],
          exp: [0, 1.55, 0],
          info: {
            ar: { tag: "ACT-201", name: "مشغّل هوائي بغشاء (Diaphragm)", range: "1.4 – 3.0 bar", fail: "Spring Return", atex: "Zone 1", status: "معايرة صالحة", sap: "EQ-300412" },
            fr: { tag: "ACT-201", name: "Actionneur pneumatique à membrane", range: "1.4 – 3.0 bar", fail: "Ressort de rappel", atex: "Zone 1", status: "Étalonné", sap: "EQ-300412" }
          }
        },
        {
          id: "ZC-201",
          label: "ZC-201",
          pos: [0.85, 0.75, 0.72],
          exp: [0.95, 0.65, 0.75],
          info: {
            ar: { tag: "ZC-201", name: "موضّع ذكي (HART Positioner)", range: "4–20 mA / 0–100%", fail: "Air 4.5 bar", atex: "Ex ia IIC T4", status: "الفتحة: 62%", sap: "EQ-300413" },
            fr: { tag: "ZC-201", name: "Positionneur intelligent HART", range: "4–20 mA / 0–100%", fail: "Air 4.5 bar", atex: "Ex ia IIC T4", status: "Ouverture : 62%", sap: "EQ-300413" }
          }
        }
      ]
    },
    pt: {
      nameAr: "مرسل ضغط PT-1042",
      nameFr: "Transmetteur de pression PT-1042",
      parts: [
        { id: "process-pipe", type: "cylX", x: 0, y: -1.75, z: 0, len: 3.4, r: 0.3, color: [98, 118, 140], exp: [0, -0.5, 0] },
        { id: "impulse", type: "cylY", x: 0, y: -1.15, z: 0, len: 0.9, r: 0.1, color: [158, 174, 190], exp: [0, -0.35, 0] },
        { id: "manifold", type: "box", x: 0, y: -0.55, z: 0, w: 0.95, h: 0.45, d: 0.55, color: [72, 88, 108], exp: [0, -0.1, 0], hotspot: "MNF-1042" },
        { id: "m-valve-l", type: "cylZ", x: -0.3, y: -0.55, z: 0.42, len: 0.35, r: 0.09, color: [24, 122, 92], exp: [-0.35, -0.1, 0.45] },
        { id: "m-valve-r", type: "cylZ", x: 0.3, y: -0.55, z: 0.42, len: 0.35, r: 0.09, color: [24, 122, 92], exp: [0.35, -0.1, 0.45] },
        { id: "sensor-flange", type: "box", x: 0, y: 0.08, z: 0, w: 0.85, h: 0.62, d: 0.62, color: [148, 162, 178], exp: [0, 0.25, 0] },
        { id: "neck", type: "cylY", x: 0, y: 0.62, z: 0, len: 0.45, r: 0.18, color: [110, 128, 148], exp: [0, 0.6, 0] },
        { id: "housing", type: "cylZ", x: 0, y: 1.25, z: 0, len: 0.92, r: 0.68, color: [36, 98, 152], exp: [0, 1.0, 0], hotspot: "PT-1042" },
        { id: "bezel", type: "cylZ", x: 0, y: 1.25, z: 0.52, len: 0.16, r: 0.58, color: [217, 107, 20], exp: [0, 1.0, 0.65] },
        { id: "lcd", type: "box", x: 0, y: 1.25, z: 0.61, w: 0.62, h: 0.36, d: 0.05, color: [176, 232, 238], exp: [0, 1.0, 0.85] },
        { id: "gland-l", type: "cylX", x: -0.78, y: 1.15, z: -0.1, len: 0.38, r: 0.12, color: [52, 64, 78], exp: [-0.6, 1.0, 0] },
        { id: "gland-r", type: "cylX", x: 0.78, y: 1.15, z: -0.1, len: 0.38, r: 0.12, color: [52, 64, 78], exp: [0.6, 1.0, 0] }
      ],
      hotspots: [
        {
          id: "PT-1042",
          label: "PT-1042",
          pos: [0, 1.25, 0.65],
          exp: [0, 1.0, 0.85],
          info: {
            ar: { tag: "PT-1042", name: "مرسل ضغط ذكي (HART)", range: "0 – 100 bar", fail: "NAMUR NE43", atex: "Ex ia IIC T4", status: "12.40 mA (52.5 bar)", sap: "FLOC-V101-PT1042" },
            fr: { tag: "PT-1042", name: "Transmetteur de pression HART", range: "0 – 100 bar", fail: "NAMUR NE43", atex: "Ex ia IIC T4", status: "12.40 mA (52.5 bar)", sap: "FLOC-V101-PT1042" }
          }
        },
        {
          id: "MNF-1042",
          label: "MNF-3V",
          pos: [0, -0.55, 0.55],
          exp: [0, -0.1, 0.55],
          info: {
            ar: { tag: "MNF-1042", name: "مانيفولد ثلاثي الصمامات (3-Valve)", range: "SS316L · 420 bar", fail: "Isolation/Vent", atex: "N/A", status: "فحص التسرب OK", sap: "EQ-300419" },
            fr: { tag: "MNF-1042", name: "Manifold 3 voies (Isolement/Purge)", range: "SS316L · 420 bar", fail: "Isolement/Purge", atex: "N/A", status: "Étanchéité OK", sap: "EQ-300419" }
          }
        }
      ]
    },
    skid: {
      nameAr: "وحدة فصل V-101",
      nameFr: "Skid séparateur V-101",
      parts: [
        { id: "skid-base", type: "box", x: 0, y: -1.45, z: 0, w: 4.8, h: 0.24, d: 2.2, color: [62, 74, 88], exp: [0, -0.65, 0] },
        { id: "leg-l", type: "box", x: -1.4, y: -0.95, z: 0, w: 0.32, h: 0.85, d: 1.25, color: [78, 92, 108], exp: [-0.4, -0.35, 0] },
        { id: "leg-r", type: "box", x: 1.4, y: -0.95, z: 0, w: 0.32, h: 0.85, d: 1.25, color: [78, 92, 108], exp: [0.4, -0.35, 0] },
        { id: "vessel", type: "cylX", x: 0, y: 0.05, z: 0, len: 3.6, r: 0.88, color: [164, 178, 194], exp: [0, 0.1, 0], hotspot: "V-101" },
        { id: "inlet-pipe", type: "cylX", x: -2.55, y: 0.15, z: 0, len: 1.4, r: 0.22, color: [48, 114, 168], exp: [-0.95, 0.1, 0] },
        { id: "gas-pipe", type: "cylY", x: 0.9, y: 1.35, z: 0, len: 1.15, r: 0.18, color: [217, 152, 24], exp: [0.35, 0.8, 0] },
        { id: "lt-box", type: "box", x: -0.6, y: 0.05, z: 1.05, w: 0.36, h: 0.72, d: 0.3, color: [24, 122, 92], exp: [-0.4, 0.1, 0.95], hotspot: "LT-101" },
        { id: "pt-top", type: "cylY", x: -0.5, y: 1.28, z: 0, len: 0.55, r: 0.16, color: [36, 98, 152], exp: [-0.25, 0.95, 0], hotspot: "PT-1042" },
        { id: "psv-top", type: "cylY", x: 0.25, y: 1.42, z: 0, len: 0.72, r: 0.22, color: [194, 54, 54], exp: [0.1, 1.15, 0], hotspot: "PSV-101" },
        { id: "out-pipe", type: "cylX", x: 2.55, y: -0.45, z: 0, len: 1.4, r: 0.2, color: [68, 96, 124], exp: [0.95, -0.25, 0] },
        { id: "fcv-out", type: "box", x: 2.25, y: -0.05, z: 0, w: 0.52, h: 0.6, d: 0.52, color: [217, 107, 20], exp: [0.95, 0.2, 0.4], hotspot: "FCV-201" }
      ],
      hotspots: [
        {
          id: "V-101",
          label: "V-101",
          pos: [0, 0.05, 0.92],
          exp: [0, 0.1, 0],
          info: {
            ar: { tag: "V-101", name: "وعاء فصل أفقي ثلاثي الطور", range: "Design: 45 bar / 120 °C", fail: "ASME VIII", atex: "Zone 1", status: "في التشغيل", sap: "FLOC-SEP-V101" },
            fr: { tag: "V-101", name: "Séparateur horizontal triphasique", range: "Design : 45 bar / 120 °C", fail: "ASME VIII", atex: "Zone 1", status: "En service", sap: "FLOC-SEP-V101" }
          }
        },
        {
          id: "LT-101",
          label: "LT-101",
          pos: [-0.6, 0.05, 1.26],
          exp: [-0.4, 0.1, 0.95],
          info: {
            ar: { tag: "LT-101", name: "مرسل مستوى بالضغط التفاضلي", range: "0 – 1500 mm", fail: "4–20 mA / HART", atex: "Ex ia IIC T4", status: "58% (OK)", sap: "FLOC-V101-LT101" },
            fr: { tag: "LT-101", name: "Transmetteur de niveau DP", range: "0 – 1500 mm", fail: "4–20 mA / HART", atex: "Ex ia IIC T4", status: "58% (OK)", sap: "FLOC-V101-LT101" }
          }
        },
        {
          id: "PSV-101",
          label: "PSV-101",
          pos: [0.25, 1.78, 0],
          exp: [0.1, 1.15, 0],
          info: {
            ar: { tag: "PSV-101", name: "صمام أمان ضد الضغط الزائد", range: "Set: 42.0 bar", fail: "Spring Loaded", atex: "Safety Device", status: "مختوم / ساري", sap: "EQ-PSV-101" },
            fr: { tag: "PSV-101", name: "Soupape de sécurité (PSV)", range: "Tarage : 42.0 bar", fail: "À ressort", atex: "Organe sécurité", status: "Plombée / Valide", sap: "EQ-PSV-101" }
          }
        },
        {
          id: "PT-1042",
          label: "PT-1042",
          pos: [-0.5, 1.58, 0],
          exp: [-0.25, 0.95, 0],
          info: {
            ar: { tag: "PT-1042", name: "مرسل ضغط الغاز", range: "0 – 60 bar", fail: "NAMUR NE43", atex: "Ex ia IIC T4", status: "32.4 bar", sap: "FLOC-V101-PT1042" },
            fr: { tag: "PT-1042", name: "Transmetteur pression gaz", range: "0 – 60 bar", fail: "NAMUR NE43", atex: "Ex ia IIC T4", status: "32.4 bar", sap: "FLOC-V101-PT1042" }
          }
        },
        {
          id: "FCV-201",
          label: "FCV-201",
          pos: [2.25, 0.25, 0.3],
          exp: [0.95, 0.2, 0.4],
          info: {
            ar: { tag: "FCV-201", name: "صمام تحكم الخروج", range: "DN100 · 4–20 mA", fail: "FC", atex: "Ex d IIC T4", status: "62%", sap: "FLOC-V101-FCV201" },
            fr: { tag: "FCV-201", name: "Vanne de régulation sortie", range: "DN100 · 4–20 mA", fail: "FC", atex: "Ex d IIC T4", status: "62%", sap: "FLOC-V101-FCV201" }
          }
        }
      ]
    }
  };

  function buildBoxFaces(x, y, z, w, h, d, color) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const v = [
      [x - hw, y - hh, z - hd], [x + hw, y - hh, z - hd],
      [x + hw, y + hh, z - hd], [x - hw, y + hh, z - hd],
      [x - hw, y - hh, z + hd], [x + hw, y - hh, z + hd],
      [x + hw, y + hh, z + hd], [x - hw, y + hh, z + hd]
    ];
    const quads = [
      [0, 3, 2, 1], [4, 5, 6, 7],
      [0, 1, 5, 4], [2, 3, 7, 6],
      [0, 4, 7, 3], [1, 2, 6, 5]
    ];
    return quads.map((q) => ({ pts: q.map((i) => v[i]), color }));
  }

  function buildCylFaces(part, segs = 16) {
    const faces = [];
    const { x, y, z, len, r, color, type } = part;
    const hl = len / 2;
    const ring = (offset) => {
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const c = Math.cos(a) * r, s = Math.sin(a) * r;
        if (type === "cylX") pts.push([x + offset, y + c, z + s]);
        else if (type === "cylY") pts.push([x + c, y + offset, z + s]);
        else pts.push([x + c, y + s, z + offset]);
      }
      return pts;
    };
    const r0 = ring(-hl), r1 = ring(hl);
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      faces.push({ pts: [r0[i], r0[j], r1[j], r1[i]], color });
    }
    faces.push({ pts: r0.slice().reverse(), color });
    faces.push({ pts: r1, color });
    return faces;
  }

  window.Viewer3D = {
    canvas: null,
    ctx: null,
    assetKey: "fcv",
    selectedHotspot: null,
    rotY: -0.58,
    rotX: 0.34,
    zoom: 120,
    explode: 0,
    xray: false,
    autoRotate: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    projectedHotspots: [],
    rafId: null,
    lang: "ar",
    onSelect: null,

    init(canvas, onSelect) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onSelect = onSelect;
      this.selectedHotspot = ASSETS[this.assetKey].hotspots[0].id;

      canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.dragMoved = false;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
        this.rotY += dx * 0.009;
        this.rotX = Math.max(-1.25, Math.min(1.25, this.rotX + dy * 0.009));
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });
      canvas.addEventListener("pointerup", (e) => {
        this.dragging = false;
        if (!this.dragMoved) this.pickHotspot(e);
      });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.zoom = Math.max(68, Math.min(220, this.zoom - e.deltaY * 0.08));
      }, { passive: false });

      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.loop();
      this.emitSelect();
    },

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.w = rect.width;
      this.h = rect.height;
    },

    setAsset(key) {
      if (!ASSETS[key]) return;
      this.assetKey = key;
      this.selectedHotspot = ASSETS[key].hotspots[0].id;
      this.emitSelect();
    },

    setCamera(preset) {
      if (preset === "iso") { this.rotY = -0.58; this.rotX = 0.34; this.zoom = 120; }
      else if (preset === "front") { this.rotY = 0; this.rotX = 0.06; this.zoom = 122; }
      else if (preset === "side") { this.rotY = Math.PI / 2; this.rotX = 0.08; this.zoom = 122; }
      else if (preset === "top") { this.rotY = 0; this.rotX = 1.18; this.zoom = 115; }
    },

    setLang(lang) {
      this.lang = lang;
      this.emitSelect();
    },

    getHotspots() {
      return ASSETS[this.assetKey].hotspots;
    },

    selectHotspot(id) {
      this.selectedHotspot = id;
      this.emitSelect();
    },

    emitSelect() {
      const hs = ASSETS[this.assetKey].hotspots.find((h) => h.id === this.selectedHotspot);
      if (this.onSelect && hs) this.onSelect(hs, ASSETS[this.assetKey].hotspots);
    },

    pickHotspot(e) {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      for (const h of this.projectedHotspots) {
        if (Math.hypot(px - h.x, py - h.y) <= 22) {
          this.selectHotspot(h.id);
          return;
        }
      }
    },

    project(p) {
      const cy = Math.cos(this.rotY), sy = Math.sin(this.rotY);
      const cx = Math.cos(this.rotX), sx = Math.sin(this.rotX);
      const x1 = p[0] * cy - p[2] * sy;
      const z1 = p[0] * sy + p[2] * cy;
      const y2 = p[1] * cx - z1 * sx;
      const z2 = p[1] * sx + z1 * cx;
      const dist = 7.8;
      const scale = (this.zoom * (Math.min(this.w, this.h) / 480)) * (dist / (dist + z2));
      return {
        x: this.w * 0.5 + x1 * scale,
        y: this.h * 0.54 - y2 * scale,
        z: z2,
        vx: x1, vy: y2, vz: z2
      };
    },

    loop() {
      if (this.autoRotate && !this.dragging) {
        this.rotY += 0.004;
      }
      this.render();
      this.rafId = requestAnimationFrame(() => this.loop());
    },

    render() {
      if (!this.w || !this.h) this.resize();
      const ctx = this.ctx;
      const w = this.w || 800, h = this.h || 450;

      // Clean industrial studio backdrop
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "#1f2e40");
      grad.addColorStop(1, "#0d151e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle floor reference ring
      ctx.save();
      ctx.strokeStyle = "rgba(138, 168, 198, 0.14)";
      ctx.lineWidth = 1;
      for (let g = -3; g <= 3; g++) {
        const a = this.project([g, -2.0, -3]), b = this.project([g, -2.0, 3]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        const c = this.project([-3, -2.0, g]), d = this.project([3, -2.0, g]);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      ctx.restore();

      const asset = ASSETS[this.assetKey];
      const e = this.explode / 100;
      const faces = [];

      for (const part of asset.parts) {
        const ex = part.exp[0] * e, ey = part.exp[1] * e, ez = part.exp[2] * e;
        const shifted = { ...part, x: part.x + ex, y: part.y + ey, z: part.z + ez };
        const pf = part.type === "box"
          ? buildBoxFaces(shifted.x, shifted.y, shifted.z, part.w, part.h, part.d, part.color)
          : buildCylFaces(shifted, 16);
        for (const f of pf) {
          const pp = f.pts.map((pt) => this.project(pt));
          const avgZ = pp.reduce((acc, p) => acc + p.z, 0) / pp.length;
          // Normal in view space for simple Lambert + specular shading
          const ax = pp[1].vx - pp[0].vx, ay = pp[1].vy - pp[0].vy, az = pp[1].vz - pp[0].vz;
          const bx = pp[2].vx - pp[0].vx, by = pp[2].vy - pp[0].vy, bz = pp[2].vz - pp[0].vz;
          let nx = ay * bz - az * by;
          let ny = az * bx - ax * bz;
          let nz = ax * by - ay * bx;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl; ny /= nl; nz /= nl;
          if (nz > 0) { nx = -nx; ny = -ny; nz = -nz; }
          const lx = -0.45, ly = 0.65, lz = -0.6;
          const diff = Math.max(0.18, Math.min(1, nx * lx + ny * ly + nz * lz));
          faces.push({ pp, avgZ, color: f.color, light: 0.34 + diff * 0.72 });
        }
      }

      faces.sort((a, b) => b.avgZ - a.avgZ);

      for (const f of faces) {
        const [r, g, b] = f.color;
        ctx.beginPath();
        f.pp.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        if (this.xray) {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.2)`;
          ctx.strokeStyle = `rgba(${Math.min(255, r + 80)}, ${Math.min(255, g + 80)}, ${Math.min(255, b + 80)}, 0.55)`;
          ctx.lineWidth = 0.9;
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgb(${Math.min(255, Math.round(r * f.light))}, ${Math.min(255, Math.round(g * f.light))}, ${Math.min(255, Math.round(b * f.light))})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(12, 20, 30, 0.22)`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      // Draw hotspots
      this.projectedHotspots = [];
      for (const hs of asset.hotspots) {
        const p = this.project([
          hs.pos[0] + hs.exp[0] * e,
          hs.pos[1] + hs.exp[1] * e,
          hs.pos[2] + hs.exp[2] * e
        ]);
        const isActive = hs.id === this.selectedHotspot;
        this.projectedHotspots.push({ id: hs.id, x: p.x, y: p.y });

        ctx.beginPath();
        ctx.arc(p.x, p.y, isActive ? 9 : 6, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? "#eb8226" : "#2ab388";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        ctx.save();
        ctx.textAlign = "left";
        ctx.direction = "ltr";
        ctx.font = "600 11px 'IBM Plex Mono', monospace";
        const tw = ctx.measureText(hs.label).width + 14;
        const bx = p.x + 15;
        ctx.fillStyle = isActive ? "rgba(217, 107, 20, 0.94)" : "rgba(16, 25, 36, 0.88)";
        ctx.fillRect(bx, p.y - 10, tw, 20);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(hs.label, bx + 7, p.y + 4);
        ctx.restore();
      }

      // Axis gizmo
      const ox = 42, oy = h - 48, al = 24;
      const axes = [
        { v: [1, 0, 0], c: "#ef5a5a", l: "X" },
        { v: [0, 1, 0], c: "#3ac48f", l: "Y" },
        { v: [0, 0, 1], c: "#58a6f2", l: "Z" }
      ];
      const cy = Math.cos(this.rotY), sy = Math.sin(this.rotY);
      const cx = Math.cos(this.rotX), sx = Math.sin(this.rotX);
      for (const a of axes) {
        const x1 = a.v[0] * cy - a.v[2] * sy;
        const z1 = a.v[0] * sy + a.v[2] * cy;
        const y2 = a.v[1] * cx - z1 * sx;
        const ex = ox + x1 * al, ey = oy - y2 * al;
        ctx.strokeStyle = a.c;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = a.c;
        ctx.font = "600 10px monospace";
        ctx.fillText(a.l, ex + (x1 >= 0 ? 4 : -10), ey + (y2 >= 0 ? -3 : 9));
      }
    }
  };
})();
