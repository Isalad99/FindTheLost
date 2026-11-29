import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import PlaceholderPage from "./components/PlaceholderPage";
import ReportDetailPage from "./components/ReportDetailPage";
import NotFoundPage from "./components/NotFoundPage";
import HistoryPage from './components/HistoryPage';
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="reports/:id" element={<ReportDetailPage />} />
        <Route path="my-lost" element={<PlaceholderPage title="My lost" />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
