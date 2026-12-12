import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import ResponsiveDateField from '@/components/ui/responsive-date-field';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import ResponsiveSelect from '@/components/ui/responsive-select';
import TripInvitePicker from '@/components/vacation/TripInvitePicker';
import TripTypePicker from '@/components/vacation/TripTypePicker';

const REMINDER_OPTIONS = [
  { days: 1, label: '1 day before' },
  { days: 3, label: '3 days before' },
  { days: 7, label: '1 week before' },
  { days: 30, label: '1 month before' },
];

export default function TripAddForm({ people, onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [tripType, setTripType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [who, setWho] = useState('both');
  const [invitees, setInvitees] = useState([]);
  const [notes, setNotes] = useState('');
  const [reminderDays, setReminderDays] = useState([7, 1]);

  const toggleReminder = (days) => {
    setReminderDays((prev) => (prev.includes(days) ? prev.filter((d) => d !== days) : [...prev, days]));
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    const firstConnection = invitees.find((i) => i.personId);
    onAdd({
      name: name.trim(),
      destination: destination.trim(),
      tripType,
      startDate, endDate, who,
      personId: firstConnection?.personId || '',
      invitees,
      notes: notes.trim(),
      reminderDays,
    });
  };

  return (
    <div className="space-y-2 mb-5">
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Trip name" className="h-11" autoFocus />
      <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Destination (optional)" className="h-11" />
      <TripTypePicker value={tripType} onChange={setTripType} />
      <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)" className="min-h-[80px] resize-none" />
      <ResponsiveSelect
        value={who}
        onValueChange={setWho}
        options={[
          { value: 'both', label: 'Me & my partner' },
          { value: 'me', label: 'Just me' },
          { value: 'partner', label: 'My partner' },
        ]}
        ariaLabel="Who is this trip for"
        className="h-11"
      />
      <TripInvitePicker people={people} invitees={invitees} onChange={setInvitees} />
      <div className="flex gap-2">
        <ResponsiveDateField value={startDate} onChange={setStartDate} className="h-11 flex-1" ariaLabel="Start date" />
        <ResponsiveDateField value={endDate} onChange={setEndDate} className="h-11 flex-1" ariaLabel="End date" />
      </div>
      {startDate && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Remind me</p>
          <div className="flex gap-1.5 flex-wrap">
            {REMINDER_OPTIONS.map((r) => (
              <button
                key={r.days}
                onClick={() => toggleReminder(r.days)}
                className={`text-xs px-3 py-1.5 rounded-full border ${
                  reminderDays.includes(r.days) ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <Button onClick={handleSubmit} disabled={!name.trim()} className="w-full h-11">Create trip</Button>
    </div>
  );
}