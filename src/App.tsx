
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  AlertTriangle,
  Database,
  Rocket,
  Settings,
  ShoppingCart,
  BarChart3,
  Calculator,
  Search,
  ShieldAlert,
  Upload,
  Download,
  RefreshCw
} from "lucide-react";
import { getStore } from "@/lib/store";
import type { AsinRow } from "@/lib/types";
import Papa from "papaparse";

function roiCalc({ buy, fees, sell }: { buy: number; fees: number; sell: number }) {
  const profit = sell - buy - fees;
  const roi = buy > 0 ? (profit / buy) * 100 : 0;
  const margin = sell > 0 ? (profit / sell) * 100 : 0;
  return { profit, roi, margin };
}

const demoDeals = [
  { asin: "B0DEAL001", title: "Trader Joe's Chili Lime Seasoning", buy: 2.49, sell: 8.99, fees: 3.10, drops: 21, estMoSales: 320 },
  { asin: "B0DEAL002", title: "CrushCity Freeloader – Ghost Shad (5pk)", buy: 5.99, sell: 14.49, fees: 4.05, drops: 17, estMoSales: 140 },
  { asin: "B0DEAL003", title: "Dawn Powerwash Refill 2-pack", buy: 8.98, sell: 19.95, fees: 5.35, drops: 23, estMoSales: 520 },
];

