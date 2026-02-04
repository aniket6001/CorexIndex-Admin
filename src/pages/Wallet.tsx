import { useEffect, useState } from "react";
import axios from "axios";

/* ================= TYPES ================= */
interface WalletBalance {
  walletAddr: string;
  userId: number;
  BNB: number;
  USDT: number;
}

/* ================= COMPONENT ================= */
const WalletBalances: React.FC = () => {
  const [data, setData] = useState<WalletBalance[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // 🔹 PAGINATION STATE
  const [page, setPage] = useState(1);
  const limit = 7;
  const [total, setTotal] = useState(0);
  
  // 🔹 SEARCH STATE
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    fetchBalances();
  }, [page]);

  const fetchBalances = async (): Promise<void> => {
    const token = localStorage?.getItem("token");

    try {
      setLoading(true);
      const res = await axios.get(
        `http://192.168.0.150:2500/api/dashboard/wallet/all?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setData(res?.data.data);
      setTotal(res?.data?.total || 0);
    } catch (err) {
      console.error("Failed to fetch wallet balances", err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math?.ceil(total / limit);

  // 🔹 SEARCH HANDLER
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value);
  };

  // 🔹 FILTER DATA BY SEARCH
  const filteredData = data.filter((w) =>
    w.userId.toString().includes(search)
  );
  

  const formatTxHash = (
  txHash?: string,
  start: number = 8,
  end: number = 6
): string => {
  if (!txHash) return "";

  if (txHash?.length <= start + end) return txHash;

  return `${txHash?.slice(0, start)}...${txHash?.slice(-end)}`;
};



  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] to-[#020617cc] p-4 sm:p-6 text-[#fbfbfb]">
      <h2 className="text-white pt-10 font-serif mt-0 text-xl md:text-2xl font-semibold mb-5">
        Wallet Balances
      </h2>
                {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by User ID..."
        value={search}
        onChange={handleSearch}
        className="mb-5 w-full sm:w-[260px] px-4 py-2 rounded-lg border border-[#1f2937] bg-[#020617] text-white outline-none"
      />

      <div className="bg-[#030303] rounded-2xl p-3 shadow-xl">
        {loading ? (
          <div className="py-10 text-center text-gray-400">
            Loading wallet balances...
          </div>
        ) : filteredData?.length === 0 ? (
          <div className="py-10 text-center text-gray-400">
            {search ? "No wallets match your search" : "No wallet balances found"}
          </div>
        ) : (
          <>
            {/* ================= DESKTOP TABLE ================= */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left text-xs text-white p-4">
                      UserId
                    </th>
                    <th className="text-left text-xs text-white">
                      ADDRESS
                    </th>
                    <th className="text-center text-xs text-white p-4">
                      BNB
                    </th>
                    <th className="text-center text-xs text-white p-4">
                      USDT
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData?.map((w) => (
                    <tr
                      key={w.walletAddr}
                      className="border-b   border-gray-800 hover:bg-gray-900 transition"
                    >
                      <td className="p-4 text-sm text-gray-200">
                        {w.userId}
                      </td>

                      <td
                        className="p-4 text-sm text-blue-500 font-mono cursor-pointer hover:underline"
                        onClick={() =>
                          window.open(
                            `https://bscscan.com/address/${w.walletAddr}`,
                            "_blank"
                          )
                        }
                      >
                        {formatTxHash(w?.walletAddr)}
                      </td>

                      <td className="p-4 text-sm text-gray-200">
                        {w?.BNB?.toFixed(4)} 
                      </td>

                      <td className="p-4  text-sm text-gray-200">
                        {w?.USDT?.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ================= MOBILE CARDS ================= */}
            <div className="md:hidden space-y-4">
              {filteredData.map((w, idx) => (
                <div
                  key={idx}
                  className="bg-[#0b1220] rounded-xl p-4 border border-gray-800"
                >
                  <div className="text-white font-semibold mb-1">
                    {w.userId}
                  </div>

                  <div
                    className="text-blue-500 text-sm font-mono mb-3 cursor-pointer"
                    onClick={() =>
                      window.open(
                        `https://bscscan.com/address/${w.walletAddr}`,
                        "_blank"
                      )
                    }
                  >
                    {w?.walletAddr?.slice(0, 6)}...
                    {w?.walletAddr?.slice(-4)}
                  </div>

                  <div className="flex justify-between text-sm text-gray-300">
                    <span>BNB</span>
                    <span>{w?.BNB?.toFixed(4)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-300 mt-1">
                    <span>USDT</span>
                    <span>{w?.USDT?.toFixed(4)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ================= PAGINATION ================= */}
      {data.length > 0 && !loading && !search && (
        <div className="mt-8 flex items-center justify-between">
          <span className="text-gray-400 text-sm">
            Page {page} of {totalPages} (Total: {total} wallets)
          </span>
          <div className="flex gap-3">
            <button
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg cursor-pointer border border-sky-400 text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            <button
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-lg border cursor-pointer border-sky-400 text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletBalances;

