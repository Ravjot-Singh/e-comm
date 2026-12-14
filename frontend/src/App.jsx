import { useAuth } from '@clerk/react'
import PageLoader from './components/PageLoader';
import Layout from './components/Layout.jsx';

import { Outlet, useLocation } from "react-router";

function App() {
  const { isLoaded } = useAuth();
  const { pathname } = useLocation();

  if (!isLoaded) {
    return <PageLoader />;
  }

  return (
    <Layout>
      {/* Keyed on the path so each page fades in on navigation.
          The order "chat" tab shares its parent's key so switching tabs doesn't remount the order page. */}
      <div key={pathname.replace(/\/chat\/?$/, "")} className="animate-route">
        <Outlet />
      </div>
    </Layout>
  );
}

export default App
