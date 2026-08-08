import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Pages (lazy loaded)
const LandingPage = React.lazy(() => import('./pages/landing/LandingPage'));
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/auth/RegisterPage'));
const OnboardingPage = React.lazy(() => import('./pages/onboarding/OnboardingPage'));
const DashboardPage = React.lazy(() => import('./pages/dashboard/DashboardPage'));
const RoadmapPage = React.lazy(() => import('./pages/roadmap/RoadmapPage'));
const AITutorPage = React.lazy(() => import('./pages/tutor/AITutorPage'));
const QuizPage = React.lazy(() => import('./pages/quiz/QuizPage'));
const FlashcardsPage = React.lazy(() => import('./pages/flashcards/FlashcardsPage'));
const NotesPage = React.lazy(() => import('./pages/notes/NotesPage'));
const MindMapPage = React.lazy(() => import('./pages/mindmap/MindMapPage'));
const CareerPage = React.lazy(() => import('./pages/career/CareerPage'));
const LeaderboardPage = React.lazy(() => import('./pages/leaderboard/LeaderboardPage'));
const ProfilePage = React.lazy(() => import('./pages/profile/ProfilePage'));
const VideosPage = React.lazy(() => import('./pages/videos/VideosPage'));
const DayPage = React.lazy(() => import('./pages/day/DayPage'));

// Loading Spinner
const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 48, height: 48, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
      <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)' }}>Loading LearnDNA...</p>
    </div>
  </div>
);

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

// Public-only route (redirect if logged in)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

function App() {
  const { theme } = useThemeStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--surface-2)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: 'hsl(152,69%,46%)', secondary: 'white' } },
          error: { iconTheme: { primary: 'hsl(4,85%,60%)', secondary: 'white' } },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* OAuth callback */}
          <Route path="/auth/callback" element={<OAuthCallback />} />

          {/* Onboarding (protected but no dashboard layout) */}
          <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />

          {/* Dashboard Routes (protected, with sidebar layout) */}
          <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="tutor" element={<AITutorPage />} />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="flashcards" element={<FlashcardsPage />} />
            <Route path="notes" element={<NotesPage />} />
            <Route path="mindmap" element={<MindMapPage />} />
            <Route path="videos" element={<VideosPage />} />
            <Route path="career" element={<CareerPage />} />
            <Route path="leaderboard" element={<LeaderboardPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="day/:id" element={<DayPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

// OAuth callback handler
function OAuthCallback() {
  const { setToken } = useAuthStore();
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  useEffect(() => {
    if (token) {
      setToken(token);
      window.location.href = '/dashboard';
    }
  }, [token]);
  return <PageLoader />;
}

export default App;
