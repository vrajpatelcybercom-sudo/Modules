import { useState } from 'react'
import { BoardProvider } from './context/BoardContext'
import { DashboardPage } from './pages/DashboardPage'
import { BoardPage } from './pages/BoardPage'
import { ActivityPage } from './pages/ActivityPage'
import './App.css'

function AppContent() {
  const [currentPage, setCurrentPage] = useState('dashboard')

  const renderPage = () => {
    switch (currentPage) {
      case 'board':
        return <BoardPage />
      case 'activity':
        return <ActivityPage />
      case 'dashboard':
      default:
        return <DashboardPage onNavigate={setCurrentPage} />
    }
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            📊 Task Board Evaluator
          </div>
          <div className="nav-menu">
            <button
              className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentPage('dashboard')}
            >
              📈 Dashboard
            </button>
            <button
              className={`nav-item ${currentPage === 'board' ? 'active' : ''}`}
              onClick={() => setCurrentPage('board')}
            >
              🗂️ Boards
            </button>
            <button
              className={`nav-item ${currentPage === 'activity' ? 'active' : ''}`}
              onClick={() => setCurrentPage('activity')}
            >
              📊 Activity
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        {renderPage()}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <p>Task Board Evaluation System v1.0 | Built with React & Context API</p>
          <div className="footer-features">
            <span>🎯 Board Management</span>
            <span>⚡ Smart Workload</span>
            <span>🔄 Conflict Resolution</span>
            <span>📊 Activity Tracking</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BoardProvider>
      <AppContent />
    </BoardProvider>
  )
}

export default App
