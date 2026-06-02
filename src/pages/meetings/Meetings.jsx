import { useEffect, useState } from 'react';
import api from '../../utils/axios';

import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../../components/ui/table';

import { Calendar, Video, Users, ExternalLink } from 'lucide-react';
import useToast from '../../hooks/useToast';
import { useNavigate } from 'react-router-dom';

export default function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const navigate = useNavigate();

  /* ---------------- FETCH MEETINGS ---------------- */

  const fetchMeetings = async () => {
    try {
      setLoading(true);

      const { data } = await api.get('/api/v1/meeting/upcoming-meetings');

      setMeetings(data || []);
    } catch (err) {
      console.error('Failed to fetch meetings', err);

      showToast(
        'Unable to fetch upcoming meetings. Please refresh the page.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchMeetings(); 

    const handleFocus = () => {
      fetchMeetings(); 
    };

    window.addEventListener('focus', handleFocus);

    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  /* ---------------- JOIN MEETING ---------------- */

  const handleJoin = async (meeting) => {
    try {
      const { data } = await api.post(
        `/api/v1/meeting/join-meeting/${meeting.id}`
      );

      if (data?.join_url) {
        showToast('Redirecting you to Microsoft Teams...', 'success');

        window.open(data.join_url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      console.error('Failed to join meeting', err);

      showToast('Unable to start the meeting. Please try again.', 'error');
    }
  };

  return (
    <div className='min-h-screen bg-slate-50'>
      {/* HEADER */}

      <div className='border-b bg-white'>
        <div className='max-w-7xl mx-auto px-8 py-6 flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <div className='p-3 bg-blue-600 rounded-lg shadow'>
              <Video className='w-5 h-5 text-white' />
            </div>

            <div>
              <h1 className='text-2xl font-semibold text-slate-900'>
                Meetings
              </h1>

              <p className='text-sm text-slate-500'>
                Manage and join upcoming case meetings
              </p>
            </div>
          </div>

          <div className='flex items-center gap-4'>
            <div className='text-sm text-slate-500'>
              Total Meetings: {meetings.length}
            </div>

            <Button
              variant='outline'
              onClick={() => navigate('/cases')}
              className='shadow-sm'
            >
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* CONTENT */}

      <div className='max-w-7xl mx-auto px-8 py-8'>
        <Card className='shadow-sm border border-slate-200'>
          <div className='overflow-x-auto'>
            <Table>
              {/* TABLE HEADER */}

              <TableHeader>
                <TableRow className='bg-slate-50'>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>End Time</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead className='text-right'>Action</TableHead>
                </TableRow>
              </TableHeader>

              {/* TABLE BODY */}

              <TableBody>
                {/* LOADING */}

                {loading && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className='text-center py-10 text-slate-500'
                    >
                      Loading meetings...
                    </TableCell>
                  </TableRow>
                )}

                {/* NO DATA */}

                {!loading && meetings.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className='text-center py-10 text-slate-500'
                    >
                      No meetings scheduled
                    </TableCell>
                  </TableRow>
                )}

                {/* DATA */}

                {!loading &&
                  meetings.map((meeting) => (
                    <TableRow
                      key={meeting.id}
                      className='hover:bg-slate-50 transition'
                    >
                      {/* TITLE */}

                      <TableCell className='font-medium text-slate-900'>
                        {meeting.meeting_title}
                      </TableCell>

                      {/* DESCRIPTION */}

                      <TableCell className='text-slate-600'>
                        {meeting.meeting_body || '—'}
                      </TableCell>

                      {/* START TIME */}

                      <TableCell className='text-slate-600'>
                        <div className='flex items-center gap-2'>
                          <Calendar className='w-4 h-4' />
                          {new Date(meeting.start_time_utc).toLocaleString()}
                        </div>
                      </TableCell>

                      {/* END TIME */}

                      <TableCell className='text-slate-600'>
                        {new Date(meeting.end_time_utc).toLocaleString()}
                      </TableCell>

                      {/* PARTICIPANTS */}

                      <TableCell>
                        <div className='flex items-center gap-2 text-slate-600'>
                          <Users className='w-4 h-4' />
                          {meeting.participants?.length || 0}
                        </div>
                      </TableCell>

                      {/* JOIN BUTTON */}

                      <TableCell className='text-right'>
                        <Button
                          size='sm'
                          className='flex items-center gap-2'
                          onClick={() => handleJoin(meeting)}
                          disabled={meeting.bot_joined}
                        >
                          Join
                          <ExternalLink className='w-4 h-4' />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