function Table({ columns, data }: { columns: { key: string; header: string; render?: (row: any) => React.ReactNode }[]; data: any[]; }) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/40">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-3 py-2 font-semibold">{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-t hover:bg-muted/20">
              {columns.map((c) => (
                <td key={c.key} className="px-3 py-2 align-top">{c.render ? c.render(row) : (row as any)[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [temporaryMode, setTemporaryMode] = useState(true);
  const [buy, setBuy] = useState("10.00");
  const [sell, setSell] = useState("24.99");
  const [fees, setFees] = useState("6.10");
  const [search, setSearch] = useState("");

  const [rows, setRows] = useState<AsinRow[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const store = useMemo(() => getStore(!temporaryMode), [temporaryMode]);

  const calc = useMemo(() =>
    roiCalc({ buy: parseFloat(buy || "0"), sell: parseFloat(sell || "0"), fees: parseFloat(fees || "0") }), [buy, sell, fees]
  );

  const filteredDeals = useMemo(() =>
    demoDeals.filter(d => (d.asin + d.title).toLowerCase().includes(search.toLowerCase())).map(d => ({
      ...d, ...roiCalc({ buy: d.buy, sell: d.sell, fees: d.fees })
    })), [search]
  );

  // Load stored rows when in Pro mode
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!temporaryMode) {
        const list = await store.listASINs();
        if (mounted) setRows(list);
      } else {
        setRows([]);
      }
    })();
    return () => { mounted = false; };
  }, [temporaryMode]);

  async function saveDealsToTracker() {
    if (temporaryMode) return;
    for (const d of filteredDeals) {
      const row: AsinRow = {
        asin: d.asin, title: d.title, buy: d.buy, sell: d.sell, fees: d.fees,
        drops: d.drops, estMoSales: d.estMoSales, roi: d.roi, margin: d.margin, updated_at: new Date().toISOString()
      };
      await store.upsertASIN(row);
    }
    const list = await store.listASINs();
    setRows(list);
  }

  async function removeAsin(asin: string) {
    if (temporaryMode) return;
    await store.removeASIN(asin);
    const list = await store.listASINs();
    setRows(list);
  }

  function exportCSV() {
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "asins.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        const data = results.data as any[];
        for (const r of data) {
          if (r.asin && r.title) {
            const buy = parseFloat(r.buy || "0"), sell = parseFloat(r.sell || "0"), fees = parseFloat(r.fees || "0");
            const { roi, margin } = roiCalc({ buy, sell, fees });
            await store.upsertASIN({
              asin: String(r.asin),
              title: String(r.title),
              buy, sell, fees,
              drops: r.drops ? parseInt(r.drops) : undefined,
              estMoSales: r.estMoSales ? parseInt(r.estMoSales) : undefined,
              roi, margin,
              updated_at: new Date().toISOString()
            });
          }
        }
        const list = await store.listASINs();
        setRows(list);
        if (fileRef.current) fileRef.current.value = "";
      }
    });
  }

  async function refreshStored() {
    const list = await store.listASINs();
    setRows(list);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-black text-white shadow">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Reseller Intelligence</h1>
              <p className="text-xs text-muted-foreground">Toolkit ({temporaryMode ? "Temporary Mode" : "Pro Mode"})</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 sm:flex">
              <ShieldAlert className="h-4 w-4" />
              <Badge variant="secondary" className="rounded-xl px-3 py-1 text-xs">
                {temporaryMode ? "No data is saved" : "Data is saved locally"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="tempToggle" className="text-xs">{temporaryMode ? "Temporary Mode" : "Pro Mode"}</Label>
              <Switch id="tempToggle" checked={!temporaryMode} onCheckedChange={(v)=> setTemporaryMode(!v)} />
            </div>
            <Button size="sm" variant="outline" className="rounded-xl">
              <Settings className="mr-2 h-4 w-4" /> Settings
            </Button>
          </div>
        </div>
      </header>

      {/* Notice */}
      <section className="mx-auto max-w-7xl px-4 pt-6">
        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-500" />
              <div>
                <h2 className="font-semibold">{temporaryMode ? "You're in Temporary Mode" : "You're in Pro Mode"}</h2>
                <p className="text-sm text-muted-foreground">
                  {temporaryMode
                    ? "All actions are ephemeral. Test ideas freely. Import/export and saving are disabled; state clears on refresh."
                    : "Data persists in your browser (IndexedDB). You can save deals, import/export CSV, and manage your list."}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {!temporaryMode && (
                <>
                  <Button className="rounded-xl" onClick={refreshStored}><RefreshCw className="mr-2 h-4 w-4" /> Refresh</Button>
                  <Button className="rounded-xl" onClick={exportCSV}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
                  <Button className="rounded-xl" variant="outline" onClick={()=> fileRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" /> Import CSV
                  </Button>
                  <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={importCSV} />
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Tabs defaultValue="deals" className="w-full">
          <TabsList>
            <TabsTrigger value="deals" className="rounded-xl"><Search className="mr-2 h-4 w-4" /> Keepa-Style Deals</TabsTrigger>
            <TabsTrigger value="roi" className="rounded-xl"><Calculator className="mr-2 h-4 w-4" /> ROI Calculator</TabsTrigger>
            <TabsTrigger value="asin" className="rounded-xl"><BarChart3 className="mr-2 h-4 w-4" /> ASIN Tracker</TabsTrigger>
          </TabsList>

          {/* Deals tab */}
          <TabsContent value="deals" className="mt-4">
            <Card className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShoppingCart className="h-5 w-5" /> Demo Deals ({temporaryMode ? "Ephemeral" : "Saveable"})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <Input placeholder="Search ASIN or title…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-72 rounded-xl" />
                    <Badge variant="secondary" className="rounded-xl">{filteredDeals.length} results</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Sample data only. Rank drops, est. monthly sales, and ROI are synthetic.
                  </div>
                </div>

                <Table
                  columns={[
                    { key: "asin", header: "ASIN" },
                    { key: "title", header: "Title" },
                    { key: "buy", header: "Buy" },
                    { key: "sell", header: "Sell" },
                    { key: "fees", header: "Fees" },
                    { key: "drops", header: "Rank Drops" },
                    { key: "estMoSales", header: "Est. Mo. Sales" },
                    { key: "profit", header: "Profit", render: (r: any) => `$${roiCalc({ buy: r.buy, sell: r.sell, fees: r.fees }).profit.toFixed(2)}` },
                    { key: "roi", header: "ROI %", render: (r: any) => `${roiCalc({ buy: r.buy, sell: r.sell, fees: r.fees }).roi.toFixed(0)}%` },
                    { key: "margin", header: "Margin %", render: (r: any) => `${roiCalc({ buy: r.buy, sell: r.sell, fees: r.fees }).margin.toFixed(0)}%` },
                  ]}
                  data={filteredDeals}
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button className="rounded-xl" onClick={saveDealsToTracker} disabled={temporaryMode}>
                    <Database className="mr-2 h-4 w-4" /> Save to Tracker
                  </Button>
                  {temporaryMode && (<Badge variant="secondary" className="rounded-xl">Disabled in Temporary Mode</Badge>)}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ROI tab */}
          <TabsContent value="roi" className="mt-4">
            <Card className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Quick ROI / Profit Calculator</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-3">
                  <div>
                    <Label>Buy Cost ($)</Label>
                    <Input className="rounded-xl" value={buy} onChange={(e) => setBuy(e.target.value)} />
                  </div>
                  <div>
                    <Label>FBA Fees ($)</Label>
                    <Input className="rounded-xl" value={fees} onChange={(e) => setFees(e.target.value)} />
                  </div>
                  <div>
                    <Label>Sell Price ($)</Label>
                    <Input className="rounded-xl" value={sell} onChange={(e) => setSell(e.target.value)} />
                  </div>
                </div>

                <div className="grid content-start gap-3 rounded-2xl border p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Profit</span>
                    <span className="text-lg font-semibold">${calc.profit.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">ROI</span>
                    <span className="text-lg font-semibold">{calc.roi.toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Margin</span>
                    <span className="text-lg font-semibold">{calc.margin.toFixed(1)}%</span>
                  </div>
                  <div className="pt-2 text-xs text-muted-foreground">Numbers are local to this session in Temporary Mode.</div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ASIN tracker */}
          <TabsContent value="asin" className="mt-4">
            <Card className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">ASIN Tracker ({temporaryMode ? "Demo" : "Saved"})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {temporaryMode
                    ? "Preview of how tracked items will look. In Temporary Mode, saving, bulk import, and export are disabled."
                    : "These are your saved items. Use Export/Import above to move data in and out."}
                </p>
                <Table
                  columns={[
                    { key: "asin", header: "ASIN" },
                    { key: "title", header: "Title" },
                    { key: "estMoSales", header: "Est. Mo. Sales" },
                    { key: "roi", header: "ROI %", render: (r: any) => r.roi != null ? `${Number(r.roi).toFixed(0)}%` : "" },
                    { key: "actions", header: "Actions", render: (r: any) => (
                      <div className="flex gap-2">
                        <Button size="sm" className="rounded-xl" disabled>View</Button>
                        <Button size="sm" variant="outline" className="rounded-xl" onClick={() => removeAsin(r.asin)} disabled={temporaryMode}>Remove</Button>
                      </div>
                    ) },
                  ]}
                  data={temporaryMode ? filteredDeals : rows}
                />
                <div className="flex items-center justify-end gap-2">
                  <Button className="rounded-xl" onClick={exportCSV} disabled={temporaryMode}><Database className="mr-2 h-4 w-4" /> Export CSV</Button>
                  {temporaryMode && (<Badge variant="secondary" className="rounded-xl">Disabled in Temporary Mode</Badge>)}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl px-4 pb-10">
        <div className="rounded-2xl border p-4 text-xs text-muted-foreground">
          <p><strong>About Modes:</strong> Temporary Mode clears data on refresh. Pro Mode saves to your browser (IndexedDB) using localforage.</p>
        </div>
      </footer>
    </div>
  );
}
