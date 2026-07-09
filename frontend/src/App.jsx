import { Show, SignInButton, SignUpButton, useAuth, UserButton } from '@clerk/react'
import PageLoader from './components/PageLoader';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';

import { Outlet } from "react-router";

function App() {
  const { isLoaded } = useAuth();

  if (!isLoaded) {
    return <PageLoader />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export default App
