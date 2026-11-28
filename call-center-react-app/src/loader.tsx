// RECONSTRUCTED from wiki: "Defines and exports LoadNeutronApplication, which renders <App /> inside
// a router and strict mode, targeting the DOM node with id root."
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';

export const LoadNeutronApplication = () => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
};
