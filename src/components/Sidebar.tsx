import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

interface MenuItem {
  name: string;
  path: string;
}

const menu: MenuItem[] = [
  { name: "Dashboard", path: "/Dashboard" },
  { name: "Users", path: "/users" },
  { name: "Deposits", path: "/deposits" },
  { name: "Withdrawals", path: "/withdrawals" },
  { name: "Transactions", path: "/transactions" },
  { name: "Wallet", path: "/wallet" },
  // { name: "Stats", path: "/statpage" },
];

const Sidebar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  /* ================= BODY CONTROL ================= */
  useEffect(() => {
    if (open) {
      document.body.classList.add("sidebar-open");
    } else {
      document.body.classList.remove("sidebar-open");
    }
  }, [open]);

  /* ================= AUTO CLOSE ON ROUTE CHANGE ================= */
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <>
      {/* ================= MOBILE TOGGLE ================= */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-900 text-white shadow-lg"
      >
        ☰
      </button>

      {/* ================= BACKDROP ================= */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
        />
      )}

      {/* ================= SIDEBAR ================= */}
      <aside
        className={`
          fixed top-0 left-0 z-50
          min-h-screen w-full md:w-[260px]
          flex flex-col
          pl-5 p-6
          bg-gradient-to-b from-[#020617] to-[#020617]
          shadow-[6px_0_30px_rgba(0,0,0,0.45)]
          transition-transform duration-300
          animate-slideIn
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* ================= Dashboard Logo ================= */}
         <img src="../public/images/coreLogo.png" 
          className="mb-10 w-40 h-full" />
        

        {/* ================= MENU ================= */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col gap-3 font-semibold pr-1 scrollbar-hide">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={({ isActive }: { isActive: boolean }) =>
                `
                    px-4 py-3 rounded-lg
                    text-base md:text-sm
                    transition-colors duration-200
                    flex-shrink-0
                    ${isActive
                  ? "bg-gray-900 text-white font-semibold"
                  : "text-gray-200 hover:text-white hover:bg-gray-900"
                }
  `
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* ================= LOGOUT ================= */}
        <div className="flex-shrink-0 mt-6">
          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = "/";
            }}
            className="
                  w-full py-3 rounded-lg
                  font-medium
                  bg-black text-white
                  border border-blue-100
                  cursor-pointer
                  transition-colors duration-200
                  hover:bg-gray-900
                  active:bg-gray-800
                  mb-10
                "
          >
            Logout
          </button>
        </div>
      </aside>

      {/* ================= EXTRA STYLES ================= */}
      <style>
        {`
          /* Hide scrollbar but keep scrolling */
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }

          /* Logo glow */
          @keyframes glow {
            0% { filter: drop-shadow(0 0 6px rgba(56,189,248,.3)); }
            50% { filter: drop-shadow(0 0 16px rgba(99,102,241,.7)); }
            100% { filter: drop-shadow(0 0 6px rgba(56,189,248,.3)); }
          }
          .animate-glow {
            animation: glow 3s ease-in-out infinite;
          }
        `}
      </style>
    </>
  );
};

export default Sidebar;