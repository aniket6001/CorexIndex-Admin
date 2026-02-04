import { useEffect, useState } from "react";
import axios from "axios";

type Stat = {
  title: string;
  value: string;
  change: string;
  tone: "green" | "blue" | "purple" | "red";
};

export default function StatsPage() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      setError("");
      setRefreshing(true);

      const res = await axios.get(
        "http://192.168.0.150:2500/api/admin/stats"
      );

      const data = res.data;

      setStats([
        {
          title: "Total Users",
          value: data.totalUsers.toLocaleString(),
          change: `+${data.changes.users}%`,
          tone: "blue",
        },
        {
          title: "Total Revenue",
          value: `₹${(data.totalRevenue / 100000).toFixed(1)}L`,
          change: `+${data.changes.revenue}%`,
          tone: "green",
        },
        {
          title: "Transactions",
          value: data.transactions.toLocaleString(),
          change: `+${data.changes.transactions}%`,
          tone: "purple",
        },
        {
          title: "Growth Rate",
          value: `${data.growthRate}%`,
          change: `+${data.changes.growth}%`,
          tone: "green",
        },
      ]);
    } catch (err) {
      setError("Failed to load stats");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center text-lg">
        Loading dashboard stats…
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-red-400 flex items-center justify-center">
        {error}
      </div>
    );
  }

  const toneStyles = {
    green: "from-green-500/20 to-green-700/5 border-green-500/30",
    blue: "from-blue-500/20 to-blue-700/5 border-blue-500/30",
    purple: "from-purple-500/20 to-purple-700/5 border-purple-500/30",
    red: "from-red-500/20 to-red-700/5 border-red-500/30",
  };

  return (
    <div className="min-h-screen bg-black text-white p-5 sm:p-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Dashboard Stats
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Overview of platform performance
          </p>
        </div>

        {/* BIG REFRESH BUTTON */}
        <button
          onClick={fetchStats}
          disabled={refreshing}
          className="
            px-6 py-3 rounded-xl
            bg-gradient-to-r from-blue-600 to-blue-500
            text-white font-semibold
            shadow-lg shadow-blue-600/30
            hover:scale-[1.03]
            active:scale-95
            transition
            disabled:opacity-50
          "
        >
          {refreshing ? "Refreshing…" : "Refresh Data"}
        </button>
      </div>

      {/* STATS GRID (BIG CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`
              relative rounded-3xl p-6 min-h-[130px]
              bg-gradient-to-br ${toneStyles[stat.tone]}
              border
              shadow-[0_0_30px_rgba(0,0,0,0.6)]
              hover:-translate-y-1 hover:shadow-xl
              transition-all duration-300
            `}
          >
            <p className="text-gray-400 text-sm tracking-wide">
              {stat.title}
            </p>

            <div className="flex items-end justify-between mt-4">
              <h2 className="text-3xl font-bold">
                {stat.value}
              </h2>

              <span className="text-green-400 text-sm font-semibold">
                {stat.change}
              </span>
            </div>

            {/* glow */}
            <div className="absolute inset-0 rounded-3xl ring-1 ring-white/10" />
          </div>
        ))}
      </div>

      {/* BOTTOM SECTION */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* PERFORMANCE */}
        <div className="bg-black rounded-3xl p-6 border border-gray-800 shadow-[0_0_30px_rgba(80,80,80,0.4)]">
          <h3 className="text-lg font-semibold mb-3">
            Performance Overview
          </h3>
          <div className="h-48 rounded-2xl bg-gray-900 flex items-center justify-center text-gray-500 text-sm">
            Chart Component Here
          </div>
        </div>

        {/* ACTIVITY */}
        <div className="bg-black rounded-3xl p-6 border border-gray-800 shadow-[0_0_30px_rgba(80,80,80,0.4)]">
          <h3 className="text-lg font-semibold mb-4">
            Recent Activity
          </h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li>• New user registered</li>
            <li>• Withdrawal processed</li>
            <li>• Deposit completed</li>
            <li>• Wallet balance updated</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
