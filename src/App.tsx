import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "./layout/AdminLayout";

import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Deposits from "./pages/Deposits";
import Withdrawals from "./pages/Withdrawals";
import Transactions from "./pages/Transaction";
import Wallet from "./pages/Wallet";
// import UsersTable from "./FakeData/users";
import Login from "./auth/Login";
import StatsPage from "./pages/StatsPage";
import UserDetails from "./pages/UserDetails";
import { Toaster } from "react-hot-toast";
const App: React.FC = () => {
  return (

    <BrowserRouter>
    <Toaster position="top-right" reverseOrder={false} />
      <Routes>
         <Route path="/" element={<Login />} />
        <Route path="/"  element={<AdminLayout />}>

          {/* return <UsersTable />; */}
          <Route path="/Dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/deposits" element={<Deposits />} />
          <Route path="/withdrawals" element={<Withdrawals />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/UserDetails" element={<UserDetails />} >
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
