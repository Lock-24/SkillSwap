import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/common/ToastContainer';
import { AppLayout } from './components/layout/AppLayout';
import { CinematicBackground } from './components/layout/CinematicBackground';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MentorDeskPage } from './pages/MentorDeskPage';
import { MySessionsPage } from './pages/MySessionsPage';
import { WalletPage } from './pages/WalletPage';

export function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <CinematicBackground />
          <div className="relative z-10 min-h-screen">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/sessions" element={<MySessionsPage />} />
                <Route path="/wallet" element={<WalletPage />} />
                <Route path="/mentor-desk" element={<MentorDeskPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
