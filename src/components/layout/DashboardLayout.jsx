import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Gavel,
  PanelLeftOpen,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '../ui/button';
import UserMenu from './UserMenu';
import { useAuth } from '../../context/AuthContext';

const SIDEBAR_WIDTH = 288;
const SIDEBAR_PEEK = 22;


const navigationItems = [
  {
    to: '/cases',
    label: 'Cases',
    description: 'Manage legal matters',
    icon: Gavel,
  },
  {
    to: '/users',
    label: 'All Users',
    description: 'View platform members',
    icon: Users,
  },
  {
    to: '/approvals',
    label: 'Approval List',
    description: 'Review pending files',
    icon: ShieldCheck,
  },
];

const pageMeta = {
  '/cases': {
    title: 'Case Management',
    description: 'Manage and track all your legal cases',
  },
  '/users': {
    title: 'All Users',
    description: 'View everyone who can access the platform',
  },
  '/approvals': {
    title: 'Approval List',
    description: 'Review files that need approval',
  },
};

const DashboardLayout = () => {
  const { user } = useAuth();

  const roles = user?.roles || [];
  const isAdmin = roles.includes('ADMIN');
  const isManager = roles.includes('MANAGER');

  const canViewUsers = isAdmin || isManager;
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeMeta = pageMeta[location.pathname] || pageMeta['/cases'];
  const showCreateCase = location.pathname === '/cases';

  return (
    <div className='min-h-screen overflow-x-hidden bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20'>
      {/* 🔹 Hover Trigger Area (VERY LEFT EDGE ONLY) */}
      <div
        className="fixed left-0 top-0 h-full z-50"
        style={{ width: '10px' }}   // 👈 control sensitivity here
        onMouseEnter={() => setSidebarOpen(true)}
      />

      {/* 🔹 Sidebar */}
      <div
        className='fixed inset-y-0 left-0 z-40'
        style={{ width: `${SIDEBAR_WIDTH}px` }}
        onMouseLeave={() => setSidebarOpen(false)}
      >
        <div
          className='absolute left-0 top-0 h-full w-full transition-transform duration-300 ease-out'
          style={{
            transform: sidebarOpen
              ? 'translateX(0)'
              : `translateX(-${SIDEBAR_WIDTH - SIDEBAR_PEEK}px)`,
          }}
        >
          <div className='flex h-full'>
            <aside className='flex w-[266px] flex-col border-r border-slate-200/70 bg-white/92 px-4 py-6 shadow-2xl backdrop-blur-xl'>
              <div className='mb-6 px-3'>
                <p className='text-xs uppercase tracking-[0.24em] text-slate-400'>
                  Workspace
                </p>
                <p className='mt-2 text-sm text-slate-600'>
                  Move to the left edge anytime to open navigation.
                </p>
              </div>

              <nav className='space-y-2'>
                {navigationItems
                  .filter(item => {
                    // hide approvals if not admin
                    if (item.to === '/approvals' && !isAdmin) return false;

                    // hide all users if not admin (member should not see it)
                    if (item.to === '/users' && !canViewUsers) return false;

                    return true;
                  })
                  .map(({ to, label, description, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        [
                          'flex items-start gap-3 rounded-xl border px-4 py-4 transition-all',
                          isActive
                            ? 'border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-sm'
                            : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50',
                        ].join(' ')
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div
                            className={[
                              'rounded-lg p-2',
                              isActive
                                ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md'
                                : 'bg-slate-100 text-slate-500',
                            ].join(' ')}
                          >
                            <Icon className='h-4 w-4' />
                          </div>
                          <div>
                            <p className={isActive ? 'text-slate-900' : 'text-slate-700'}>
                              {label}
                            </p>
                            <p className='mt-1 text-sm text-slate-500'>{description}</p>
                          </div>
                        </>
                      )}
                    </NavLink>
                  ))}
              </nav>
            </aside>

            <div className='flex w-[22px] items-center justify-center border-r border-slate-200/80 bg-white/95 shadow-lg'>
              <div className='flex h-24 w-5 flex-col items-center justify-center rounded-full bg-gradient-to-b from-blue-600 to-indigo-600 text-white shadow-md'>
                {sidebarOpen ? (
                  <ChevronRight className='h-4 w-4 rotate-180' />
                ) : (
                  <PanelLeftOpen className='h-4 w-4' />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='border-b border-slate-200/60 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 shadow-sm'>
        <div className='flex w-full items-start justify-between px-10 py-8 pl-14'>
          <div className='flex items-start gap-5'>
            <div className='rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 p-4 shadow-lg shadow-blue-600/20'>
              <Gavel className='h-7 w-7 text-white' />
            </div>
            <div>
              <h1 className='mb-2 text-3xl text-slate-900'>{activeMeta.title}</h1>
              <p className='text-lg text-slate-600'>{activeMeta.description}</p>
            </div>
          </div>

          <div className='flex items-center gap-4'>
            {showCreateCase && (
              <Button
                onClick={() => navigate('/cases/create')}
                className='bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg'
              >
                <Plus className='mr-2 h-4 w-4' />
                Create New Case
              </Button>
            )}
            <UserMenu />
          </div>
        </div>
      </div>

      <main className='w-full px-10 py-8 pl-14'>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
