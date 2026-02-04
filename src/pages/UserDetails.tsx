import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";

/* ================= TYPES ================= */

interface WalletDetails {
  userId: number;
  name: string;
  walletAddress: string;
  bnb: {
    balance: number;
    sent: boolean;
  };
  usdt: {
    balance: number;
    approved: boolean;
  };
  totalTradeIncome: number;
}

const API_BASE_URL = "http://192.168.0.150:2500/api/dashboard";

export default function UserDetails() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const selectedUserId = state?.user;

  const [selectedUser, setSelectedUser] =
    useState<WalletDetails | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedUserId) {
      navigate(-1);
      return;
    }
    fetchUserDetails();
    // eslint-disable-next-line
  }, []);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${API_BASE_URL}/wallet/details?userId=${selectedUserId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setSelectedUser(res.data.data);
    } catch (error: any) {
      console.error("Failed to fetch user:", error.response?.data || error);
    } finally {
      setLoading(false);
    }
  };

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Address Copied!");
  } catch (error) {
    console.error("Failed to copy text:", error);
    toast.error("Failed to copy address!");
  }

};

 

  /* ================= SKELETON ================= */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] p-6 animate-pulse text-white">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="h-7 w-40 bg-white/10 rounded" />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 rounded-lg bg-white/10"
              />
            ))}
          </div>

          <div className="space-y-3">
            {Array?.from({ length: 6 })?.map((_, i) => (
              <div
                key={i}
                className="h-12 rounded bg-white/10"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!selectedUser) return null;

  return (
    <div className="bg-[#0f172a] min-h-screen text-white">
      {/* HEADER */}
      <div className="px-4 sm:px-6 pt-15 pb-2 border-b border-white/10">
        <h2 className="text-lg  font-semibold">User Details</h2>
      </div>

      <div className="p-4 sm:p-6 max-w-4xl mx-auto">
        {/* ================= MINI CARDS ================= */}
        <div className="grid  grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <MiniCard
            label="BNB Balance"
            value={selectedUser?.bnb?.balance}
            color="yellow"
          />
          <MiniCard
            label="USDT Balance"
            value={selectedUser?.usdt?.balance}
            color="green"
          />
          <MiniCard
            label="Trade Income"
            value={`$ ${selectedUser?.totalTradeIncome}`}
            color="blue"
          />
          <MiniCard
            label="USDT Status"
            value={
              selectedUser?.usdt?.approved ? "Approved" : "Pending"
            }
            color={selectedUser?.usdt?.approved ? "green" : "red"}
          />
        </div>

        {/* ================= MOBILE VIEW ================= */}
        <div className="space-y-4 sm:hidden">
          <Info label="User ID" value={selectedUser?.userId} />
          <Info label="Name" value={selectedUser?.name} />

          <div className="rounded-lg border border-white/10 p-4 bg-white/5">
            <p className="text-xs text-gray-400 mb-1">
              Wallet Address
            </p>
            <div className="flex gap-2 items-center">
              <p className="font-medium break-all flex-1">
                {selectedUser?.walletAddress}
              </p>
              <button
                onClick={() =>
                        copyToClipboard(selectedUser?.walletAddress)
                      }
                className="px-2 py-1 text-xs rounded bg-indigo-500/20 text-indigo-300 cursor-pointer"
              >
                Copy
              </button>
            </div>
          </div>

          <Info
            label="BNB Sent"
            value={selectedUser?.bnb?.sent ? "Yes" : "No"}
          />
          <Info
            label="USDT Approved"
            value={
              selectedUser?.usdt?.approved
                ? "Approved"
                : "Not Approved"
            }
          />
        </div>

        {/* ================= DESKTOP TABLE ================= */}
        <div className="hidden sm:block">
          <table className="w-full text-sm border border-white/10 rounded-lg overflow-hidden">
            <tbody className="divide-y divide-white/10">
              <Row label="User ID" value={selectedUser?.userId} />
              <Row label="Name" value={selectedUser?.name} />

              <tr>
                <td className="px-4 py-3 text-gray-400">
                  Wallet Address
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end items-center gap-2">
                    <span className="truncate max-w-[260px]">
                      {selectedUser?.walletAddress}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(selectedUser?.walletAddress)
                      }
                      className="px-2 py-1 text-xs rounded bg-indigo-500/20 text-indigo-300 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </td>
              </tr>

              <Row
                label="BNB Sent"
                value={selectedUser?.bnb?.sent ? "Yes" : "No"}
              />
              <Row
                label="USDT Approved"
                value={
                  selectedUser.usdt.approved
                    ? "Approved"
                    : "Not Approved"
                }
              />
            </tbody>
          </table>
        </div>

        {/* BACK BUTTON */}
        <div className="mt-6">
          <button
            onClick={() => navigate(-1)}
            className="w-full py-3 cursor-pointer rounded-lg border border-gray-400 text-gray-300 hover:bg-white/10 transition"
          >
            Back to Users
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */

function Row({ label, value }: { label: string; value: any }) {
  return (
    <tr>
      <td className="px-4 py-3 text-gray-400">{label}</td>
      <td className="px-4 py-3 text-right font-medium break-all">
        {value}
      </td>
    </tr>
  );
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <div className="rounded-lg border border-white/10 p-4 bg-white/5">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="font-medium break-all">{value}</p>
    </div>
  );
}

function MiniCard({
  label,
  value,
  color,
}: {
  label: string;
  value: any;
  color: "yellow" | "green" | "blue" | "red";
}) {
  const colors: any = {
    yellow: "bg-yellow-500/10 border-yellow-500/20 text-yellow-300",
    green: "bg-green-500/10 border-green-500/20 text-green-300",
    blue: "bg-blue-500/10 border-blue-500/20 text-blue-300",
    red: "bg-red-500/10 border-red-500/20 text-red-300",
  };

  return (
    <div
      className={`rounded-lg border p-4 ${colors[color]}`}
    >
      <p className="text-xs opacity-70">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}
