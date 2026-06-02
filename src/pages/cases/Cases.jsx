import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Eye,
  Gavel,
  MessageSquare,
  Search,
  Users,
} from 'lucide-react';
import { AIChatbotModal } from '../../components/AIChatBotModal';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import AssignUsersModal from "../../components/cases/AssignUsersModal";
import AssignManagersModal from "../../components/cases/AssignManagersModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import api from '../../utils/axios';

const PAGE_SIZE = 10;
const DEBOUNCE_DELAY = 300;
const FALLBACK = '-';

const Cases = () => {
  const navigate = useNavigate();

  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [selectedChatCaseId, setSelectedChatCaseId] = useState(null);
  const [selectedChatCaseName, setSelectedChatCaseName] = useState('');
  const [meetingsCount, setMeetingsCount] = useState(0);
  const roles = JSON.parse(localStorage.getItem("roles") || "[]");

  const isAdmin = roles.includes("ADMIN");
  const isManager = roles.includes("MANAGER");
  const isMember = roles.includes("USER"); // or MEMBER based on your backend

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [managerModalOpen, setManagerModalOpen] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState(null);


  const parseParties = (parties) => {
    if (!parties) return { plaintiff: FALLBACK, defendant: FALLBACK };

    const [plaintiff, defendant] = parties.split(' vs ');

    return {
      plaintiff: plaintiff || FALLBACK,
      defendant: defendant || FALLBACK,
    };
  };

  const calculatePriorityFromDate = (nextCourtDate) => {
    if (!nextCourtDate) return 'low';

    const today = new Date();
    const courtDate = new Date(nextCourtDate);
    const diffDays = Math.ceil((courtDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays <= 5) return 'high';
    if (diffDays <= 10) return 'medium';
    return 'low';
  };

  const fetchCases = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const skip = (page - 1) * PAGE_SIZE;

      const { data } = await api.get('/api/v1/cases/list-cases', {
        params: {
          skip,
          limit: PAGE_SIZE,
          case_name: search || undefined,
        },
      });

      setCases(data.items || []);
      setTotal(data.total || 0);
      setMeetingsCount(data.total_upcoming_meetings || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong while fetching cases'
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCount = cases.filter((item) => item.status === 'active').length;

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700';
      case 'pending':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-700';
      case 'closed':
        return 'border-slate-500/30 bg-slate-500/10 text-slate-700';
      case 'archived':
        return 'border-blue-500/30 bg-blue-500/10 text-blue-700';
      default:
        return 'border-slate-500/30 bg-slate-500/10 text-slate-700';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-rose-500/30 bg-rose-500/10 text-rose-700';
      case 'medium':
        return 'border-orange-500/30 bg-orange-500/10 text-orange-700';
      case 'low':
        return 'border-teal-500/30 bg-teal-500/10 text-teal-700';
      default:
        return 'border-slate-500/30 bg-slate-500/10 text-slate-700';
    }
  };

  return (
    <Card className='border-slate-200/60 shadow-lg'>
      <div className='border-b border-slate-200/60 p-8'>
        <div className='mb-8 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center'>
          <div className='relative flex-1 max-w-md'>
            <Search className='absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 transform text-slate-400' />
            <Input
              placeholder='Search by case ID or title...'
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className='py-6 pl-12 pr-4 text-base shadow-sm'
            />
          </div>

          <div className='flex flex-wrap gap-4'>
            <div className='rounded-xl border border-blue-200/60 bg-gradient-to-br from-blue-50 to-indigo-50 px-6 py-4 shadow-sm'>
              <p className='mb-1 text-sm text-slate-600'>Total Cases</p>
              <p className='text-2xl text-slate-900'>{total}</p>
            </div>

            <div className='rounded-xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50 to-teal-50 px-6 py-4 shadow-sm'>
              <p className='mb-1 text-sm text-slate-600'>Active Cases</p>
              <p className='text-2xl text-slate-900'>{activeCount}</p>
            </div>

            <Button
              variant='ghost'
              onClick={() => navigate('/meetings')}
              className='h-auto flex-col items-start rounded-xl border border-purple-200/60 bg-gradient-to-br from-purple-50 to-pink-50 px-6 py-4 shadow-sm transition-all hover:shadow-md'
            >
              <p className='mb-1 text-sm text-slate-600'>Upcoming Meetings</p>
              <p className='text-2xl text-slate-900'>{meetingsCount}</p>
            </Button>
          </div>
        </div>

        {error && (
          <div className='rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700'>
            {error}
          </div>
        )}
      </div>

      <div className='overflow-x-auto'>
        <Table>
          <TableHeader>
            <TableRow className='bg-slate-50/50 hover:bg-slate-50/50'>
              <TableHead className='text-slate-700'>Case ID</TableHead>
              <TableHead className='text-slate-700'>Case Title</TableHead>
              <TableHead className='text-slate-700'>Parties</TableHead>
              <TableHead className='text-slate-700'>Status</TableHead>
              <TableHead className='text-slate-700'>Priority</TableHead>
              <TableHead className='text-slate-700'>Next Date</TableHead>
              <TableHead className='text-slate-700'>Attorney</TableHead>
              <TableHead className='text-right text-slate-700'>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={8} className='py-12 text-center text-slate-500'>
                  Loading cases...
                </TableCell>
              </TableRow>
            )}

            {!loading && cases.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className='py-12 text-center text-slate-500'>
                  No cases found
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              cases.map((item) => {
                const meta = item.case_metadata || {};
                const { plaintiff, defendant } = parseParties(meta.parties);
                const priority = calculatePriorityFromDate(meta.next_court_date);

                return (
                  <TableRow
                    key={item.id}
                    className='transition-colors hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30'
                  >
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <div className='rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 p-2 shadow-sm'>
                          <Gavel className='h-3.5 w-3.5 text-white' />
                        </div>
                        <span className='text-slate-900'>{item.case_no || FALLBACK}</span>
                      </div>
                    </TableCell>

                    <TableCell className='text-slate-900'>
                      {item.case_name || FALLBACK}
                    </TableCell>

                    <TableCell>
                      <div className='flex items-start gap-2'>
                        <Users className='mt-0.5 h-4 w-4 text-slate-400' />
                        <div className='text-sm'>
                          <p className='text-slate-900'>{plaintiff}</p>
                          <p className='text-xs text-slate-500'>vs.</p>
                          <p className='text-slate-900'>{defendant}</p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant='outline'
                        className={getStatusColor(item.status || 'active')}
                      >
                        {item.status || 'active'}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge variant='outline' className={getPriorityColor(priority)}>
                        {priority}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className='flex items-center gap-2 text-slate-600'>
                        <Calendar className='h-4 w-4' />
                        <span className='text-sm'>
                          {meta.next_court_date
                            ? new Date(meta.next_court_date).toLocaleDateString()
                            : FALLBACK}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className='text-slate-600'>
                      {meta.attorney || FALLBACK}
                    </TableCell>

                    <TableCell>
                      <div className='flex items-center justify-end gap-1'>

                        {/* View */}
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => navigate(`/cases/${item.id}`)}
                          className='group hover:bg-blue-50'
                          title='View Case Details'
                        >
                          <Eye className='h-4 w-4 text-slate-600 group-hover:text-blue-600' />
                        </Button>

                        {/* Chatbot */}
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => {
                            setSelectedChatCaseId(item.id);
                            setSelectedChatCaseName(item.case_name || 'Case');
                            setChatbotOpen(true);
                          }}
                          className='group hover:bg-purple-50'
                          title='AI Chatbot'
                        >
                          <MessageSquare className='h-4 w-4 text-slate-600 group-hover:text-purple-600' />
                        </Button>

                        {/* Assign Users → ADMIN + MANAGER */}
                        {(isAdmin || isManager) && (
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => {
                              setSelectedCaseId(item.id);
                              setUserModalOpen(true);
                            }}
                            className='group hover:bg-green-50'
                            title='Assign Users'
                          >
                            <Users className='h-4 w-4 text-slate-600 group-hover:text-green-600' />
                          </Button>
                        )}

                        {/* Assign Managers → ONLY ADMIN */}
                        {isAdmin && (
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => {
                              setSelectedCaseId(item.id);
                              setManagerModalOpen(true);
                            }}
                            className='group hover:bg-orange-50'
                            title='Assign Managers'
                          >
                            <Gavel className='h-4 w-4 text-slate-600 group-hover:text-orange-600' />
                          </Button>
                        )}

                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>

      <div className='border-t border-slate-200/60 bg-slate-50/30 p-6'>
        <div className='flex items-center justify-between text-sm text-slate-600'>
          <p>
            Showing <span className='font-medium'>{cases.length}</span> of{' '}
            <span className='font-medium'>{total}</span> cases
          </p>
          <p className='text-xs'>
            Each case has an AI-powered chatbot to assist with case-related questions
          </p>
        </div>
      </div>

      <AIChatbotModal
        isOpen={chatbotOpen}
        onClose={() => setChatbotOpen(false)}
        caseId={selectedChatCaseId}
        caseName={selectedChatCaseName}
      />

      {totalPages > 1 && (
        <div className='flex items-center justify-end gap-3 p-4 text-sm'>
          <Button
            size='sm'
            variant='outline'
            disabled={page === 1}
            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
          >
            Previous
          </Button>

          <span>
            Page {page} of {totalPages}
          </span>

          <Button
            size='sm'
            variant='outline'
            disabled={page === totalPages}
            onClick={() =>
              setPage((currentPage) => Math.min(totalPages, currentPage + 1))
            }
          >
            Next
          </Button>
        </div>
      )}
      <AssignUsersModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        caseId={selectedCaseId}
      />

      <AssignManagersModal
        open={managerModalOpen}
        onClose={() => setManagerModalOpen(false)}
        caseId={selectedCaseId}
      />
    </Card>
  );
};

export default Cases;
