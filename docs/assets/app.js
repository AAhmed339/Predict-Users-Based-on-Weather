(() => {
  "use strict";

  const T = {
    en: {
      title: "Weather → Riders", subtitle: "Hourly demand forecast console",
      loading: "Loading forecast data…",
      loadError: "Could not load data/dashboard.json. If you opened the file directly, serve the folder instead: python -m http.server -d docs",
      h1: "How much does the weather move bike-share demand?",
      lead: "Two years of hourly rentals from Washington D.C.'s Capital Bikeshare, joined with weather readings. The model is trained on Jan 2011 – Aug 2012 and scored on the four months it never saw.",
      kRides: "rentals analysed", kHours: "hourly records", kMae: "hold-out MAE (riders/hour)", kGain: "lower error once weather is added",
      simTitle: "What-if simulator", simNote: "Predictions from the trained model for a typical 2012 day. Wind is held at the median.",
      sky: "Sky", dayType: "Day type", temp: "Temperature", hum: "Humidity", hour: "Hour",
      ridersHr: "riders / hour", workday: "Working day", offday: "Weekend / holiday",
      w1: "Clear", w2: "Mist / cloudy", w3: "Rain / snow",
      vsClear: (d) => d === 0 ? "Same as a clear sky at this hour." : `${d > 0 ? "+" : "−"}${Math.abs(d)}% vs a clear sky at this hour.`,
      tempTitle: "Temperature sets the ceiling", tempHint: "Average riders per hour by air temperature band (°C), bands with 30+ hours",
      humTitle: "Humid hours run quieter", humHint: "Average riders per hour by relative humidity (%), bands with 30+ hours",
      rainTitle: "Rain cuts the evening peak", rainHint: "Average riders by hour of day, per sky condition",
      commuteTitle: "Commuters vs leisure riders", commuteHint: "Working days peak at 8:00 and 17:00; weekends peak mid-afternoon",
      valTitle: "Validation on unseen months", valNote: "Daily totals, Sep – Dec 2012. The model never saw these dates during training.",
      actual: "Actual", predicted: "Predicted",
      cmpTitle: "Model comparison", cmpHint: "Hold-out error, lower MAE is better",
      model: "Model",
      m_hourly_profile_baseline: "Hourly profile (no weather)",
      m_linear_regression: "Linear regression",
      m_gradient_boosting_calendar_only: "Gradient boosting, calendar only",
      m_gradient_boosting_weather_calendar: "Gradient boosting, weather + calendar",
      cv: (c) => `Time-series cross-validation on the training period (${c.folds} expanding folds): MAE ${c.mae_mean} ± ${c.mae_std}, R² ${c.r2_mean} ± ${c.r2_std}.`,
      impTitle: "What the model relies on", impHint: "Permutation importance: extra error (riders/hour) when a feature is shuffled",
      f_hour: "Hour", f_temp_c: "Temperature", f_workingday: "Working day", f_weekday: "Weekday",
      f_humidity_pct: "Humidity", f_weather: "Sky condition", f_wind_kmh: "Wind", f_holiday: "Holiday", f_year: "Year",
      lessonTitle: "Where this started",
      lessonText: "The original notebook fitted a linear regression on five hand-made rows (temperature, humidity, hour → users) and predicted 377 users for 28 °C, 55 % humidity at 18:00. That example is kept in the repository and covered by a test. This console extends the same idea to 17,379 real hours with proper time-based validation.",
      role: "Data Analytics | Business Intelligence | Artificial Intelligence",
      source: "Data: UCI Bike Sharing Dataset (Fanaee-T & Gama, 2013), CC BY 4.0",
      riders: "riders", hours: "hours", langBtn: "العربية",
    },
    ar: {
      title: "الطقس ← المستخدمون", subtitle: "لوحة توقع الطلب بالساعة",
      loading: "جارٍ تحميل بيانات التوقع…",
      loadError: "تعذر تحميل data/dashboard.json. إذا فتحت الملف مباشرة فشغّل المجلد عبر خادم محلي: python -m http.server -d docs",
      h1: "إلى أي حد يغيّر الطقس الطلب على الدراجات المشتركة؟",
      lead: "بيانات سنتين من الإيجارات بالساعة لنظام Capital Bikeshare في واشنطن، مع قراءات الطقس لكل ساعة. دُرّب النموذج على الفترة من يناير 2011 إلى أغسطس 2012، وقِيس أداؤه على أربعة أشهر لم يرها أثناء التدريب.",
      kRides: "رحلة محللة", kHours: "سجل بالساعة", kMae: "متوسط الخطأ المطلق على بيانات الاختبار (مستخدم/ساعة)", kGain: "انخفاض الخطأ بعد إضافة الطقس",
      simTitle: "محاكي السيناريوهات", simNote: "توقعات النموذج المدرَّب ليوم نموذجي في 2012، مع تثبيت سرعة الرياح عند الوسيط.",
      sky: "حالة الجو", dayType: "نوع اليوم", temp: "درجة الحرارة", hum: "الرطوبة", hour: "الساعة",
      ridersHr: "مستخدم / ساعة", workday: "يوم عمل", offday: "عطلة",
      w1: "صافٍ", w2: "ضباب / غائم", w3: "مطر / ثلج",
      vsClear: (d) => d === 0 ? "مماثل للجو الصافي في الساعة نفسها." : `${d > 0 ? "+" : "−"}${Math.abs(d)}٪ مقارنة بالجو الصافي في الساعة نفسها.`,
      tempTitle: "الحرارة تحدد سقف الطلب", tempHint: "متوسط المستخدمين في الساعة حسب نطاق درجة الحرارة (°م)، للنطاقات التي تضم 30 ساعة فأكثر",
      humTitle: "الساعات الرطبة أهدأ", humHint: "متوسط المستخدمين في الساعة حسب الرطوبة النسبية (٪)، للنطاقات التي تضم 30 ساعة فأكثر",
      rainTitle: "المطر يقلّص ذروة المساء", rainHint: "متوسط المستخدمين حسب ساعة اليوم لكل حالة جوية",
      commuteTitle: "المتنقلون للعمل مقابل مستخدمي الترفيه", commuteHint: "أيام العمل تبلغ ذروتها 8:00 و17:00، والعطلات بعد الظهر",
      valTitle: "التحقق على أشهر لم يرها النموذج", valNote: "الإجمالي اليومي من سبتمبر إلى ديسمبر 2012، ولم تدخل هذه التواريخ في التدريب.",
      actual: "الفعلي", predicted: "المتوقع",
      cmpTitle: "مقارنة النماذج", cmpHint: "الخطأ على بيانات الاختبار، والأقل أفضل",
      model: "النموذج",
      m_hourly_profile_baseline: "متوسط الساعة (بدون طقس)",
      m_linear_regression: "انحدار خطي",
      m_gradient_boosting_calendar_only: "تعزيز تدرجي، تقويم فقط",
      m_gradient_boosting_weather_calendar: "تعزيز تدرجي، طقس + تقويم",
      cv: (c) => `تحقق متقاطع زمني على فترة التدريب (${c.folds} طيات متوسعة): متوسط الخطأ المطلق <bdi dir="ltr">${c.mae_mean} ± ${c.mae_std}</bdi>، ومعامل التحديد <bdi dir="ltr">R² = ${c.r2_mean} ± ${c.r2_std}</bdi>.`,
      impTitle: "على ماذا يعتمد النموذج", impHint: "أهمية التبديل: الخطأ الإضافي (مستخدم/ساعة) عند خلط قيم الخاصية",
      f_hour: "الساعة", f_temp_c: "الحرارة", f_workingday: "يوم عمل", f_weekday: "يوم الأسبوع",
      f_humidity_pct: "الرطوبة", f_weather: "حالة الجو", f_wind_kmh: "الرياح", f_holiday: "إجازة رسمية", f_year: "السنة",
      lessonTitle: "نقطة البداية",
      lessonText: "بدأ المشروع بدفتر Jupyter يطبق انحدارًا خطيًا على خمسة صفوف مُدخلة يدويًا (الحرارة والرطوبة والساعة ← عدد المستخدمين)، وتوقع 377 مستخدمًا عند 28 °م ورطوبة 55٪ في الساعة 18:00. بقي هذا المثال في المستودع ويغطيه اختبار آلي، وتوسّع هذه اللوحة الفكرة نفسها إلى 17,379 ساعة حقيقية مع تحقق زمني سليم.",
      role: "تحليل البيانات | ذكاء الأعمال | الذكاء الاصطناعي",
      source: "البيانات: UCI Bike Sharing Dataset ‏(Fanaee-T & Gama, 2013)، رخصة CC BY 4.0",
      riders: "مستخدم", hours: "ساعة", langBtn: "English",
    },
  };

  const COLORS = { 1: "var(--clear)", 2: "var(--mist)", 3: "var(--rain)" };
  const NS = "http://www.w3.org/2000/svg";
  let lang = new URLSearchParams(location.search).get("lang") === "ar" ? "ar" : (localStorage.getItem("wr-lang") || "en");
  let D = null;
  const state = { weather: 1, workingday: 1 };
  const $ = (id) => document.getElementById(id);
  const t = (k) => T[lang][k];
  const fmt = (n) => Math.round(n).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-US");

  const tip = document.createElement("div");
  tip.className = "tip";
  document.body.appendChild(tip);
  const showTip = (e, text) => { tip.textContent = text; tip.style.display = "block"; tip.style.left = e.clientX + 12 + "px"; tip.style.top = e.clientY - 28 + "px"; };
  const hideTip = () => { tip.style.display = "none"; };

  function el(name, attrs = {}, parent) {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  }
  function text(parent, x, y, s, attrs = {}) { const n = el("text", { x, y, ...attrs }, parent); n.textContent = s; return n; }
  function svg(host, w, h) { host.innerHTML = ""; return el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img" }, host); }
  const niceStep = (v) => { const p = Math.pow(10, Math.floor(Math.log10(v / 4))); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((st) => st * 4 >= v); };
  const niceMax = (v) => niceStep(v) * 4;

  function yGrid(s, m, w, h, max, ticks = 4) {
    for (let i = 0; i <= ticks; i++) {
      const v = max * i / ticks, y = h - m.b - (h - m.t - m.b) * i / ticks;
      el("line", { x1: m.l, x2: w - m.r, y1: y, y2: y, class: "grid" }, s);
      text(s, m.l - 6, y + 4, fmt(v), { "text-anchor": "end" });
    }
  }

  function bars(host, items, { color = "var(--sun)", w = 520, h = 240, label } = {}) {
    const s = svg(host, w, h), m = { t: 16, r: 8, b: 30, l: 40 };
    const max = niceMax(Math.max(...items.map((d) => d.v)));
    yGrid(s, m, w, h, max);
    const bw = (w - m.l - m.r) / items.length;
    items.forEach((d, i) => {
      const bh = (h - m.t - m.b) * d.v / max, x = m.l + i * bw + bw * 0.14, y = h - m.b - bh;
      const r = el("rect", { x, y, width: bw * 0.72, height: bh, rx: 3, fill: d.color || color }, s);
      r.addEventListener("mousemove", (e) => showTip(e, label(d)));
      r.addEventListener("mouseleave", hideTip);
      text(s, x + bw * 0.36, y - 4, fmt(d.v), { "text-anchor": "middle", class: "lbl" });
      text(s, x + bw * 0.36, h - m.b + 16, d.k, { "text-anchor": "middle" });
    });
  }

  function lines(host, series, { w = 520, h = 240, xs, xLabel = (i) => i, xTicks = 6, marker } = {}) {
    const s = svg(host, w, h), m = { t: 14, r: 12, b: 28, l: 46 };
    const n = series[0].values.length;
    const max = niceMax(Math.max(...series.flatMap((d) => d.values)));
    yGrid(s, m, w, h, max);
    const X = (i) => m.l + (w - m.l - m.r) * i / (n - 1);
    const Y = (v) => h - m.b - (h - m.t - m.b) * v / max;
    const step = Math.max(1, Math.round((n - 1) / xTicks));
    for (let i = 0; i < n; i += step) text(s, X(i), h - m.b + 16, xLabel(i), { "text-anchor": "middle" });
    series.forEach((d) => {
      const path = d.values.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
      el("path", { d: path, fill: "none", stroke: d.color, "stroke-width": d.width || 2.2, "stroke-dasharray": d.dash || "", "stroke-linejoin": "round" }, s);
    });
    if (marker != null) {
      const v = series[0].values[marker];
      el("line", { x1: X(marker), x2: X(marker), y1: m.t, y2: h - m.b, stroke: "var(--ink)", "stroke-dasharray": "3 3", opacity: 0.5 }, s);
      el("circle", { cx: X(marker), cy: Y(v), r: 5, fill: series[0].color, stroke: "#fff", "stroke-width": 2 }, s);
    }
    const hit = el("rect", { x: m.l, y: m.t, width: w - m.l - m.r, height: h - m.t - m.b, fill: "transparent" }, s);
    hit.addEventListener("mousemove", (e) => {
      const r = hit.getBoundingClientRect(), i = Math.round((e.clientX - r.left) / r.width * (n - 1));
      showTip(e, `${xs ? xs[i] : xLabel(i)} · ` + series.map((d) => `${d.name}: ${fmt(d.values[i])}`).join(" · "));
    });
    hit.addEventListener("mouseleave", hideTip);
  }

  function legend(host, items) {
    $(host).innerHTML = items.map((d) => `<span><i style="background:${d.color}"></i>${d.name}</span>`).join("");
  }

  const hourLabel = (i) => `${String(i).padStart(2, "0")}:00`;

  function gridValue(wd, w, ti, hi, hour) {
    const g = D.simulator, nt = g.temps.length, nh = g.humidity.length;
    return g.values[((((wd * 3 + (w - 1)) * nt + ti) * nh + hi) * 24) + hour];
  }

  function renderSim() {
    const ti = +$("temp").value, hi = +$("hum").value, hour = +$("hour").value;
    $("tempOut").textContent = `${D.simulator.temps[ti]} °C`;
    $("humOut").textContent = `${D.simulator.humidity[hi]} %`;
    $("hourOut").textContent = hourLabel(hour);
    const curve = [...Array(24).keys()].map((h) => gridValue(state.workingday, state.weather, ti, hi, h));
    const clear = [...Array(24).keys()].map((h) => gridValue(state.workingday, 1, ti, hi, h));
    $("pred").textContent = fmt(curve[hour]);
    $("pred").style.color = COLORS[state.weather];
    const delta = clear[hour] ? Math.round((curve[hour] - clear[hour]) / clear[hour] * 100) : 0;
    $("delta").textContent = state.weather === 1 ? "" : t("vsClear")(delta);
    const series = [{ name: t("w" + state.weather), values: curve, color: COLORS[state.weather], width: 3 }];
    if (state.weather !== 1) series.push({ name: t("w1"), values: clear, color: "var(--clear)", dash: "5 4", width: 1.6 });
    lines($("simChart"), series, { h: 220, xLabel: hourLabel, marker: hour });
  }

  function segButtons(id, opts, key) {
    const host = $(id);
    host.innerHTML = "";
    opts.forEach(([val, label]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label;
      b.setAttribute("aria-pressed", String(state[key] === val));
      b.addEventListener("click", () => { state[key] = val; segButtons(id, opts, key); renderSim(); });
      host.appendChild(b);
    });
  }

  function renderAll() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((n) => { const v = t(n.dataset.i18n); if (typeof v === "string") n.textContent = v; });
    $("lang").textContent = t("langBtn");
    if (!D) return;

    const s = D.scores, full = s.gradient_boosting_weather_calendar, cal = s.gradient_boosting_calendar_only;
    const gain = Math.round((1 - full.mae / cal.mae) * 100);
    $("kpis").innerHTML = [
      [fmt(D.dataset.total_rides), t("kRides")], [fmt(D.dataset.hours), t("kHours")],
      [full.mae.toFixed(1), t("kMae")], [`${gain}%`, t("kGain"), "accent"],
    ].map(([v, l, c]) => `<div class="kpi ${c || ""}"><b>${v}</b><span>${l}</span></div>`).join("");

    segButtons("weather", [[1, t("w1")], [2, t("w2")], [3, t("w3")]], "weather");
    segButtons("daytype", [[1, t("workday")], [0, t("offday")]], "workingday");
    renderSim();

    const P = D.profiles;
    bars($("tempChart"), P.temperature.map((d) => ({ k: `${d.from}–${d.to}`, v: d.avg, n: d.hours })),
      { label: (d) => `${d.k} °C · ${fmt(d.v)} ${t("riders")} · ${fmt(d.n)} ${t("hours")}` });
    bars($("humChart"), P.humidity.map((d) => ({ k: `${d.from}`, v: d.avg, n: d.hours })),
      { color: "var(--rain)", label: (d) => `${d.k}% · ${fmt(d.v)} ${t("riders")} · ${fmt(d.n)} ${t("hours")}` });

    const rain = [1, 2, 3].map((w) => ({ name: t("w" + w), values: P.hourly_by_weather[w], color: COLORS[w] }));
    legend("rainLegend", rain);
    lines($("rainChart"), rain, { xLabel: hourLabel });
    const days = [
      { name: t("workday"), values: P.hourly_workday, color: "var(--ink)" },
      { name: t("offday"), values: P.hourly_offday, color: "var(--sun)" },
    ];
    legend("dayLegend", days);
    lines($("dayChart"), days, { xLabel: hourLabel });

    const V = D.test_daily;
    const val = [
      { name: t("actual"), values: V.actual, color: "var(--cloud)", width: 2.4 },
      { name: t("predicted"), values: V.predicted, color: "var(--sun)", width: 2 },
    ];
    legend("valLegend", val);
    lines($("valChart"), val, { w: 1080, h: 260, xs: V.dates, xLabel: (i) => V.dates[i].slice(5), xTicks: 12 });

    const order = ["hourly_profile_baseline", "linear_regression", "gradient_boosting_calendar_only", "gradient_boosting_weather_calendar"];
    const maxMae = Math.max(...order.map((k) => s[k].mae));
    $("cmpTable").innerHTML = `<thead><tr><th>${t("model")}</th><th>MAE</th><th>RMSE</th><th>R²</th><th></th></tr></thead><tbody>` +
      order.map((k) => `<tr class="${k === "gradient_boosting_weather_calendar" ? "best" : ""}"><td>${t("m_" + k)}</td>` +
        `<td class="num">${s[k].mae.toFixed(1)}</td><td class="num">${s[k].rmse.toFixed(1)}</td><td class="num">${s[k].r2.toFixed(3)}</td>` +
        `<td style="width:22%"><div class="bar" style="width:${(s[k].mae / maxMae * 100).toFixed(0)}%"></div></td></tr>`).join("") + "</tbody>";
    $("cvNote").innerHTML = D.cv && D.cv.folds ? t("cv")(D.cv) : "";

    const imp = D.importance.filter((d) => d.feature !== "year");
    hbars($("impChart"), imp.map((d) => ({ k: t("f_" + d.feature), v: d.mae_increase, weather: ["temp_c", "humidity_pct", "wind_kmh", "weather"].includes(d.feature) })));
  }

  function hbars(host, items) {
    const w = 520, rowH = 26, h = items.length * rowH + 10, m = { l: 110, r: 50 };
    const s = svg(host, w, h), max = Math.max(...items.map((d) => d.v));
    const rtl = lang === "ar";
    items.forEach((d, i) => {
      const y = 4 + i * rowH, bw = (w - m.l - m.r) * d.v / max;
      el("rect", { x: m.l, y, width: Math.max(bw, 1), height: rowH - 9, rx: 3, fill: d.weather ? "var(--rain)" : "var(--cloud)" }, s);
      text(s, m.l - 8, y + 13, d.k, { "text-anchor": rtl ? "start" : "end", class: "lbl", direction: rtl ? "rtl" : "ltr" });
      text(s, m.l + bw + 6, y + 13, d.v.toFixed(1));
    });
  }

  ["temp", "hum", "hour"].forEach((id) => $(id).addEventListener("input", renderSim));
  $("lang").addEventListener("click", () => {
    lang = lang === "en" ? "ar" : "en";
    localStorage.setItem("wr-lang", lang);
    renderAll();
  });

  renderAll();
  fetch("data/dashboard.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((json) => {
      D = json;
      $("status").remove();
      document.querySelectorAll("main > section[hidden]").forEach((n) => n.hidden = false);
      $("app").setAttribute("aria-busy", "false");
      renderAll();
      let to; window.addEventListener("resize", () => { clearTimeout(to); to = setTimeout(renderAll, 150); });
    })
    .catch(() => { const st = $("status"); st.className = "status error"; st.dataset.i18n = "loadError"; st.textContent = t("loadError"); });
})();
