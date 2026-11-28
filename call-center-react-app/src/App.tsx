// RECONSTRUCTED: lines 1-12 not in screenshots (imports inferred from usage).
// Per wiki: the router + StrictMode wrapper lives in loader.tsx, not here.
import { lazy, Suspense } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { NeuApp } from '@neutron/react';

// Define the Base Application Layout
import '@/App.css';
import { APP_NAME } from '@/appConfig';
import AppHeader from '@/components/AppHeader';
import AppFooter from '@/components/AppFooter';
import AppLoading from '@/components/AppLoading';

// Define the Routes for the application
import ErrorPage from '@/pages/Error';
const DashboardPage = lazy(() => import('@/pages/Dashboard'));

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Routes>
  );
};

// Define the main Application Layout
// This layout includes the header, content, and footer sections
const AppLayout = () => {
  const applicationTitle = APP_NAME;

  return (
    <div className="d-flex h-100">
      <NeuApp header="sticky">
        <NeuApp unit="header">
          <AppHeader title={applicationTitle} />
        </NeuApp>

        <NeuApp unit="content">
          <Outlet />
        </NeuApp>

        <NeuApp unit="footer">
          <AppFooter />
        </NeuApp>
      </NeuApp>
    </div>
  );
};

// RECONSTRUCTED: lines 57-70 not in screenshots
const App = () => {
  return (
    <Suspense fallback={<AppLoading />}>
      <AppRoutes />
    </Suspense>
  );
};

export default App;
