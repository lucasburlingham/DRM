'use client';

import { useState, useEffect } from 'react';

interface Invite {
  id: string;
  email?: string;
  phone?: string;
  role: string;
  used: boolean;
  expiresAt: string;
  createdAt: string;
  invitedBy: { email?: string; phone?: string };
}

export default function AdminInvitesPage() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('VIEW_ONLY');
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [invites, setInvites] = useState<Invite[]>([]);

  const fetchInvites = async () => {
    const res = await fetch('/api/admin/invites');
    if (res.ok) setInvites(await res.json());
  };

  useEffect(() => { fetchInvites(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    setSent(false);

    const payload = { role, ...(mode === 'email' ? { email } : { phone }) };

    const res = await fetch('/api/admin/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setSending(false);

    if (res.ok) {
      setSent(true);
      setEmail('');
      setPhone('');
      fetchInvites();
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to send invite');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <a href="/dashboard/admin/users" className="text-blue-600 hover:underline text-sm">← Users</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">Invite User</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6 max-w-md">
        <div className="flex gap-2 mb-4">
          <button type="button" onClick={() => setMode('email')} className={`flex-1 py-2 rounded text-sm ${mode === 'email' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>Email</button>
          <button type="button" onClick={() => setMode('phone')} className={`flex-1 py-2 rounded text-sm ${mode === 'phone' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>SMS</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'email' ? (
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" required className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          ) : (
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1234567890" required className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          )}

          <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
            <option value="VIEW_ONLY">VIEW_ONLY</option>
            <option value="DEACON">DEACON</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {sent && <p className="text-green-600 text-sm">Invite sent!</p>}

          <button type="submit" disabled={sending} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 text-sm">
            {sending ? 'Sending...' : 'Send Invite'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Sent To</th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Role</th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Status</th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Expires</th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Sent By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invites.map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3 text-sm">{inv.email || inv.phone}</td>
                <td className="px-4 py-3 text-sm">{inv.role}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded ${inv.used ? 'bg-gray-100 text-gray-600' : new Date(inv.expiresAt) < new Date() ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                    {inv.used ? 'Used' : new Date(inv.expiresAt) < new Date() ? 'Expired' : 'Pending'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(inv.expiresAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{inv.invitedBy?.email || inv.invitedBy?.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
