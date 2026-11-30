'use client';

import { apiFetch } from '@/utils/api';

import React, { useState, useEffect } from 'react';
import { Briefcase, Plus, Search, Calendar, Building, DollarSign, MapPin, Trash2, Edit2, ExternalLink } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const STATUS_COLUMNS = [
  'Saved',
  'Preparing',
  'Applied',
  'Assessment',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Technical Interview',
  'HR Interview',
  'Offer',
  'Offer Received',
  'Rejected',
  'Withdrawn',
  'Accepted'
];

export default function JobTrackerPage() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [interviewDate, setInterviewDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [companyName, setCompanyName] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('Remote');
  const [status, setStatus] = useState('Applied');
  const [notes, setNotes] = useState('');

  const fetchApplications = async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/job-applications?${new URLSearchParams({ search, status: statusFilter })}`, { signal }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load applications.');
      setApplications(data.applications);
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    const controller = new AbortController();
    fetchApplications(controller.signal);
    return () => controller.abort();
  }, [user?.clerkId, authLoading, search, statusFilter]);

  const openApplicationForm = (application = null) => {
    setEditing(application?._id || null);
    setCompanyName(application?.companyName || '');
    setJobRole(application?.jobRole || '');
    setSalary(application?.salary || '');
    setLocation(application?.location || '');
    setStatus(application?.status || 'Applied');
    setNotes(application?.notes || '');
    setInterviewDate(application?.interviewDate?.slice(0, 10) || '');
    setError(null);
    setShowModal(true);
  };

  const handleSave = async event => {
    event.preventDefault();
    if (!companyName.trim() || !jobRole.trim() || saving) return;

    setError(null);
    setSaving(true);
    try {
      const res = await apiFetch(editing ? `/api/job-applications/${editing}` : '/api/job-applications', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify({
          companyName: companyName.trim(), jobRole: jobRole.trim(), salary, location, status, notes,
          interviewDate: interviewDate || null
        })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to save this application.');
      setShowModal(false);
      await fetchApplications();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    setError(null);
    try {
      const res = await apiFetch(`/api/job-applications/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to save this application.");
      if (data.success) {
        setApplications(current => statusFilter === "All" || statusFilter === data.application.status
          ? current.map(a => a._id === id ? data.application : a) : current.filter(a => a._id !== id));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteApp = async (id) => {
    try {
      const res = await apiFetch(`/api/job-applications/${id}`, {
        method: 'DELETE',
      }, getToken);
      if (!res.ok) throw new Error((await res.json()).message || "Unable to delete this application.");
      setApplications(current => current.filter(a => a._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {error && <p role="alert" className="text-sm text-red-600">{error} <button type="button" className="underline" onClick={() => fetchApplications()}>Reload applications</button></p>}
      {loading && <p role="status" className="text-sm">Loading applications…</p>}
      {!loading && !error && !applications.length && (
        <p className="text-sm">{search ? 'No applications match your search.' : 'You have no saved applications yet.'} <a href="/jobs" className="text-brand-primary underline">Find jobs</a></p>
      )}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-brand-primary" />
            Job Application Tracker
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Organize recruitment pipelines, track interview stages, and manage compensation offers.
          </p>
        </div>

        <button
          onClick={() => openApplicationForm()}
          className="px-4 py-2.5 bg-brand-primary text-white rounded-lg font-semibold hover:bg-brand-primary/90 transition flex items-center gap-2 self-start md:self-auto shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Add Job Application
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company or role..."
          className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        Status filter
        <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className="rounded border p-2 dark:bg-gray-800">
          <option value="All">All statuses</option>
          {STATUS_COLUMNS.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      {/* Applications Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {applications.map((app) => (
          <div
            key={app._id}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">{app.jobRole}</h3>
                  <p className="text-sm font-medium text-brand-primary flex items-center gap-1.5 mt-0.5">
                    <Building className="w-4 h-4" />
                    {app.companyName}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button type="button" aria-label={`Edit ${app.jobRole}`} onClick={() => openApplicationForm(app)}
                    className="p-1 text-gray-400 hover:text-brand-primary"><Edit2 className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Delete ${app.jobRole}`} onClick={() => deleteApp(app._id)}
                    className="p-1 text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-gray-600 dark:text-gray-300">
                {app.salary && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                    <span>{app.salary}</span>
                  </div>
                )}
                {app.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>{app.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span>{app.status === 'Saved' || app.status === 'Preparing' ? 'Tracked since' : 'Application date'} {new Date(app.status === 'Saved' || app.status === 'Preparing' ? app.createdAt : app.applicationDate).toLocaleDateString()}</span>
                </div>
                {app.interviewDate && <p>Interview · {new Date(app.interviewDate).toISOString().slice(0, 10)}</p>}
                {app.notes && <p className="whitespace-pre-wrap break-words">{app.notes}</p>}
              </div>
            </div>

            {/* Status Select dropdown */}
            <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={app.status}
                onChange={(e) => updateStatus(app._id, e.target.value)}
                className="w-full text-xs font-semibold px-2 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                {STATUS_COLUMNS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="application-form-title" className="max-h-[90dvh] w-full max-w-lg space-y-4 overflow-auto rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h2 id="application-form-title" className="text-xl font-bold text-gray-900 dark:text-white">{editing ? "Edit Job Application" : "Track New Job Application"}</h2>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Job Role</label>
                <input
                  type="text"
                  required
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Salary / CTC</label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. $120,000"
                    className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Remote / New York"
                    className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  {STATUS_COLUMNS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <label className="block space-y-1 text-xs">
                Interview date
                <input type="date" value={interviewDate} onChange={event => setInterviewDate(event.target.value)}
                  className="block w-full rounded-lg border p-2 dark:bg-gray-700" />
              </label>
              <label className="block space-y-1 text-xs">
                Notes
                <textarea value={notes} onChange={event => setNotes(event.target.value)} rows={3}
                  className="block w-full rounded-lg border p-2 dark:bg-gray-700" />
              </label>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg text-sm font-medium dark:border-gray-600 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit" disabled={saving}
                  className="px-4 py-2 bg-brand-primary text-white rounded-lg text-sm font-semibold hover:bg-brand-primary/90"
                >
                  {saving ? "Saving…" : "Save Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
