import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  Users,
  UserPlus,
  Wallet,
  TrendingUp,
  TrendingDown,
  Landmark,
} from "lucide-react";
import RevenueChart from "../components/RevenueChart";

/* ================= TYPES ================= */
interface StatCard {
  key: string;
  title: string;
  value: number | string;
  icon: React.ReactElement;
  tone: "green" | "blue" | "red";
  progress: number;
  trend: number[];
  tooltip: string;
}

interface DashboardApi {
  totalUsers: number;
  todayRegistered: number;
  totalDepositAmount: number;
  todayDepositAmount: number;
  totalWithdrawalAmount: number;
  todayWithdrawalAmount: number;
}

/* ================= HELPERS ================= */
const formatINR = (val: number) => `$${val.toLocaleString("en-IN")}`;

const toneMap = {
  green: { bar: "bg-green-400" },
  blue: { bar: "bg-blue-400" },
  red: { bar: "bg-red-400" },
};

const iconToneMap = {
  green: "text-green-400",
  blue: "text-blue-400",
  red: "text-red-400",
};

/* ================= MINI SPARKLINE ================= */
const Sparkline = ({ data }: { data: number[] }) => {
  const max = Math.max(...data);

  return (
    <div className="flex items-end gap-[1px] h-5">
      {data.map((v, i) => (
        <div
          key={i}
          className="w-[3px] rounded bg-white/40"
          style={{ height: `${(v / max) * 100}%` }}
        />
      ))}
    </div>
  );
};

/* ================= COMPONENT ================= */
const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [loading, setLoading] = useState(true);
  const controllerRef = useRef<AbortController | null>(null);

  /* ---------- FETCH ---------- */
  const fetchDashboard = async () => {
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.get<DashboardApi>(
        "http://192.168.0.150:2500/api/dashboard/stats",
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: controllerRef.current.signal,
        }
      );

      const d = res.data;

      setStats([
        {
          key: "users",
          title: "Total Users",
          value: d.totalUsers,
          icon: <Users size={18} />,
          tone: "blue",
          progress: Math.min((d.totalUsers / 10000) * 100, 100),
          trend: [20, 35, 30, 50, 45, 60],
          tooltip: "All registered users on the platform",
        },
        {
          key: "today-users",
          title: "Today Registered",
          value: d.todayRegistered,
          icon: <UserPlus size={18} />,
          tone: "green",
          progress: Math.min((d.todayRegistered / 200) * 100, 100),
          trend: [10, 15, 20, 30, 28, 40],
          tooltip: "Users registered today",
        },
        {
          key: "total-deposits",
          title: "Total Deposits",
          value: formatINR(d.totalDepositAmount),
          icon: <Wallet size={18} />,
          tone: "green",
          progress: Math.min((d.totalDepositAmount / 1_000_000) * 100, 100),
          trend: [30, 40, 45, 60, 75, 85],
          tooltip: "All-time deposit volume",
        },
        {
          key: "today-deposits",
          title: "Today Deposits",
          value: formatINR(d.todayDepositAmount),
          icon: <TrendingUp size={18} />,
          tone: "green",
          progress: Math.min((d.todayDepositAmount / 200_000) * 100, 100),
          trend: [15, 20, 25, 35, 45, 55],
          tooltip: "Deposits made today",
        },
        {
          key: "total-withdrawals",
          title: "Total Withdrawals",
          value: formatINR(d.totalWithdrawalAmount),
          icon: <Landmark size={18} />,
          tone: "red",
          progress: Math.min((d.totalWithdrawalAmount / 800_000) * 100, 100),
          trend: [20, 25, 30, 40, 50, 60],
          tooltip: "Total withdrawn amount",
        },
        {
          key: "today-withdrawals",
          title: "Today Withdrawals",
          value: formatINR(d.todayWithdrawalAmount),
          icon: <TrendingDown size={18} />,
          tone: "red",
          progress: Math.min((d.todayWithdrawalAmount / 150_000) * 100, 100),
          trend: [10, 15, 20, 25, 30, 35],
          tooltip: "Withdrawals requested today",
        },
      ]);
    } catch (err: any) {
      if (err.name !== "CanceledError") {
        console.error("Dashboard fetch failed", err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 15000);
    return () => {
      clearInterval(interval);
      controllerRef.current?.abort();
    };
  }, []);

  /* ================= STAT CARDS ================= */
  const renderedStats = useMemo(
    () =>
      stats.map((card) => (
        <div
          key={card.key}
          className="
            relative group
            w-full rounded-xl p-3
            bg-[#020617]
            border border-white/10
            shadow-sm
            hover:shadow-xl hover:shadow-black/50
            hover:border-white/20
            transition-all duration-200
          "
        >
          {/* TOOLTIP */}
          <div className="
            absolute -top-9 left-3
            opacity-0 group-hover:opacity-100
            pointer-events-none
            transition
          ">
            <div className="bg-black text-xs text-white px-2 py-1 rounded-md shadow-lg">
              {card.tooltip}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-[11px] text-gray-400 uppercase tracking-wide">
              {card.title}
            </span>

            {/* COLORED ICON */}
            <span
              className={`
                ${iconToneMap[card.tone]}
                transition
                group-hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.4)]
              `}
            >
              {card.icon}
            </span>
          </div>

          <div className="text-lg font-semibold mt-0.5">
            {card.value}
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Sparkline data={card.trend} />
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full ${toneMap[card.tone].bar}`}
                style={{ width: `${card.progress}%` }}
              />
            </div>
          </div>
        </div>
      )),
    [stats]
  );

  return (
    <div className="min-h-screen mt-8 bg-[#020617] p-5 sm:p-6 text-white">
      <h2 className="text-xl font-serif  font-semibold mb-6">Dashboard</h2>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[90px] rounded-xl bg-white/5 animate-pulse"
              />
            ))
          : renderedStats}
      </div>

      {/* CHART */}
      <RevenueChart />
    </div>
  );
};

export default Dashboard;
