// PROVISIONAL: original not yet seen. Layout from the production UI (build number left, copyright right).
// The build number probably comes from a pipeline-injected env var — VERIFY the variable name.
import { APP_NAME } from '@/appConfig';

const AppFooter = () => (
  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 px-md-4 py-3 neu-text-body">
    <span className="neu-text-gray-70">Build {import.meta.env.VITE_BUILD_NUMBER ?? 'local'}</span>
    <span>© {new Date().getFullYear()} {APP_NAME}</span>
  </div>
);

export default AppFooter;
