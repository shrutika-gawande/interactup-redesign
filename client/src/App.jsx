import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ImmersionPage from './pages/ImmersionPage';
import BoothPage from './pages/BoothPage';
import GalleryPage from './pages/GalleryPage';
import StreakPage from './pages/StreakPage';
import CirclesPage from './pages/CirclesPage';
import NewsPage from './pages/NewsPage';
import CommitteePage from './pages/CommitteePage';
import StartupPage from './pages/StartupPage';
import NutrientsPage from './pages/NutrientsPage';
import ImpactPage from './pages/ImpactPage';
import PortalPage from './pages/PortalPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/immersion" element={<ImmersionPage />} />
            <Route path="/booth" element={<BoothPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/streak" element={<StreakPage />} />
            <Route path="/circles" element={<CirclesPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/committee" element={<CommitteePage />} />
            <Route path="/startup" element={<StartupPage />} />
            <Route path="/nutrients" element={<NutrientsPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/portal" element={<PortalPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
