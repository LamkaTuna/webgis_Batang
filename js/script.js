/* WebGIS Padi Kabupaten Batang 2025
   Data statistik: Badan Pusat Statistik Kabupaten Batang (satuan hektare). */

const DATA = [
  { nama: "Wonotunggal", tanam: 1853.5, puso: 7.5,  panen: 1791.0 },
  { nama: "Bandar",      tanam: 2526.6, puso: 3.0,  panen: 2404.5 },
  { nama: "Blado",       tanam: 2119.8, puso: 0.0,  panen: 2121.2 },
  { nama: "Reban",       tanam: 1609.0, puso: 0.0,  panen: 1529.1 },
  { nama: "Bawang",      tanam: 1862.8, puso: 0.0,  panen: 1875.5 },
  { nama: "Tersono",     tanam: 3538.3, puso: 0.0,  panen: 3680.0 },
  { nama: "Gringsing",   tanam: 4203.1, puso: 44.0, panen: 4159.1 },
  { nama: "Limpung",     tanam: 2708.6, puso: 15.0, panen: 2891.4 },
  { nama: "Banyuputih",  tanam: 874.2,  puso: 0.0,  panen: 759.9 },
  { nama: "Subah",       tanam: 2599.0, puso: 0.0,  panen: 2151.0 },
  { nama: "Pecalungan",  tanam: 1649.7, puso: 14.0, panen: 1431.6 },
  { nama: "Tulis",       tanam: 2656.0, puso: 0.0,  panen: 2857.2 },
  { nama: "Kandeman",    tanam: 1784.7, puso: 3.0,  panen: 1863.8 },
  { nama: "Batang",      tanam: 2163.7, puso: 25.0, panen: 1840.7 },
  { nama: "Warungasem",  tanam: 1869.9, puso: 0.4,  panen: 1955.4 }
];

const IND = {
  tanam: { label: "Luas Tanam", color: "#2d6a4f" },
  puso:  { label: "Luas Puso",  color: "#b23a48" },
  panen: { label: "Luas Panen", color: "#d4a017" }
};
const KEYS = Object.keys(IND);

const fmt = n => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtHa = n => fmt(n) + " ha";
const $ = s => document.querySelector(s);

/* Total dihitung dari data lalu dibulatkan 1 desimal (hasil sama dengan total yang diberikan) */
const TOTAL = {};
KEYS.forEach(k => { TOTAL[k] = Math.round(DATA.reduce((a, d) => a + d[k], 0) * 10) / 10; });

/* ---------- Kartu ringkasan ---------- */
function renderCards() {
  KEYS.forEach(k => {
    $("#total-" + k).textContent = fmtHa(TOTAL[k]);
    const top = DATA.reduce((a, b) => (b[k] > a[k] ? b : a));
    let note = "Tertinggi: " + top.nama + " (" + fmtHa(top[k]) + ")";
    if (k === "puso") {
      const n = DATA.filter(d => d.puso > 0).length;
      note += ". Puso tercatat di " + n + " kecamatan.";
    }
    $("#note-" + k).textContent = note;
  });
  $("#total-kec").textContent = DATA.length;
  $("#f-tanam").textContent = fmt(TOTAL.tanam);
  $("#f-puso").textContent = fmt(TOTAL.puso);
  $("#f-panen").textContent = fmt(TOTAL.panen);
}

/* ---------- Tabel: pencarian dan pengurutan ---------- */
let sortKey = "nama", sortDir = "asc";

function renderTable() {
  const q = $("#search").value.trim().toLowerCase();
  const rows = DATA.filter(d => d.nama.toLowerCase().includes(q));
  rows.sort((a, b) => {
    const r = sortKey === "nama" ? a.nama.localeCompare(b.nama, "id") : a[sortKey] - b[sortKey];
    return sortDir === "asc" ? r : -r;
  });
  $("#tbody").innerHTML = rows.map(d =>
    "<tr><td>" + d.nama + "</td><td>" + fmt(d.tanam) + "</td><td>" + fmt(d.puso) + "</td><td>" + fmt(d.panen) + "</td></tr>"
  ).join("");
  $("#empty").hidden = rows.length > 0;
  $("#count").textContent = "Menampilkan " + rows.length + " dari " + DATA.length + " kecamatan";
  $("#sort").value = sortKey + "-" + sortDir;
  document.querySelectorAll("thead th").forEach(th => {
    th.classList.remove("asc", "desc");
    if (th.dataset.key === sortKey) th.classList.add(sortDir);
  });
}

function initTable() {
  $("#search").addEventListener("input", renderTable);
  $("#sort").addEventListener("change", e => {
    [sortKey, sortDir] = e.target.value.split("-");
    renderTable();
  });
  document.querySelectorAll("thead th").forEach(th => {
    th.addEventListener("click", () => {
      const k = th.dataset.key;
      if (sortKey === k) sortDir = sortDir === "asc" ? "desc" : "asc";
      else { sortKey = k; sortDir = k === "nama" ? "asc" : "desc"; }
      renderTable();
    });
  });
  renderTable();
}

/* ---------- Grafik (Chart.js, dengan cadangan file lokal) ---------- */
let chart = null, chartMode = "semua";

