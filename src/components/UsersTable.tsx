'use client';

interface User {
  id: string;
  email?: string;
  phone?: string;
  role: string;
  active: boolean;
  createdAt: string;
}

interface Props {
  users: User[];
  onUpdate: (userId: string, updates: { role?: string; active?: boolean }) => void;
}

export default function UsersTable({ users, onUpdate }: Props) {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Email / Phone</th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Role</th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Status</th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Joined</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3 text-sm">{u.email || u.phone}</td>
              <td className="px-4 py-3">
                <select
                  value={u.role}
                  onChange={(e) => onUpdate(u.id, { role: e.target.value })}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="DEACON">DEACON</option>
                  <option value="VIEW_ONLY">VIEW_ONLY</option>
                </select>
              </td>
              <td className="px-4 py-3">
                <span className={`text-xs px-2 py-1 rounded ${u.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {u.active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onUpdate(u.id, { active: !u.active })}
                  className={`text-sm px-3 py-1 rounded ${u.active ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                >
                  {u.active ? 'Deactivate' : 'Reactivate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
