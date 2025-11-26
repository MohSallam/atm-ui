import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import Login from "./pages/Login";                         
import Dashboard from "./pages/Dashboard";                  
import Withdraw from "./pages/Withdraw";                  
import Deposit from "./pages/Deposit";                     
import Result from "./pages/Result";                      
import useStore from "./store/useStore";                   

export default function App() {
  const isAuth = useStore((s) => s.auth.isAuthenticated);

  return (
    <AppShell>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={isAuth ? <Dashboard /> : <Navigate to="/login" replace />} />
        <Route path="/withdraw" element={isAuth ? <Withdraw /> : <Navigate to="/login" replace />} />
        <Route path="/deposit" element={isAuth ? <Deposit /> : <Navigate to="/login" replace />} />
        <Route path="/result" element={isAuth ? <Result /> : <Navigate to="/login" replace />} />

        <Route path="*" element={<Navigate to={isAuth ? "/" : "/login"} replace />} />
      </Routes>
    </AppShell>
  );
}
