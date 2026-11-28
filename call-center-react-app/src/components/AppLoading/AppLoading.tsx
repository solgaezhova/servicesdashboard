// PROVISIONAL: original not yet seen. Used as the Suspense fallback in App.tsx.
import { NeuFeedback } from '@neutron/react';

const AppLoading = () => (
  <div className="d-flex justify-content-center align-items-center h-100 mt-5">
    <NeuFeedback color="blue" kind="spinner" label="Loading" size="default" text="Loading..." />
  </div>
);

export default AppLoading;
