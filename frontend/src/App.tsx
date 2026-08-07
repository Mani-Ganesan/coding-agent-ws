import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from './context/AppContext';
import { resolveApiBase } from './api/client';
import Layout from './components/Layout';
import IssuesPage from './pages/IssuesPage';
import CreateIssuePage from './pages/CreateIssuePage';
import IssueDetailPage from './pages/IssueDetailPage';

export default function App() {
  const [apiBase, setApiBase] = useState<string>(resolveApiBase);
  const [refreshKey, setRefreshKey] = useState(0);

  function triggerRefresh() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <AppContext.Provider value={{ apiBase, setApiBase, refreshKey, triggerRefresh }}>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/issues" replace />} />
            <Route path="/issues" element={<IssuesPage />} />
            <Route path="/issues/new" element={<CreateIssuePage />} />
            <Route path="/issues/:id" element={<IssueDetailPage />} />
            {/* Catch-all: redirect unknown hash paths to /issues */}
            <Route path="*" element={<Navigate to="/issues" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AppContext.Provider>
  );
}
