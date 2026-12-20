import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import HomePage from './pages/HomePage.jsx'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-ice text-navy">
      <Header />
      <HomePage />
      <Footer />
    </div>
  )
}
