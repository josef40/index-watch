const chartsContainer = document.getElementById("charts");
const maToggles = document.getElementById("maToggles");
const SYMBOLS = ["SPY", "QQQ", "IWM"];
const MAX_CANDLES = 100;
const MA_COLORS = {
    10: "#38bdf8",
    20: "#fbbf24",
    50: "#c084fc"
};
const MA_STORAGE_KEY = "marketBreath.activeMAs";
const charts = {};
let lastRows = [];

function loadSavedMAs() {
    try {
        const raw = localStorage.getItem(MA_STORAGE_KEY);
        if (raw === null) return;
        const saved = JSON.parse(raw);
        if (!Array.isArray(saved)) return;
        const active = new Set(saved.map(Number));
        maToggles.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = active.has(Number(cb.value));
        });
    } catch {
        // Ignore storage/parse errors and fall back to HTML defaults
    }
}

function saveActiveMAs() {
    try {
        localStorage.setItem(MA_STORAGE_KEY, JSON.stringify([...getActiveMAs()]));
    } catch {
        // Ignore storage errors (e.g. private browsing quota)
    }
}

function getActiveMAs() {
    return new Set(
        Array.from(maToggles.querySelectorAll('input[type="checkbox"]:checked'), (cb) => Number(cb.value))
    );
}

function getOrCreateChart(symbol) {
    if (charts[symbol]) return charts[symbol];

    const card = document.createElement("div");
    card.className = "chart-card";

    const title = document.createElement("h2");
    title.textContent = symbol;

    const wrap = document.createElement("div");
    wrap.className = "chart-box";

    card.append(title, wrap);
    chartsContainer.appendChild(card);

    const chart = LightweightCharts.createChart(wrap, {
        width: wrap.clientWidth,
        height: wrap.clientHeight,
        layout: {
            background: { type: "solid", color: "#1e293b" },
            textColor: "#94a3b8",
            fontFamily: "Inter, sans-serif"
        },
        grid: {
            vertLines: { visible: false },
            horzLines: { visible: false }
        },
        crosshair: {
            mode: LightweightCharts.CrosshairMode.Normal,
            vertLine: { labelVisible: false },
            horzLine: { labelVisible: false }
        },
        rightPriceScale: {
            visible: false
        },
        timeScale: {
            visible: false,
            fixLeftEdge: true,
            fixRightEdge: true
        },
        handleScroll: false,
        handleScale: false
    });

    const candleSeries = chart.addCandlestickSeries({
        upColor: "#22c55e",
        downColor: "#ef4444",
        borderVisible: false,
        wickUpColor: "#22c55e",
        wickDownColor: "#ef4444",
        priceLineVisible: false,
        lastValueVisible: false
    });

    const maSeries = Object.fromEntries(
        Object.entries(MA_COLORS).map(([days, color]) => [
            Number(days),
            chart.addLineSeries({
                color,
                lineWidth: 1.5,
                priceLineVisible: false,
                lastValueVisible: false
            })
        ])
    );

    const resizeObserver = new ResizeObserver(() => {
        chart.applyOptions({ width: wrap.clientWidth, height: wrap.clientHeight });
        chart.timeScale().fitContent();
    });
    resizeObserver.observe(wrap);

    charts[symbol] = { chart, candleSeries, maSeries };
    return charts[symbol];
}

function renderCharts(rows, activeMAs) {
    const chronological = rows.slice(0, MAX_CANDLES).reverse();

    SYMBOLS.forEach((symbol) => {
        const entry = getOrCreateChart(symbol);

        const candles = [];
        for (const r of chronological) {
            const s = r.signals[symbol];
            if (!s || s.close == null) continue;
            const close = Number(s.close);
            candles.push({
                time: r.date,
                open: s.open != null ? Number(s.open) : close,
                high: s.high != null ? Number(s.high) : close,
                low: s.low != null ? Number(s.low) : close,
                close
            });
        }
        entry.candleSeries.setData(candles);

        Object.entries(entry.maSeries).forEach(([days, lineSeries]) => {
            const period = Number(days);
            const visible = activeMAs.has(period);
            lineSeries.applyOptions({ visible });
            if (!visible) return;

            const maData = [];
            for (const r of chronological) {
                const avg = r.signals[symbol]?.averages.find((a) => a.days === period);
                if (avg?.value != null) {
                    maData.push({ time: r.date, value: Number(avg.value) });
                }
            }
            lineSeries.setData(maData);
        });

        entry.chart.timeScale().fitContent();
    });
}

function render(rows) {
    lastRows = rows;
    renderCharts(rows, getActiveMAs());
}

async function request(url, method = "GET") {
    try {
        const res = await fetch(url, { method });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        render(await res.json());
    } catch (err) {
        alert(err.message);
    }
}

maToggles.addEventListener("change", () => {
    saveActiveMAs();
    render(lastRows);
});

document.getElementById("updateButton").addEventListener("click", () => request("/prices/update", "POST"));

loadSavedMAs();
request("/prices"); // show stored data on page load
