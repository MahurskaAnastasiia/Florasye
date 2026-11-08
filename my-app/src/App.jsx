import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/Home';
import { WarehousePage } from './pages/Warehouse';
import { LogisticsPage } from './pages/Logistics';
import { LoginPage } from './pages/Login';

export default function App() {
    return (
        <Routes>
            <Route path="/home" element={<HomePage />} />
            <Route path="/warehouse" element={<WarehousePage />} />
            <Route path="/logistics" element={<LogisticsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
    );
}