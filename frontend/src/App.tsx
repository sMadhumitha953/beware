import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import HomePage from './pages/HomePage';
import CheckPage from './pages/CheckPage';
import ResultsPage from './pages/ResultsPage';
import SimulatorPage from './pages/SimulatorPage';
import AboutPage from './pages/AboutPage';
import SosPage from './pages/SosPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="check" element={<CheckPage />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="practice" element={<SimulatorPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="sos" element={<SosPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
