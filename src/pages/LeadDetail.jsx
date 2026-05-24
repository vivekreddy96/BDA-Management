import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Calendar,
  MessageSquare,
  Video,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getLead, addNote, addMeeting, updateFollowUp } from '../services/leadService';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/constants';

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [meetingForm, setMeetingForm] = useState({ title: '', date: '', location: '', notes: '' });
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [followUp, setFollowUp] = useState('');

  const fetchLead = async () => {
    try {
      const { data } = await getLead(id);
      setLead(data.data);
      setFollowUp(
        data.data.followUpDate
          ? new Date(data.data.followUpDate).toISOString().split('T')[0]
          : ''
      );
    } catch {
      toast.error('Lead not found');
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLead();
  }, [id]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      const { data } = await addNote(id, noteText);
      setLead(data.data);
      setNoteText('');
      toast.success('Note added');
    } catch {
      toast.error('Failed to add note');
    }
  };

  const handleAddMeeting = async (e) => {
    e.preventDefault();
    try {
      const { data } = await addMeeting(id, meetingForm);
      setLead(data.data);
      setMeetingForm({ title: '', date: '', location: '', notes: '' });
      setShowMeetingForm(false);
      toast.success('Meeting scheduled');
    } catch {
      toast.error('Failed to add meeting');
    }
  };

  const handleFollowUp = async () => {
    try {
      const { data } = await updateFollowUp(id, followUp || null);
      setLead(data.data);
      toast.success('Follow-up date updated');
    } catch {
      toast.error('Failed to update follow-up');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!lead) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/leads')} className="btn-secondary p-2">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="page-title">{lead.companyName}</h1>
            <StatusBadge status={lead.status} />
          </div>
          <p className="page-subtitle">{lead.industry} · {lead.source}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <div className="card">
            <h2 className="mb-4 text-lg font-semibold">Contact Information</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>{lead.contactPerson}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-slate-400" />
                <a href={`mailto:${lead.email}`} className="text-brand-600 hover:underline">{lead.email}</a>
              </div>
              {lead.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{lead.phone}</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="mb-4 text-lg font-semibold">Deal Details</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Value</dt>
                <dd className="font-semibold">{formatCurrency(lead.value)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Assigned To</dt>
                <dd>
                  {lead.assignedTo ? (
                    <Link to={`/employees/${lead.assignedTo._id}`} className="text-brand-600 hover:underline">
                      {lead.assignedTo.name}
                    </Link>
                  ) : (
                    'Unassigned'
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Created</dt>
                <dd>{formatDate(lead.createdAt)}</dd>
              </div>
            </dl>
            {lead.description && (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{lead.description}</p>
            )}
          </div>

          <div className="card">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Calendar className="h-5 w-5" /> Follow-up
            </h2>
            <input
              type="date"
              className="input-field mb-3"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
            />
            <button onClick={handleFollowUp} className="btn-primary w-full text-sm">
              Update Follow-up Date
            </button>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <MessageSquare className="h-5 w-5" /> Notes
            </h2>
            <form onSubmit={handleAddNote} className="mb-4">
              <textarea
                className="input-field mb-2"
                rows={3}
                placeholder="Add a note about this lead..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <button type="submit" className="btn-primary text-sm">Add Note</button>
            </form>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {lead.notes?.length === 0 ? (
                <p className="text-sm text-slate-500">No notes yet</p>
              ) : (
                [...lead.notes].reverse().map((note) => (
                  <div key={note._id} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="text-sm text-slate-700 dark:text-slate-300">{note.content}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {note.createdBy?.name || 'User'} · {formatDate(note.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Video className="h-5 w-5" /> Meetings
              </h2>
              <button
                onClick={() => setShowMeetingForm(!showMeetingForm)}
                className="btn-secondary text-sm"
              >
                <Plus className="h-4 w-4" /> Schedule
              </button>
            </div>

            {showMeetingForm && (
              <form onSubmit={handleAddMeeting} className="mb-4 space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                <input
                  required
                  className="input-field"
                  placeholder="Meeting title"
                  value={meetingForm.title}
                  onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })}
                />
                <input
                  required
                  type="datetime-local"
                  className="input-field"
                  value={meetingForm.date}
                  onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
                />
                <input
                  className="input-field"
                  placeholder="Location"
                  value={meetingForm.location}
                  onChange={(e) => setMeetingForm({ ...meetingForm, location: e.target.value })}
                />
                <textarea
                  className="input-field"
                  placeholder="Notes"
                  rows={2}
                  value={meetingForm.notes}
                  onChange={(e) => setMeetingForm({ ...meetingForm, notes: e.target.value })}
                />
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary text-sm">Save Meeting</button>
                  <button type="button" onClick={() => setShowMeetingForm(false)} className="btn-secondary text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {lead.meetings?.length === 0 ? (
                <p className="text-sm text-slate-500">No meetings scheduled</p>
              ) : (
                [...lead.meetings].reverse().map((meeting) => (
                  <div key={meeting._id} className="flex items-start justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-700">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{meeting.title}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(meeting.date).toLocaleString('en-IN')}
                        {meeting.location && ` · ${meeting.location}`}
                      </p>
                      {meeting.notes && <p className="mt-1 text-sm text-slate-600">{meeting.notes}</p>}
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      meeting.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : meeting.status === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {meeting.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetail;
