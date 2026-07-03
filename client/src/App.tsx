/**
 * App.tsx — Root router
 *
 * Route hierarchy:
 *   /                       → LandingPage   (public)
 *   /track                  → TrackPage     (public)
 *   /auth/login             → LoginPage     (public, redirect if authed)
 *   /auth/register          → RegisterPage  (public)
 *   /auth/mfa               → MfaChallengePage (public)
 *
 *   /dashboard              → CustomerDashboard  (CUSTOMER)
 *   /orders/new             → NewOrderPage       (CUSTOMER)
 *   /orders/:id             → OrderDetailPage    (CUSTOMER)
 *   /orders/:id/reschedule  → ReschedulePage     (CUSTOMER)
 *
 *   /agent/dashboard        → AgentDashboard     (AGENT)
 *   /agent/orders/:id       → AgentOrderDetail   (AGENT)
 *
 *   /admin/dashboard        → AdminDashboard     (ADMIN)
 *   /admin/orders           → AdminOrderList     (ADMIN)
 *   /admin/orders/:id       → AdminOrderDetail   (ADMIN)
 *   /admin/agents           → AdminAgentList     (ADMIN)
 *   /admin/zones            → ZoneManager        (ADMIN)
 *   /admin/rate-cards       → RateCardManager    (ADMIN)
 *   /admin/invoices         → InvoiceList        (ADMIN)
 *   /admin/config           → SystemConfig       (ADMIN)
 *   /admin/webhooks         → WebhookManager     (ADMIN)
 *
 *   *                       → 404 redirect
 */

import { Suspense, lazy } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Box } from '@chakra-ui/react'
import { Providers } from './providers/Providers'
import { ProtectedRoute } from './router/ProtectedRoute'
import { RoleRoute } from './router/RoleRoute'
import { LoadingSpinner } from './components/ui/LoadingSpinner'

// ── Public pages ─────────────────────────────────────────────────────────────
import LandingPage     from './pages/public/LandingPage'
import LoginPage       from './pages/public/LoginPage'
import RegisterPage    from './pages/public/RegisterPage'
import MfaChallengePage from './pages/public/MfaChallengePage'
import TrackPage       from './pages/public/TrackPage'

// ── Customer pages ───────────────────────────────────────────────────────────
import CustomerDashboard from './pages/customer/CustomerDashboard'
import NewOrderPage      from './pages/customer/NewOrderPage'
import OrderDetailPage   from './pages/customer/OrderDetailPage'
import ReschedulePage    from './pages/customer/ReschedulePage'

// ── Agent pages ──────────────────────────────────────────────────────────────
import AgentDashboard   from './pages/agent/AgentDashboard'
import AgentOrderDetail from './pages/agent/AgentOrderDetail'

// ── Admin pages ───────────────────────────────────────────────────────────────
import AdminDashboard   from './pages/admin/AdminDashboard'
import AdminOrderList   from './pages/admin/AdminOrderList'
import AdminOrderDetail from './pages/admin/AdminOrderDetail'
import AdminAgentList   from './pages/admin/AdminAgentList'
import ZoneManager      from './pages/admin/ZoneManager'
import RateCardManager  from './pages/admin/RateCardManager'
import InvoiceList      from './pages/admin/InvoiceList'
import SystemConfig     from './pages/admin/SystemConfig'
import WebhookManager   from './pages/admin/WebhookManager'

// ── AnimatedRoutes ────────────────────────────────────────────────────────────
function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>

        {/* ── Public ─────────────────────────────────────────────── */}
        <Route path="/"            element={<LandingPage />} />
        <Route path="/track"       element={<TrackPage />} />
        <Route path="/auth/login"  element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/mfa"    element={<MfaChallengePage />} />

        {/* ── Customer ───────────────────────────────────────────── */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['CUSTOMER']} fallback="/agent/dashboard">
                <CustomerDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/new"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['CUSTOMER', 'ADMIN']} fallback="/dashboard">
                <NewOrderPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['CUSTOMER', 'ADMIN']} fallback="/dashboard">
                <OrderDetailPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id/reschedule"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['CUSTOMER']} fallback="/dashboard">
                <ReschedulePage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* ── Agent ──────────────────────────────────────────────── */}
        <Route
          path="/agent/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['AGENT']} fallback="/dashboard">
                <AgentDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent/orders/:id"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['AGENT']} fallback="/agent/dashboard">
                <AgentOrderDetail />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* ── Admin ──────────────────────────────────────────────── */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <AdminDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <AdminOrderList />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders/:id"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <AdminOrderDetail />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/agents"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <AdminAgentList />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/zones"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <ZoneManager />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/rate-cards"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <RateCardManager />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/invoices"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <InvoiceList />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/config"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <SystemConfig />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/webhooks"
          element={
            <ProtectedRoute>
              <RoleRoute allowed={['ADMIN']} fallback="/dashboard">
                <WebhookManager />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* ── Fallback ────────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </AnimatePresence>
  )
}

// ── Shell ─────────────────────────────────────────────────────────────────────
function AppShellWrapper() {
  return (
    <Box minH="100dvh" bg="bg.canvas">
      <AnimatedRoutes />
    </Box>
  )
}

// ── Root export ───────────────────────────────────────────────────────────────
export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <AppShellWrapper />
      </BrowserRouter>
    </Providers>
  )
}