function loadChartLib() {
  return new Promise(resolve => {
    if (window.Chart) return resolve(true);
    const s = document.createElement("script");
    s.src = "js/chart.umd.min.js";
    s.onload = () => resolve(!!window.Chart);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

function drawChart() {
  const keys = chartMode === "semua" ? KEYS : [chartMode];
  const cfg = {
    type: "bar",
    data: {
      labels: DATA.map(d => d.nama),
      datasets: keys.map(k => ({
        label: IND[k].label + " (ha)",
        data: DATA.map(d => d[k]),
        backgroundColor: IND[k].color,
        borderRadius: 3
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "top" },
        tooltip: { callbacks: { label: c => " " + c.dataset.label.replace(" (ha)", "") + ": " + fmtHa(c.parsed.y) } }
      },
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "Luas (ha)" },
             ticks: { callback: v => v.toLocaleString("id-ID") } },
        x: { ticks: { maxRotation: 60, minRotation: 40 } }
      }
    }
  };
  if (chart) chart.destroy();
  chart = new Chart($("#chart"), cfg);
}

async function initChart() {
  const ok = await loadChartLib();
  if (!ok) { $("#chartWarn").hidden = false; return; }
  drawChart();
  document.querySelectorAll("#chartTabs button").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#chartTabs button").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      chartMode = b.dataset.mode;
      drawChart();
    });
  });
}

/* ---------- Navigasi dan peta ---------- */
function initNav() {
  const nav = $("#nav"), btn = $("#menuBtn");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  }));
  const links = [...nav.querySelectorAll("a")];
  const obs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section").forEach(s => obs.observe(s));

  const frame = $("#mapIframe"), open = $("#mapOpen");
  document.querySelectorAll("#mapTabs button").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#mapTabs button").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      const k = b.dataset.map;
      const url = "map/map_" + k + "/index.html";
      frame.src = url;
      frame.title = "Peta " + IND[k].label.toLowerCase() + " padi Kabupaten Batang";
      open.href = url;
    });
  });

  $("#fsBtn").addEventListener("click", () => {
    const f = $("#mapFrame");
    if (document.fullscreenElement) document.exitFullscreen();
    else if (f.requestFullscreen) f.requestFullscreen();
  });
}

/* ---------- Temuan dan kesimpulan (dihitung dari data) ---------- */
const fmtPct = n => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + "%";
function renderTemuan() {
  const max = k => DATA.reduce((a, b) => (b[k] > a[k] ? b : a));
  const min = k => DATA.reduce((a, b) => (b[k] < a[k] ? b : a));
  const byTanam = [...DATA].sort((a, b) => b.tanam - a.tanam);
  const top3 = byTanam.slice(0, 3);
  const top3Sum = top3.reduce((a, d) => a + d.tanam, 0);
  const puso = DATA.filter(d => d.puso > 0);
  const lebih = DATA.filter(d => d.panen > d.tanam);
  const rPanen = TOTAL.panen / TOTAL.tanam * 100, rPuso = TOTAL.puso / TOTAL.tanam * 100;
  const li = a => a.map(t => "<li>" + t + "</li>").join("");

  $("#temuanList").innerHTML = li([
    "<b>Luas tanam:</b> terluas di " + max("tanam").nama + " (" + fmtHa(max("tanam").tanam) + ") dan tersempit di " + min("tanam").nama + " (" + fmtHa(min("tanam").tanam) + "). Tiga kecamatan terluas (" + top3.map(d => d.nama).join(", ") + ") menyumbang " + fmtPct(top3Sum / TOTAL.tanam * 100) + " dari total luas tanam.",
    "<b>Luas panen:</b> terluas di " + max("panen").nama + " (" + fmtHa(max("panen").panen) + ") dan tersempit di " + min("panen").nama + " (" + fmtHa(min("panen").panen) + "). Total luas panen setara " + fmtPct(rPanen) + " dari total luas tanam.",
    "<b>Luas puso:</b> tercatat di " + puso.length + " dari " + DATA.length + " kecamatan dan tidak ada di " + (DATA.length - puso.length) + " kecamatan lainnya. Tertinggi di " + max("puso").nama + " (" + fmtHa(max("puso").puso) + "), yaitu " + fmtPct(max("puso").puso / TOTAL.puso * 100) + " dari total puso.",
    "<b>Panen melebihi tanam:</b> di " + lebih.length + " kecamatan (" + lebih.map(d => d.nama).join(", ") + ") luas panen lebih besar dari luas tanam. Hal ini mungkin terjadi karena periode tanam dan panen tidak selalu jatuh pada tahun yang sama."
  ]);

  $("#kesimpulanList").innerHTML = li([
    "Kabupaten Batang memiliki luas tanam padi " + fmtHa(TOTAL.tanam) + ", luas puso " + fmtHa(TOTAL.puso) + ", dan luas panen " + fmtHa(TOTAL.panen) + " pada tahun 2025 di " + DATA.length + " kecamatan.",
    "Luas puso sangat kecil, hanya " + fmtPct(rPuso) + " dari luas tanam, dan terpusat di sedikit kecamatan, terutama " + max("puso").nama + ".",
    max("tanam").nama + " menjadi kecamatan dengan luas tanam dan luas panen terbesar, sedangkan " + min("tanam").nama + " yang terkecil.",
    "Peta choropleth dari QGIS dan dashboard ini memudahkan pembacaan perbedaan antarkecamatan dibanding tabel saja."
  ]);
}

renderCards();
renderTemuan();
initTable();
initChart();
initNav();
