'use client';

interface Congregant {
  id: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  phone?: string;
  email?: string;
  memberStatus?: string;
}

interface Props {
  congregants: Congregant[];
}

export default function CongregantsTable({ congregants }: Props) {
  if (congregants.length === 0) {
    return <div className="text-center py-8 text-gray-500">No congregants found</div>;
  }

  return (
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
                <a href={`/dashboard/congregants/${c.id}`} className="text-blue-600 hover:underline text-sm">View</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
