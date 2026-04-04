'use client';

export default function NavBar({ role }: { role: string }) {
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  return (
    <nav className="bg-blue-700 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-lg">DRM</span>
          <a href="/dashboard" className="hover:underline">Congregants</a>
          {role === 'ADMIN' && <a href="/dashboard/admin" className="hover:underline">Admin</a>}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm opacity-80">{role}</span>
          <button
            onClick={handleLogout}
            className="text-sm bg-white/20 px-3 py-1 rounded hover:bg-white/30"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
