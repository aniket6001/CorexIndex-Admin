import { useEffect, useState } from "react";
import axios from "axios";

/* ================= TYPES ================= */

interface withdrawals {
  id: number;
  userId: number;
  address: string;
  user_amt: number;
  admin_amt: number;
  amount: number;
  txHash: string | null;
  request_time: string;
  is_process: number;
  is_paid: number;
  isTelegramSent: number;
}

/* ================= COMPONENT ================= */

const WithdrawalHistory: React.FC = () => {
  const [data, setData] = useState<withdrawals[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // ✅ PAGINATION
  const [page, setPage] = useState(1);
  const limit = 7;
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchWithdrawals();
  }, [page]);

  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://192.168.0.150:2500/api/dashboard/withdrawals/all?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setData(res.data.withdrawals || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error("Failed to fetch withdrawals", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = data.filter((i) =>
    i.userId.toString().includes(search)
  );

  const formatTxHash = (tx?: string | null, s = 8, e = 6) =>
    tx ? `${tx.slice(0, s)}...${tx.slice(-e)}` : "N/A";

  const formatDate = (d: string) =>
    new Date(d).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] to-[#020617cc] p-4 sm:p-6 text-[#fbfbfb]">
      <h2 className="text-lg font-serif sm:text-xl mt-10 md:text-2xl font-semibold mb-4">Withdrawals History</h2>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by User ID..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-5 w-full sm:w-[260px] px-4 py-2 rounded-lg border border-[#1f2937] bg-[#020617] text-white outline-none"
      />

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block bg-[#020617] rounded-xl overflow-x-auto shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading...</div>
        ) : (
          <table className="w-full border-collapse min-w-[1100px]">
            <thead>
              <tr className="border-b border-[#1f2937] text-xs text-[#9ca3af]">
                {[
                  "ID",
                  "USER ID",
                  "USER AMT",
                  "ADMIN AMT",
                  "WALLET",
                  "AMOUNT",
                  "PROCESS",
                  "PAID",
                  "TELEGRAM",
                  "REQUEST TIME",
                  "TX",
                ].map((h) => (
                  <th key={h} className="p-4 text-left whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredData.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-[#1f2937] text-sm hover:bg-white/5"
                >
                  <td className="p-4">{row.id}</td>
                  <td className="p-4">{row.userId}</td>
                  <td className="p-4">${row.user_amt}</td>
                  <td className="p-4">${row.admin_amt}</td>
                  <td className="p-4 font-mono">
                    <a
                      href={`https://bscscan.com/address/${row.address}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-400 font-medium hover:text-blue-300"
                      title={row.address}
                    >
                      {formatTxHash(row.address)}
                    </a>
                  </td>
                  <td className="p-4 font-semibold">${row.amount}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${row.is_process ? "bg-green-600 text-green-950" : "bg-yellow-500 text-yellow-950"}`}>
                      {row.is_process ? "YES" : "NO"}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${row.is_paid ? "bg-green-600 text-green-950" : "bg-red-600 text-red-950"}`}>
                      {row.is_paid ? "YES" : "NO"}
                    </span>
                  </td>
                  <td className="p-4">{row.isTelegramSent ? "YES" : "NO"}</td>
                  <td className="p-4 whitespace-nowrap">
                    {formatDate(row.request_time)}
                  </td>
                  <td className="p-4">
                    {row.txHash ? (
                      <a
                        href={`https://bscscan.com/tx/${row.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-400 font-medium"
                      >
                        {formatTxHash(row.txHash)}
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ================= MOBILE CARDS ================= */}
<div className="md:hidden space-y-4">
  {filteredData.map((row) => (
    <div
      key={row.id}
      className="bg-[#020617] border border-[#1f2937] rounded-xl p-4 space-y-3 text-sm"
    >
      <div className="flex justify-between">
        <span className="text-gray-400">ID</span>
        <span>{row.id}</span>
      </div>

      <div className="flex justify-between">
        <span className="text-gray-400">User ID</span>
        <span>{row.userId}</span>
      </div>

      <div className="flex justify-between">
        <span className="text-gray-400">User Amount</span>
        <span>${row.user_amt}</span>
      </div>

      <div className="flex justify-between">
        <span className="text-gray-400">Admin Amount</span>
        <span>${row.admin_amt}</span>
      </div>

      <div className="flex justify-between">
        <span className="text-gray-400">Wallet</span>
        <a
          href={`https://bscscan.com/address/${row.address}`}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-blue-400 hover:text-blue-300"
          title={row.address}
        >
          {formatTxHash(row.address)}
        </a>
      </div>

      <div className="flex justify-between font-semibold">
        <span className="text-gray-400">Amount</span>
        <span>${row.amount}</span>
      </div>

      <div className="flex gap-2 flex-wrap">
        <span
          className={`px-2 py-1 rounded text-xs ${
            row.is_process
              ? "bg-green-600 text-green-950"
              : "bg-yellow-500 text-yellow-950"
          }`}
        >
          Process: {row.is_process ? "YES" : "NO"}
        </span>

        <span
          className={`px-2 py-1 rounded text-xs ${
            row.is_paid
              ? "bg-green-600 text-green-950"
              : "bg-red-600 text-red-950"
          }`}
        >
          Paid: {row.is_paid ? "YES" : "NO"}
        </span>

        <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-400">
          Telegram: {row.isTelegramSent ? "YES" : "NO"}
        </span>
      </div>

      <div className="text-xs text-gray-400">
        Request Time: {formatDate(row.request_time)}
      </div>

      <div>
        <span className="text-gray-400 text-xs">TX</span>
        <div className="mt-1">
          {row.txHash ? (
            <a
              href={`https://bscscan.com/tx/${row.txHash}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 text-xs break-all"
            >
              {row.txHash}
            </a>
          ) : (
            <span className="text-gray-500 text-xs">-</span>
          )}
        </div>
      </div>
    </div>
  ))}
</div>

      {/* ================= PAGINATION ================= */}
      <div className="flex justify-between items-center mt-8">
        <span className="text-gray-400 text-sm">
          Page {page} of {totalPages} (Total: {total} withdrawals)
        </span>
        <div className="flex gap-3">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-lg border border-sky-400 cursor-pointer text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-lg border border-sky-400 cursor-pointer text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};

export default WithdrawalHistory;