import { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import {
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

/* ---------- TYPES ---------- */
type Deposit = {
  amount: string;
  created_at: string;
};

type Withdrawal = {
  amount: number;
  request_time: string;
};

type ChartData = {
  date: string;
  label: string;
  Deposits: number;
  Withdrawals: number;
};

/* ---------- HELPERS ---------- */
const formatLabel = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

const formatKey = (date: string) =>
  new Date(date).toISOString().split("T")[0];

const getDateRange = (days: number) => {
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(formatKey(d.toISOString()));
  }
  return dates;
};

function buildChartData(
  deposits: Deposit[],
  withdrawals: Withdrawal[],
  days: number
): ChartData[] {
  const map = new Map<string, ChartData>();

  getDateRange(days).forEach((key) =>
    map.set(key, {
      date: key,
      label: formatLabel(key),
      Deposits: 0,
      Withdrawals: 0,
    })
  );

  deposits.forEach((d) => {
    const key = formatKey(d.created_at);
    if (map.has(key)) map.get(key)!.Deposits += Number(d.amount);
  });

  withdrawals.forEach((w) => {
    const key = formatKey(w.request_time);
    if (map.has(key)) map.get(key)!.Withdrawals += w.amount;
  });

  return Array.from(map.values());
}

/* ---------- TOOLTIP ---------- */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;

  const deposit =
    payload.find((p: any) => p.dataKey === "Deposits")?.value || 0;
  const withdrawal =
    payload.find((p: any) => p.dataKey === "Withdrawals")?.value || 0;

  return (
    <div className="bg-black/90 border border-white/10 rounded-xl px-4 py-2 text-sm">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-green-400">
        Deposits: ${deposit.toLocaleString("en-IN")}
      </p>
      <p className="text-red-400">
        Withdrawals: ${withdrawal.toLocaleString("en-IN")}
      </p>
    </div>
  );
};

/* =====================================================
   🔹 COMPONENT
   ===================================================== */
export default function RevenueChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [range] = useState(7);
  const [mode, setMode] = useState<"area" | "bar" | "both">("both");
  const [loading, setLoading] = useState(true);

  const abortRef = useRef<AbortController | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  /* ---------- FETCH ---------- */
  const fetchChartData = async () => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [dRes, wRes] = await Promise.all([
        fetch("http://192.168.0.150:2500/api/dashboard/deposits", {
          headers,
          signal: abortRef.current.signal,
        }),
        fetch("http://192.168.0.150:2500/api/dashboard/withdrawals/all", {
          headers,
          signal: abortRef.current.signal,
        }),
      ]);

      const deposits = (await dRes.json())?.data || [];
      const withdrawals = (await wRes.json())?.withdrawals || [];

      setData(buildChartData(deposits, withdrawals, range));
    } catch (err: any) {
      if (err.name !== "AbortError") console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData();
    return () => abortRef.current?.abort();
  }, [range]);

  /* ---------- EXPORT IMAGE ---------- */
  const exportImage = async () => {
    if (!chartRef.current) return;
    const canvas = await html2canvas(chartRef.current, {
      backgroundColor: "#020617",
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = "revenue-chart.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  /* ---------- AVERAGES ---------- */
  const avgDeposit = useMemo(
    () =>
      data.reduce((sum, d) => sum + d.Deposits, 0) / (data.length || 1),
    [data]
  );

  const avgWithdrawal = useMemo(
    () =>
      data.reduce((sum, d) => sum + d.Withdrawals, 0) / (data.length || 1),
    [data]
  );

  if (loading) {
    return (
      <div className="p-6 bg-white/5 rounded-2xl animate-pulse h-[360px]" />
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm font-semibold text-white">Withdrawal & Deposits</p>

        <div className="flex  gap-2">
          {["area", "bar", "both"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m as any)}
              className={`px-3 py-1 rounded text-xs cursor-pointer ${
                mode === m
                  ? "bg-green-500 text-black"
                  : "bg-black/40 text-gray-300"
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}

          <button
            onClick={exportImage}
            className="px-3 cursor-pointer py-1 rounded text-xs bg-blue-500 text-black"
          >
            Export
          </button>
        </div>
      </div>

      {/* CHART */}
      <div ref={chartRef}>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={data}>
            <defs>
              {/* Gradient Bars */}
              <linearGradient id="barDeposit" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#166534" />
              </linearGradient>

              <linearGradient id="barWithdraw" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="label" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip content={<CustomTooltip />} />

            <ReferenceLine y={avgDeposit} stroke="#22c55e" strokeDasharray="4 4" />
            <ReferenceLine y={avgWithdrawal} stroke="#ef4444" strokeDasharray="4 4" />

            {/* STACKED BAR */}
            {(mode === "bar" || mode === "both") && (
              <>
                <Bar
                  dataKey="Deposits"
                  stackId="total"
                  fill="url(#barDeposit)"
                  barSize={20}
                  activeBar={{ fill: "#4ade80" }}
                />
                <Bar
                  dataKey="Withdrawals"
                  stackId="total"
                  fill="url(#barWithdraw)"
                  barSize={20}
                  activeBar={{ fill: "#f87171" }}
                />
              </>
            )}

            {/* AREA */}
            {(mode === "area" || mode === "both") && (
              <>
                <Area
                  type="monotone"
                  dataKey="Deposits"
                  stroke="#22c55e"
                  fillOpacity={0.15}
                  fill="#22c55e"
                />
                <Area
                  type="monotone"
                  dataKey="Withdrawals"
                  stroke="#ef4444"
                  fillOpacity={0.15}
                  fill="#ef4444"
                />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
