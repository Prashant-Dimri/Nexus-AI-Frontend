import { Navigate, Route, Routes } from 'react-router-dom';
import Signup from '../components/auth/Signup';
import Login from '../components/auth/Login';
import DashboardLayout from '../components/layout/DashboardLayout';
import ApprovalList from '../pages/approvals/ApprovalList';
import CaseDetails from '../pages/cases/CaseDetails';
import Cases from '../pages/cases/Cases';
import CreateCase from '../pages/cases/CreateCase';
import Meetings from '../pages/meetings/Meetings';
import AllUsers from '../pages/users/AllUsers';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('authToken');

  if (!token) {
    return <Navigate to='/login' replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/login' replace />} />

      <Route path='/login' element={<Login />} />
      <Route path='/signup' element={<Signup />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path='/cases' element={<Cases />} />
        <Route path='/users' element={<AllUsers />} />
        <Route path='/approvals' element={<ApprovalList />} />
      </Route>

      <Route
        path='/cases/create'
        element={
          <ProtectedRoute>
            <CreateCase />
          </ProtectedRoute>
        }
      />

      <Route
        path='/cases/:id'
        element={
          <ProtectedRoute>
            <CaseDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path='/meetings'
        element={
          <ProtectedRoute>
            <Meetings />
          </ProtectedRoute>
        }
      />

      <Route path='*' element={<Navigate to='/login' />} />
    </Routes>
  );
};

export default AppRoutes;
