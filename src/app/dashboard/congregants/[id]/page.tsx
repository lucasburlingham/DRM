'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { CongregantsDecrypted } from '@/types';

export default function CongregantsDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<CongregantsDecrypted | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    fetch(`/api/congregants/${params.id}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => { setError('Failed to load'); setLoading(false); });
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setRole(d.role || ''))
      .catch(() => {});
  }, [params.id]);

  const handleDelete = async () => {
    if (!confirm('Delete this congregant record permanently?')) return;
    const res = await fetch(`/api/congregants/${params.id}`, { method: 'DELETE' });
    if (res.ok) router.push('/dashboard');
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (error || !data) return <div className="text-center py-8 text-red-600">{error || 'Not found'}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <a href="/dashboard" className="text-blue-600 hover:underline text-sm">← Back to list</a>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            {data.firstName} {data.lastName}
            {data.preferredName && <span className="text-gray-500 text-lg ml-2">({data.preferredName})</span>}
          </h1>
        </div>
        <div className="flex gap-2">
          <a
            href={`/dashboard/congregants/${data.id}/edit`}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
          >
            Edit
          </a>
          {role === 'ADMIN' && (
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4">
        <Section title="Profile">
          <Field label="Date of Birth" value={data.dateOfBirth ? new Date(data.dateOfBirth).toLocaleDateString() : undefined} />
          <Field label="Address" value={data.address} />
          <Field label="Phone" value={data.phone} />
          <Field label="Alt Phone" value={data.altPhone} />
          <Field label="Email" value={data.email} />
          <Field label="Preferred Contact" value={data.preferredContact} />
          <Field label="Member Status" value={data.memberStatus} />
        </Section>

        {data.nextOfKin && (
          <Section title="Next of Kin" sensitive>
            <Field label="Name" value={data.nextOfKin.name} />
            <Field label="Relationship" value={data.nextOfKin.relationship} />
            <Field label="Phone" value={data.nextOfKin.phone} />
            <Field label="Email" value={data.nextOfKin.email} />
            <Field label="Address" value={data.nextOfKin.address} />
            <Field label="Notes" value={data.nextOfKin.notes} />
          </Section>
        )}

        {data.willLegal && (
          <Section title="Will / Legal" sensitive>
            <Field label="Will Exists" value={data.willLegal.willExists} />
            <Field label="Document Location" value={data.willLegal.documentLocation} />
            <Field label="Executor" value={data.willLegal.executorName} />
            <Field label="Executor Phone" value={data.willLegal.executorPhone} />
            <Field label="POA Name" value={data.willLegal.poaName} />
            <Field label="POA Phone" value={data.willLegal.poaPhone} />
            <Field label="Attorney" value={data.willLegal.attorneyName} />
            <Field label="Attorney Phone" value={data.willLegal.attorneyPhone} />
            <Field label="Funeral Preferences" value={data.willLegal.funeralPreferences} />
            <Field label="DNR Status" value={data.willLegal.dnrStatus} />
            <Field label="Notes" value={data.willLegal.notes} />
          </Section>
        )}

        {data.technology && (
          <Section title="Technology" sensitive>
            <Field label="Wi-Fi SSID" value={data.technology.wifiSsid} />
            <Field label="Wi-Fi Password" value={data.technology.wifiPassword} masked />
            <Field label="Router Location" value={data.technology.routerLocation} />
            <Field label="Device Notes" value={data.technology.deviceNotes} />
            <Field label="Tech Contact" value={data.technology.techContactName} />
            <Field label="Tech Contact Phone" value={data.technology.techContactPhone} />
          </Section>
        )}

        {data.homeSafety && (
          <Section title="Home & Safety" sensitive>
            <Field label="Key Location" value={data.homeSafety.keyLocation} />
            <Field label="Pets" value={data.homeSafety.pets} />
            <Field label="Has Alarm Code" value={data.homeSafety.hasAlarmCode ? 'Yes' : 'No'} />
            <Field label="Mobility Notes" value={data.homeSafety.mobilityNotes} />
            <Field label="Accessibility Notes" value={data.homeSafety.accessibilityNotes} />
          </Section>
        )}

        {data.churchCare && (
          <Section title="Church Care">
            <Field label="Visitation Preferences" value={data.churchCare.visitationPreferences} />
            <Field label="Prayer Requests" value={data.churchCare.prayerRequests} />
          </Section>
        )}

        {data.notes && (
          <Section title="Notes" sensitive>
            <p className="text-gray-700 text-sm whitespace-pre-wrap col-span-2">{data.notes}</p>
          </Section>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-6">
        Created {new Date(data.createdAt).toLocaleString()} · Updated {new Date(data.updatedAt).toLocaleString()}
      </p>
    </div>
  );
}

function Section({ title, children, sensitive }: { title: string; children: React.ReactNode; sensitive?: boolean }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        {sensitive && (
          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">Encrypted</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function Field({ label, value, masked }: { label: string; value?: string | null; masked?: boolean }) {
  const [show, setShow] = useState(false);
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs text-gray-500 font-medium">{label}</dt>
      <dd className="text-sm text-gray-800 mt-0.5">
        {masked ? (
          <span>
            {show ? value : '••••••••'}
            <button
              onClick={() => setShow(!show)}
              className="ml-2 text-xs text-blue-600 hover:underline"
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </span>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
