'use client';

import { useState } from 'react';

interface Props {
  onSuccess?: () => void;
}

export default function InviteForm({ onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('VIEW_ONLY');
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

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
      onSuccess?.();
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to send invite');
    }
  };

  return (
    <div>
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
  );
}
