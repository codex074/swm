import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Categories from './pages/Categories';
import Recurring from './pages/Recurring';
import Investments from './pages/Investments';
import Transactions from './pages/Transactions';
import Debts from './pages/Debts';
// Components
import AppLayout from './components/Layout/AppLayout';

function PrivateRoute({ children }) {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" />;
}

function AppContent() {
  const { currentUser } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={currentUser ? <Navigate to="/" /> : <Login />} />

      <Route path="/" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Dashboard />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="/accounts" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Accounts />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="/categories" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Categories />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="/recurring" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Recurring />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="/investments" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Investments />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="/transactions" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Transactions />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="/debts" element={
        <PrivateRoute>
          <DataProvider>
            <AppLayout>
              <Debts />
            </AppLayout>
          </DataProvider>
        </PrivateRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}


import { ToastProvider } from './contexts/ToastContext';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
