// RECONSTRUCTED from wiki: "Imports and calls LoadNeutronApplication from loader.tsx."
// The original probably also imports Neutron's global CSS/web-component loader here — VERIFY.
import { LoadNeutronApplication } from '@/loader';

const start = async () => {
  // Mock mode (npm run dev:mock): answer /api/* from src/mocks/data instead of the backend.
  // Dynamic import keeps the mock code and data out of production bundles.
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const { installMockApi } = await import('@/mocks/mockApi');
    installMockApi();
  }
  LoadNeutronApplication();
};

start();
