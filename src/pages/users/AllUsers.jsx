import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Card } from '../../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import api from '../../utils/axios';

const FALLBACK = '-';

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const roles = JSON.parse(localStorage.getItem('roles') || '[]');
  const isAdmin = roles.includes('ADMIN');
  const handleMakeManager = async (userId) => {
    try {
      await api.post('/api/v1/users/make-manager', {
        user_id: userId
      });

      // refresh list
      const { data } = await api.get('/api/v1/users/list');
      const items = Array.isArray(data)
        ? data
        : data.items || data.users || data.data || [];

      setUsers(items);
    } catch (err) {
      console.error(err);
      alert('Failed to make manager');
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError('');

      try {
        const { data } = await api.get('/api/v1/users/list');
        const items = Array.isArray(data)
          ? data
          : data.items || data.users || data.data || [];

        setUsers(items);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Something went wrong while fetching users'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <Card className='overflow-hidden border-slate-200/60 shadow-lg'>
      <div className='border-b border-slate-200/60 p-8'>
        <div className='flex items-center justify-between gap-4'>
          <div>
            <p className='text-sm uppercase tracking-[0.2em] text-slate-400'>
              Team Directory
            </p>
            <h2 className='mt-2 text-2xl text-slate-900'>All registered users</h2>
            <p className='mt-2 text-slate-600'>
              Browse users and their assigned roles.
            </p>
          </div>

          <div className='rounded-xl border border-blue-200/60 bg-gradient-to-br from-blue-50 to-indigo-50 px-6 py-4 shadow-sm'>
            <p className='text-sm text-slate-600'>Total Users</p>
            <div className='mt-2 flex items-center gap-2 text-slate-900'>
              <Users className='h-4 w-4 text-blue-600' />
              <span className='text-2xl'>{users.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className='overflow-x-auto'>
        <Table>
          <TableHeader>
            <TableRow className='bg-slate-50/50 hover:bg-slate-50/50'>
              <TableHead className='text-slate-700'>User</TableHead>
              <TableHead className='text-slate-700'>Email</TableHead>
              <TableHead className='text-slate-700'>Roles</TableHead>
              <TableHead className='text-slate-700'>Status</TableHead>
              {isAdmin &&
                <TableHead className='text-slate-700'>action</TableHead>
              }
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={4} className='py-12 text-center text-slate-500'>
                  Loading users...
                </TableCell>
              </TableRow>
            )}

            {!loading && error && (
              <TableRow>
                <TableCell colSpan={4} className='py-12 text-center text-rose-600'>
                  {error}
                </TableCell>
              </TableRow>
            )}

            {!loading && !error && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className='py-12 text-center text-slate-500'>
                  No users found
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              !error &&
              users.map((user, index) => {
                const displayName =
                  user.name ||
                  user.full_name ||
                  user.username ||
                  `User ${index + 1}`;
                const email = user.email || FALLBACK;
                const roles = user.roles || [];
                const status = user.status || 'active';
                const userRoles = user.roles || [];
                const isManager = userRoles.includes('MANAGER');

                return (
                  <TableRow
                    key={user.id || user.user_id || `${email}-${index}`}
                    className='transition-colors hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30'
                  >
                    <TableCell>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm text-white shadow-sm'>
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className='text-slate-900'>{displayName}</p>
                          <p className='text-xs text-slate-500'>
                            ID: {user.id || user.user_id || FALLBACK}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className='text-slate-600'>{email}</TableCell>

                    <TableCell>
                      <div className='flex flex-wrap gap-2'>
                        {roles.length ? (
                          roles.map((role, roleIndex) => (
                            <Badge
                              key={`${role}-${roleIndex}`}
                              variant='outline'
                              className='border-blue-200 bg-blue-50 text-blue-700'
                            >
                              {role}
                            </Badge>
                          ))
                        ) : (
                          <span className='text-sm text-slate-400'>{FALLBACK}</span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant='outline'
                        className='border-emerald-200 bg-emerald-50 text-emerald-700'
                      >
                        {status}
                      </Badge>
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        {isManager ? (
                          <span className="px-3 py-1 text-sm text-slate-400 bg-slate-100 rounded-md cursor-not-allowed">
                            Already Manager
                          </span>
                        ) : (
                          <button
                            onClick={() => handleMakeManager(user.id || user.user_id)}
                            className="px-3 py-1 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                          >
                            Make Manager
                          </button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};

export default AllUsers;
