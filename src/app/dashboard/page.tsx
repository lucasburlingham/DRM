'use client';

import { useState, useEffect, useCallback } from 'react';

interface Congregant {
  id: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  phone?: string;
  email?: string;
  memberStatus?: string;
}

export default function DashboardPage() {
  const [congregants, setCongregants] = useState<Congregant[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCongregants = useCallback(async (q: string) => {
    setLoading(true);
    const res = await fetch(`/api/congregants?q=${encodeURIComponent(q)}`);
    if (res.ok) {
      setCongregants(await res.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchCongregants(search), 300);
    return () => clearTimeout(timer);
  }, [search, fetchCongregants]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Congregants</h1>
        <a
          href="/dashboard/congregants/new"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Add Congregant
        </a>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name..."
        className="w-full border border-gray-300 rounded px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading...</div>
      ) : congregants.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          {search ? 'No congregants found' : 'No congregants yet'}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Name</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Phone</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Email</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {congregants.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="font-medium">{c.lastName}, {c.firstName}</span>
                    {c.preferredName && <span className="text-gray-500 text-sm ml-1">({c.preferredName})</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{c.email || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{c.memberStatus || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <a href={`/dashboard/congregants/${c.id}`} className="text-blue-600 hover:underline text-sm">
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
