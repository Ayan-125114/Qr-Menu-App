import { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import { Download, Copy, Check, Printer, QrCode, Plus } from "lucide-react";
import { RESTAURANT_CONFIG } from "../../config/restaurant";

function buildMenuUrl(baseUrl, tableValue) {
  const cleanBase = baseUrl.trim().replace(/\/$/, "");
  if (!tableValue) return `${cleanBase}/`;
  return `${cleanBase}/?table=${encodeURIComponent(tableValue)}`;
}

export default function QrGeneratorTab() {
  const [baseUrl, setBaseUrl] = useState(() => window.location.origin);
  const [fromTable, setFromTable] = useState(1);
  const [toTable, setToTable] = useState(6);
  const [includeTakeaway, setIncludeTakeaway] = useState(true);

  const [customTableInput, setCustomTableInput] = useState("");
  const [customTables, setCustomTables] = useState([]);

  const [qrImages, setQrImages] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const targets = useMemo(() => {
    const list = [];

    if (includeTakeaway) {
      list.push({
        id: "takeaway",
        label: "Takeaway / Counter",
        filename: "qr-takeaway.png",
        url: buildMenuUrl(baseUrl, ""),
      });
    }

    const start = Math.max(1, Number(fromTable) || 1);
    const end = Math.min(100, Math.max(start, Number(toTable) || start));

    for (let num = start; num <= end; num += 1) {
      list.push({
        id: `table-${num}`,
        label: `Table #${num}`,
        filename: `qr-table-${num}.png`,
        url: buildMenuUrl(baseUrl, String(num)),
      });
    }

    customTables.forEach((label) => {
      list.push({
        id: `custom-${label}`,
        label: `Table ${label}`,
        filename: `qr-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`,
        url: buildMenuUrl(baseUrl, label),
      });
    });

    return list;
  }, [baseUrl, fromTable, toTable, includeTakeaway, customTables]);

  useEffect(() => {
    let cancelled = false;

    async function generateAll() {
      const entries = await Promise.all(
        targets.map(async (target) => {
          try {
            const dataUrl = await QRCode.toDataURL(target.url, {
              width: 320,
              margin: 2,
              color: {
                dark: "#1c1917",
                light: "#ffffff",
              },
            });
            return [target.id, dataUrl];
          } catch {
            return [target.id, ""];
          }
        })
      );

      if (!cancelled) {
        setQrImages(Object.fromEntries(entries));
      }
    }

    if (baseUrl.trim()) {
      generateAll();
    }

    return () => {
      cancelled = true;
    };
  }, [targets, baseUrl]);

  const handleAddCustomTable = (e) => {
    e.preventDefault();
    const trimmed = customTableInput.trim();
    if (!trimmed) return;
    if (!customTables.includes(trimmed)) {
      setCustomTables((prev) => [...prev, trimmed]);
    }
    setCustomTableInput("");
  };

  const handleCopyUrl = async (id, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Fallback ignored when clipboard permission is unavailable
    }
  };

  const isLocalhost =
    baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1");

  return (
    <div className="mt-5 space-y-5">
      {/* Configuration Bar */}
      <div className="no-print rounded-2xl border border-stone-800 bg-stone-800/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <QrCode size={16} className="text-orange-500" />
              Table QR Code Generator
            </h2>
            <p className="mt-0.5 text-xs text-stone-400">
              Generate, download, or print scannable QR codes for each restaurant table.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
          >
            <Printer size={14} />
            Print All QR Cards
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-stone-300">
              Menu Base URL
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://your-restaurant-menu.com"
              className="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
            />
            {isLocalhost && (
              <p className="mt-1 text-[11px] text-amber-300">
                Tip: Phones cannot open &ldquo;localhost&rdquo;. Use your Wi-Fi IP (e.g.
                http://192.168.1.10:5173) for local testing or your live website URL.
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-300">
              From Table #
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={fromTable}
              onChange={(e) => setFromTable(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-300">
              To Table #
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={toTable}
              onChange={(e) => setToTable(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-stone-700/70 pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
            <input
              type="checkbox"
              checked={includeTakeaway}
              onChange={(e) => setIncludeTakeaway(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Include Takeaway / Counter QR
          </label>

          <form onSubmit={handleAddCustomTable} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Custom label (e.g. VIP-1, Patio)"
              value={customTableInput}
              onChange={(e) => setCustomTableInput(e.target.value)}
              className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-stone-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-600"
            >
              <Plus size={13} />
              Add QR
            </button>
          </form>
        </div>
      </div>

      {/* QR Cards Grid */}
      <div className="print-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {targets.map((target) => {
          const qrSrc = qrImages[target.id];
          const isCopied = copiedId === target.id;

          return (
            <div
              key={target.id}
              className="print-card flex flex-col items-center rounded-2xl border border-stone-800 bg-stone-800/60 p-5 text-center"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-400">
                {RESTAURANT_CONFIG.name}
              </span>
              <h3 className="mt-1 text-lg font-bold text-white">
                {target.label}
              </h3>

              <div className="mt-3 rounded-2xl bg-white p-3">
                {qrSrc ? (
                  <img
                    src={qrSrc}
                    alt={`QR code for ${target.label}`}
                    className="h-44 w-44"
                  />
                ) : (
                  <div className="flex h-44 w-44 items-center justify-center text-xs text-stone-400">
                    Generating...
                  </div>
                )}
              </div>

              <p className="mt-2.5 text-xs font-medium text-stone-300">
                Scan to view menu &amp; place your order
              </p>
              <p className="mt-1 max-w-full truncate text-[11px] text-stone-500">
                {target.url}
              </p>

              <div className="no-print mt-4 flex w-full gap-2">
                <a
                  href={qrSrc || "#"}
                  download={target.filename}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-500"
                >
                  <Download size={13} />
                  Download
                </a>

                <button
                  onClick={() => handleCopyUrl(target.id, target.url)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-700 py-2 text-xs font-bold text-stone-100 hover:bg-stone-600"
                >
                  {isCopied ? <Check size={13} /> : <Copy size={13} />}
                  {isCopied ? "Copied!" : "Copy URL"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
