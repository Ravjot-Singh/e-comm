import { StrictMode } from 'react'
import { ClerkProvider } from '@clerk/react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import * as Sentry from "@sentry/react"
import { RouterProvider } from "react-router";
import { router } from './router.jsx'
import { SentryErrorFallback } from './components/SentryErrorFallback.jsx'
import { SentryUserSync } from './components/SentryUserSync.jsx'

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const queryClient = new QueryClient();

const apiBase = import.meta.env.VITE_API_URL ?? "";

const tracePropagationTargets =
  apiBase.length > 0 ? [apiBase] : typeof window !== "undefined" ? [window.location.origin] : [];

const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
const sentryEnabled = !!sentryDsn && import.meta.env.PROD;

if (sentryEnabled) {
  Sentry.init({
    dsn: sentryDsn,
    environment: import.meta.env.MODE,
    sendDefaultPii: true,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: false,
        maskAllInputs: false,
        blockAllMedia: false,
      }),
    ],
    tracesSampleRate: 1.0,
    tracePropagationTargets: tracePropagationTargets,
    replaysSessionSampleRate: 1.0,
    replaysOnErrorSampleRate: 1.0,
    enableLogs: true,
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <SentryUserSync />
      <QueryClientProvider client={queryClient}>

        <Sentry.ErrorBoundary fallback={<SentryErrorFallback />}>

          <RouterProvider router={router} />

        </Sentry.ErrorBoundary>

      </QueryClientProvider>
    </ClerkProvider>
  </StrictMode>,
)
