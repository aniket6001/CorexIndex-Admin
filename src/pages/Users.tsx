import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/* ================= TYPES ================= */

interface User {
  id: number;
  userId: number;
  username: string;
  FName: string;
  LName: string;
}

/* ================= COMPONENT ================= */

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  
  const navigate=useNavigate()
  // 🔹 PAGINATION STATE
  const [page, setPage] = useState(1);
  const limit = 7;
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const fetchUsers = async (): Promise<void> => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://192.168.0.150:2500/api/dashboard/users?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUsers(res.data.users || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const filteredUsers = users.filter((u) =>
    u.userId.toString().includes(search) ||
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.FName.toLowerCase().includes(search.toLowerCase()) ||
    u.LName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] to-[#020617cc] p-4 sm:p-6 text-[#fbfbfb]">
      <h2 className="text-lg font-serif sm:text-xl mt-10 md:text-2xl font-semibold mb-4">
        Users
      </h2>

          {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by User ID..."
        value={search}
        onChange={handleSearch}
        className="mb-5 w-full sm:w-[260px] px-4 py-2 rounded-lg border border-[#1f2937] bg-[#020617] text-white outline-none"
      />

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="py-10 text-center text-gray-400">Loading...</div>
      ) : filteredUsers.length === 0 ? (
        <div className="py-10 text-center text-gray-400">
          No users found
        </div>
      ) : (
        <>
          {/* ================= DESKTOP TABLE ================= */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-xs text-sky-400 uppercase tracking-wide">
                  {["USER ID", "USERNAME", "FNAME", "LNAME", "VIEW"].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-white/10 text-sm hover:bg-white/5 transition"
                  >
                    <td className="px-4 py-3">{u.userId}</td>
                    <td className="px-4 py-3">{u.username}</td>
                    <td className="px-4 py-3">{u.FName}</td>
                    <td className="px-4 py-3">{u.LName}</td>
                    <td className="px-4 py-3">
                      <button
                        // onClick={() => setSelectedUser(u)}
                        onClick={()=>navigate('/UserDetails',{state:{user:u.userId}})}
                        className="px-4 py-1 rounded-full cursor-pointer border border-sky-400 text-sky-400 text-xs hover:bg-sky-400/10 transition"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ================= MOBILE CARDS ================= */}
          <div className="md:hidden space-y-4">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="border border-white/10 rounded-xl p-4 bg-white/5"
              >
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">User ID</span>
                  <span>{u.userId}</span>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Username</span>
                  <span>{u.username}</span>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">First Name</span>
                  <span>{u.FName}</span>
                </div>

                <div className="flex justify-between text-sm mb-4">
                  <span className="text-gray-400">Last Name</span>
                  <span>{u.LName}</span>
                </div>

                <button
                  // onClick={() => setSelectedUser(u)}
                   onClick={()=>navigate('/UserDetails',{state:{user:u.userId}})}
                  className="w-full py-2 rounded-lg cursor-pointer border border-sky-400 text-sky-400 text-sm hover:bg-sky-400/10 transition"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ================= PAGINATION ================= */}
      {users.length > 0 && !loading && (
        <div className="mt-8 flex items-center justify-between">
          <span className="text-gray-400 text-sm">
            Showing {filteredUsers.length} of {total} users {search && `(Search: "${search}")`}
          </span>
          <div className="flex gap-3">
            <button
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg border border-sky-400 cursor-pointer text-sky-400 text-sm hover:bg-sky-400/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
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

      {/* ================= MODAL ================= */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-slate-950 w-full max-w-lg mx-4 rounded-2xl shadow-xl border border-white/10">
            
            {/* HEADER */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="text-lg font-semibold text-white">
                User Details
              </h2>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-gray-400 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>

            {/* BODY */}
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="py-3 text-gray-400">User ID</td>
                    <td className="py-3 text-right">
                      {selectedUser.userId}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-gray-400">Username</td>
                    <td className="py-3 text-right">
                      {selectedUser.username}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-gray-400">First Name</td>
                    <td className="py-3 text-right">
                      {selectedUser.FName}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-gray-400">Last Name</td>
                    <td className="py-3 text-right">
                      {selectedUser.LName}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* FOOTER */}
            <div className="px-6 py-4 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2 rounded-lg bg-sky-500 text-slate-900 font-semibold hover:bg-sky-400 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;