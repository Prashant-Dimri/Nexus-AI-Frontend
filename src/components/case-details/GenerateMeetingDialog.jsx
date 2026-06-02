import { useState, useMemo, useEffect } from 'react';
import { format } from 'date-fns';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

import api from '../../utils/axios';
import useToast from '../../hooks/useToast';

const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
];

const DURATIONS = [30, 45, 60, 90];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeTimezone = (tz) => {
  if (tz === 'Asia/Calcutta') return 'Asia/Kolkata';
  return tz;
};

function generateSlots() {
  const slots = [];
  for (let hour = 9; hour <= 18; hour++) {
    ['00', '30'].forEach((minute) => {
      slots.push(`${String(hour).padStart(2, '0')}:${minute}`);
    });
  }
  return slots;
}

function SimpleCalendar({ selected, onSelect }) {
  const [currentView, setCurrentView] = useState(new Date());

  const year = currentView.getFullYear();
  const month = currentView.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const prevMonth = () => setCurrentView(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentView(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div style={{ width: '100%', padding: '12px', boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <button
          onClick={prevMonth}
          style={{
            background: 'none', border: '1px solid #e5e7eb', borderRadius: '6px',
            width: '28px', height: '28px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          ‹
        </button>
        <span style={{ fontSize: '14px', fontWeight: 500 }}>{MONTHS[month]} {year}</span>
        <button
          onClick={nextMonth}
          style={{
            background: 'none', border: '1px solid #e5e7eb', borderRadius: '6px',
            width: '28px', height: '28px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          ›
        </button>
      </div>

      {/* Grid */}
      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {DAYS.map((d) => (
              <th key={d} style={{
                textAlign: 'center', fontSize: '12px', color: '#9ca3af',
                fontWeight: 400, paddingBottom: '8px',
              }}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((day, di) => {
                if (!day) return <td key={di} />;

                const date = new Date(year, month, day);
                date.setHours(0, 0, 0, 0);
                const isDisabled = date < today;
                const isSelected =
                  selected &&
                  selected.getFullYear() === year &&
                  selected.getMonth() === month &&
                  selected.getDate() === day;
                const isToday = date.getTime() === today.getTime();

                return (
                  <td key={di} style={{ textAlign: 'center', padding: '2px 0' }}>
                    <button
                      onClick={() => !isDisabled && onSelect(date)}
                      disabled={isDisabled}
                      style={{
                        width: '32px',
                        height: '32px',
                        margin: '0 auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        border: 'none',
                        fontSize: '13px',
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        background: isSelected ? '#2563eb' : isToday ? '#f3f4f6' : 'transparent',
                        color: isSelected ? '#fff' : isDisabled ? '#d1d5db' : '#111827',
                        fontWeight: isSelected || isToday ? 600 : 400,
                      }}
                    >
                      {day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GenerateMeetingDialog({ open, onOpenChange, caseId }) {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);

  const [form, setForm] = useState({
    participant_emails: '',
    meeting_title: '',
    meeting_body: '',
    selected_slot: '',
    duration_minutes: 30,
    timezone: normalizeTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone),
  });

  const slots = generateSlots();

  const parsedEmails = useMemo(
    () =>
      form.participant_emails
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean),
    [form.participant_emails]
  );

  const hasInvalidEmail =
    parsedEmails.length > 0 &&
    parsedEmails.some((email) => !EMAIL_REGEX.test(email));

  const canSubmit =
    form.meeting_title.trim() &&
    parsedEmails.length > 0 &&
    !hasInvalidEmail &&
    selectedDate &&
    form.selected_slot;

  useEffect(() => {
    if (!selectedDate) return;
    fetchBookedSlots();
  }, [selectedDate, form.timezone]);

  const fetchBookedSlots = async () => {
    try {
      const date = format(selectedDate, 'yyyy-MM-dd');
      const { data } = await api.get('/api/v1/meeting/available-slots', {
        params: { case_id: caseId, date, timezone: form.timezone },
      });

      const booked = data.booked_slots.flatMap((slot) => {
        const start = new Date(`${slot.start}Z`);
        const end = new Date(`${slot.end}Z`);
        const blocked = [];
        let current = new Date(start);
        while (current < end) {
          blocked.push(
            current.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })
          );
          current.setMinutes(current.getMinutes() + 30);
        }
        return blocked;
      });

      setBookedSlots(booked);
    } catch (error) {
      console.error(error);
    }
  };

  const createMeeting = async () => {
    if (!canSubmit) return;

    const [hour, minute] = form.selected_slot.split(':');
    const startDate = new Date(selectedDate);
    startDate.setHours(Number(hour));
    startDate.setMinutes(Number(minute));
    startDate.setSeconds(0);

    try {
      setLoading(true);
      await api.post('/api/v1/meeting/create', {
        case_id: Number(caseId),
        participant_emails: parsedEmails,
        meeting_title: form.meeting_title,
        meeting_body: form.meeting_body,
        start_time: startDate.toISOString(),
        duration_minutes: Number(form.duration_minutes),
        timezone: form.timezone,
      });

      showToast('Meeting scheduled successfully', 'success');
      onOpenChange(false);

      setForm({
        participant_emails: '',
        meeting_title: '',
        meeting_body: '',
        selected_slot: '',
        duration_minutes: 30,
        timezone: normalizeTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone),
      });
      setSelectedDate(null);
      setBookedSlots([]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[95vw] md:max-w-4xl max-h-[90vh] overflow-y-auto p-4 md:p-6">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="flex flex-wrap items-center gap-2 text-xl md:text-2xl">
            Schedule Meeting
            <Badge variant="secondary" className="text-sm">
              Case #{caseId}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mt-4">
          {/* LEFT SIDE */}
          <div className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Meeting title <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="e.g., Initial Consultation"
                value={form.meeting_title}
                onChange={(e) => setForm({ ...form, meeting_title: e.target.value })}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Description (optional)
              </label>
              <Textarea
                placeholder="Add meeting agenda or notes..."
                value={form.meeting_body}
                onChange={(e) => setForm({ ...form, meeting_body: e.target.value })}
                rows={3}
                className="w-full resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Participant emails <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="email1@example.com, email2@example.com"
                value={form.participant_emails}
                onChange={(e) => setForm({ ...form, participant_emails: e.target.value })}
                className="w-full"
              />
              <p className="text-xs text-gray-500">Separate multiple emails with commas</p>
              {hasInvalidEmail && (
                <p className="text-sm text-red-500 flex items-center gap-1 mt-1">
                  ⚠️ Please enter valid email addresses
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Duration</label>
                <Select
                  value={String(form.duration_minutes)}
                  onValueChange={(val) => setForm({ ...form, duration_minutes: Number(val) })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATIONS.map((duration) => (
                      <SelectItem key={duration} value={String(duration)}>
                        {duration} minutes
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Timezone</label>
                <Select
                  value={form.timezone}
                  onValueChange={(val) => setForm({ ...form, timezone: normalizeTimezone(val) })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(selectedDate || form.selected_slot || parsedEmails.length > 0) && (
              <div className="rounded-lg border bg-gradient-to-br from-blue-50 to-white p-4 mt-2">
                <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  📋 Meeting Summary
                </h4>
                <div className="space-y-1.5 text-sm">
                  {selectedDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Date:</span>
                      <span className="font-medium">{format(selectedDate, 'PPP')}</span>
                    </div>
                  )}
                  {form.selected_slot && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Time:</span>
                      <span className="font-medium">{form.selected_slot}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Duration:</span>
                    <span className="font-medium">{form.duration_minutes} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Timezone:</span>
                    <span className="font-medium">{form.timezone}</span>
                  </div>
                  {parsedEmails.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Participants:</span>
                      <span className="font-medium">{parsedEmails.length}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="space-y-5">
            {/* Calendar */}
            <div className="rounded-xl border bg-white shadow-sm">
              <SimpleCalendar
                selected={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  setForm((prev) => ({ ...prev, selected_slot: '' }));
                }}
              />
              {selectedDate && (
                <div className="px-3 pb-3">
                  <div className="text-center text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                    Selected: {format(selectedDate, 'EEEE, MMM d, yyyy')}
                  </div>
                </div>
              )}
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <h3 className="font-semibold text-gray-800">Select Time Slot</h3>
                  <Badge variant="outline" className="text-xs">
                    {slots.length - bookedSlots.length} slots available
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[280px] overflow-y-auto pr-1 pb-1">
                  {slots.map((slot) => {
                    const booked = bookedSlots.includes(slot);
                    const isSelected = form.selected_slot === slot;
                    return (
                      <Button
                        key={slot}
                        type="button"
                        variant={isSelected ? 'default' : 'outline'}
                        disabled={booked}
                        className={`
                          w-full text-sm py-2 h-auto font-normal
                          ${booked ? 'disabled:opacity-50 disabled:bg-gray-100 disabled:line-through cursor-not-allowed' : ''}
                          ${isSelected ? 'ring-2 ring-blue-400 ring-offset-1 bg-blue-600' : ''}
                          transition-all duration-200
                        `}
                        onClick={() => setForm({ ...form, selected_slot: slot })}
                      >
                        {slot}
                      </Button>
                    );
                  })}
                </div>

                {!form.selected_slot && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                    ⏰ Please select an available time slot
                  </p>
                )}
              </div>
            )}

            {!selectedDate && (
              <div className="flex items-center justify-center h-40 rounded-lg border-2 border-dashed bg-gray-50">
                <div className="text-center">
                  <p className="text-sm text-gray-500">📅 Select a date to see available time slots</p>
                  <p className="text-xs text-gray-400 mt-1">Click on any date in the calendar above</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 mt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={createMeeting}
            disabled={!canSubmit || loading}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Creating...
              </span>
            ) : (
              'Create Meeting'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}