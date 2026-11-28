// PROVISIONAL: original not yet seen. Catch-all route (path="*").
const ErrorPage = () => (
  <div className="mt-5 text-center">
    <h1 className="neu-display-3 neu-text-blue-80">Page not found</h1>
    <p className="neu-text-body neu-text-gray-70">The page you are looking for does not exist.</p>
    <a href="/">Back to dashboard</a>
  </div>
);

export default ErrorPage;
