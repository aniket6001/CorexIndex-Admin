import { useEffect, useState } from "react";
import axios from "axios";

/* ================= TYPES ================= */

interface Transaction {
  userId: number;
  trans_type: string;
  wallet_type: string;
  status: "SUCCESS" | "PENDING" | "FAILED" | string;
  old_amount: number;
  amount: number;
  new_amount: number;
  date_time: string;
}

/* ================= COMPONENT ================= */

const TransactionHistory: React.FC = () => {
  const [data, setData] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔹 PAGINATION STATE (ADDED)
  const [page, setPage] = useState(1);
  const limit = 7;
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchTransactions();
  }, [page]); // 🔹 refetch on page change

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://192.168.0.150:2500/api/dashboard/transactions?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setData(res.data.data || []);
      setTotal(res.data.total || 0); // optional but recommended
    } catch (err) {
      console.error("Failed to fetch transactions", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = search
    ? data.filter((t) => t.userId.toString().includes(search))
    : data;

  const statusStyle = (status: string) => {
    switch (status) {
      case "CREDIT":
        return "bg-green-500/20 text-green-400";
      case "DEBIT":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const formatDateTime = (isoDate?: string): string => {
    if (!isoDate) return "";

    const date = new Date(isoDate);

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] to-[#020617cc] p-4 sm:p-6 text-[#fbfbfb]">
      <h2 className="text-lg sm:text-xl font-serif mt-10 md:text-2xl font-semibold mb-4">
        Transaction History
      </h2>

      {/* SEARCH */}
      <input
        placeholder="Search by User ID..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="
          mb-4 w-full sm:w-64
          px-4 py-2 rounded-lg
          bg-[#020617] border border-gray-800
          text-white outline-none
        "
      />

      <div className="bg-[#020617] rounded-xl shadow-xl p-3 sm:p-4">
        {loading ? (
          <div className="py-10 text-center text-gray-400">
            Loading transactions...
          </div>
        ) : filteredData.length === 0 ? (
          <div className="py-10 text-center text-gray-400">
            No transactions found
          </div>
        ) : (
          <>
            {/* ================= DESKTOP TABLE ================= */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-xs text-gray-400">
                    {[
                      "USER ID",
                      "TYPE",
                      "WALLET",
                      "STATUS",
                      "OLD",
                      "AMOUNT",
                      "NEW AMOUNT",
                      "DATE & TIME",
                    ].map((h) => (
                      <th key={h} className="text-left p-4 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filteredData.map((row) => (
                    <tr
                      key={`${row.userId}-${row.date_time}`}
                      className="border-b text-xs border-gray-800 hover:bg-gray-900 transition"
                    >
                      <td className="p-4">{row.userId}</td>
                      <td className="p-4">{row.trans_type}</td>
                      <td className="p-4">{row.wallet_type}</td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="p-4">${row.old_amount}</td>
                      <td className="p-4 font-semibold text-sky-400">
                        {row.amount}
                      </td>
                      <td className="p-4">${row.new_amount}</td>
                      <td className="p-4 whitespace-nowrap">
                        {formatDateTime(row.date_time)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ================= MOBILE CARDS ================= */}
            <div className="md:hidden space-y-4">
              {filteredData.map((row) => (
                <div
                  key={`${row.userId}-${row.date_time}`}
                  className="bg-[#0b1220] border border-gray-800 rounded-xl p-4 sm:p-5"
                >
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">User ID</span>
                    <span>{row.userId}</span>
                  </div>

                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Type</span>
                    <span>{row.trans_type}</span>
                  </div>

                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Wallet</span>
                    <span>{row.wallet_type}</span>
                  </div>

                  <div className="flex justify-between mb-3">
                    <span className="text-sm text-gray-400">Status</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                        row.status
                      )}`}
                    >
                      {row.status}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Old</span>
                    <span>${row.old_amount}</span>
                  </div>

                  <div className="flex justify-between text-base font-semibold text-sky-400">
                    <span>Amount</span>
                    <span>${row.amount}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">New Amount</span>
                    <span>${row.new_amount}</span>
                  </div>

                  <div className="mt-2 text-xs text-gray-500 break-all">
                    {formatDateTime(row.date_time)}
                  </div>
                </div>
              ))}
            </div>

            {/* ================= PAGINATION ================= */}
            <div className="flex justify-between items-center mt-8">
              <span className="text-gray-400 text-sm">
                Page {page} of {totalPages} (Total: {total} transactions)
              </span>
              <div className="flex gap-3">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 rounded-lg border border-sky-400 text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-lg border border-sky-400 text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;