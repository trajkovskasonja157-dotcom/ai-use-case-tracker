import { Navigate, Route, Routes } from 'react-router'
import Footer from './components/Footer.jsx'
import GuestRoute from './components/GuestRoute.jsx'
import Header from './components/Header.jsx'
import ManagerRoute from './components/ManagerRoute.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyUseCasesPage from './pages/MyUseCasesPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import UseCaseFormPage from './pages/UseCaseFormPage.jsx'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-ice text-navy">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<MyUseCasesPage />} />
          <Route path="/app/new" element={<UseCaseFormPage />} />
          <Route path="/app/:id/edit" element={<UseCaseFormPage />} />
          <Route element={<ManagerRoute />}>
            <Route path="/app/review" element={<ReviewPage />} />
            <Route path="/app/dashboard" element={<DashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </div>
  )
}
