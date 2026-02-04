import { BrowserRouter, Route, Routes } from "react-router-dom";
import Deposits from './src/pages/Deposits';
import Dashboard from './src/pages/Dashboard';
import Transaction from './src/pages/Transaction';
import Users from './src/pages/Users';
import Wallet from './src/pages/Wallet';
import Withdrawals from './src/pages/Withdrawals';
import Layout from './src/layout/AdminLayout';
import AdminLayout from "./src/layout/AdminLayout"; 
// import StatsPage from "./src/pages/StatsPage";
// import Login from './src/auth/Login';

 
export default function Navigation() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Splash screen */}
        {/* <Route path="/" element={<Login />} /> */}
 
        {/* Layout wrapper */}
        <Route path="/" element={<Layout />}>
          {/* Nested route inside Layout */}
          <Route path="Dashboard" element={<Dashboard />} />
          <Route path="Deposits" element={<Deposits />} />
          <Route path="Transactions" element={<Transaction />} />
          <Route path="Users" element={<Users />} />
          <Route path="Withdrawals" element={<Withdrawals />} />
          <Route path="Wallet" element={<Wallet />} />
          <Route path="AdminLayout" element={<AdminLayout />} />
          {/* <Route path="StatPage" element={<StatsPage />} /> */}
          {/* <Route path="Login" element={<Login />} /> */}
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}