import { useEffect, useState, type ChangeEvent } from "react";
import axios from "axios";

/* ================= TYPES ================= */
interface Deposits {
  id: number;
  userId: number;
  amount: string;
  txHash: string;
  created_at: string;
}

/* ================= COMPONENT ================= */
const DepositHistory: React.FC = () => {
  const [data, setData] = useState<Deposits[]>([]);
  const [search, setSearch] = useState("");

  // 🔹 PAGINATION STATE
  const [page, setPage] = useState(1);
  const limit = 7;
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchDeposits();
  }, [page]);

  const fetchDeposits = async (): Promise<void> => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://192.168.0.150:2500/api/dashboard/deposits?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setData(res?.data?.data || []);
      setTotal(res?.data?.count || 0);
    } catch (err) {
      console.error("Failed to fetch deposits", err);
    }
  };

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const filteredData = data.filter((d) =>
    d.userId.toString().includes(search)
  );

  const formatTxHash = (
    txHash?: string,
    start = 8,
    end = 6
  ): string => {
    if (!txHash) return "";
    if (txHash.length <= start + end) return txHash;
    return `${txHash.slice(0, start)}...${txHash.slice(-end)}`;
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
      <h2 className="text-lg sm:text-xl mt-10 md:text-2xl font-serif font-semibold mb-4">Deposit History</h2>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by User ID..."
        value={search}
        onChange={handleSearch}
        className="mb-5 w-full sm:w-[260px] px-4 py-2 rounded-lg border border-[#1f2937] bg-[#020617] text-white outline-none"
      />

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block bg-[#020617] rounded-xl overflow-x-auto shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#1f2937] text-xs text-[#9ca3af]">
              {[
                "ID",
                "USER ID",
                "AMOUNT",
                "PROCESS",
                "MOVE ADMIN",
                "TRANSACTION HASH",
                "DATE & TIME",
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
                <td className="p-4">${row.amount}</td>
                <td className="p-4">
                  <span className="bg-green-600 text-green-950 px-3 py-1 rounded-full text-xs font-semibold">
                    OK
                  </span>
                </td>
                <td className="p-4">
                  <span className="bg-green-600 text-green-950 px-3 py-1 rounded-full text-xs font-semibold">
                    OK
                  </span>
                </td>
                <td className="p-4">
                  <a
                    href={`https://bscscan.com/tx/${row.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-400 font-medium"
                  >
                    {formatTxHash(row.txHash) || "N/A"}
                  </a>
                </td>
                <td className="p-4 whitespace-nowrap">
                  {formatDateTime(row.created_at)}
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
            key={row.id}
            className="bg-[#020617] border border-[#1f2937] rounded-xl p-4"
          >
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">User ID</span>
              <span>{row.userId}</span>
            </div>

            <div className="flex justify-between font-semibold text-sky-400 mb-2">
              <span>Amount</span>
              <span>{row.amount}</span>
            </div>

            <a
              href={`https://bscscan.com/tx/${row.txHash}`}
              target="_blank"
              rel="noreferrer"
              className="block text-blue-400 text-sm break-all mb-2"
            >
              {formatTxHash(row.txHash) || "N/A"}
            </a>

            <div className="text-xs text-gray-500">
              {formatDateTime(row.created_at)}
            </div>
          </div>
        ))}
      </div>

      {/* ================= PAGINATION ================= */}
      <div className="flex justify-between items-center mt-8">
        <span className="text-gray-400 text-sm">
          Page {page} of {totalPages} (Total: {total} deposits)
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
    </div>
  );
};

export default DepositHistory;