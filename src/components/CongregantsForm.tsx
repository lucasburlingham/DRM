'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CongregantsDecrypted, NextOfKin, WillLegal, Technology, HomeSafety, ChurchCare } from '@/types';

interface Props {
  initial?: Partial<CongregantsDecrypted>;
  id?: string;
}

export default function CongregantsForm({ initial, id }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    firstName: initial?.firstName || '',
    lastName: initial?.lastName || '',
    preferredName: initial?.preferredName || '',
    dateOfBirth: initial?.dateOfBirth ? initial.dateOfBirth.slice(0, 10) : '',
    address: initial?.address || '',
    phone: initial?.phone || '',
    altPhone: initial?.altPhone || '',
    email: initial?.email || '',
    preferredContact: initial?.preferredContact || '',
    memberStatus: initial?.memberStatus || '',
  });

  const [nextOfKin, setNextOfKin] = useState<NextOfKin>(
    initial?.nextOfKin || { name: '', relationship: '', phone: '', email: '', address: '', notes: '' }
  );

  const [willLegal, setWillLegal] = useState<WillLegal>(
    initial?.willLegal || {
      willExists: 'unknown', documentLocation: '', executorName: '', executorPhone: '',
      poaName: '', poaPhone: '', attorneyName: '', attorneyPhone: '', funeralPreferences: '',
      dnrStatus: 'unknown', notes: '',
    }
  );

  const [technology, setTechnology] = useState<Technology>(
    initial?.technology || { wifiSsid: '', wifiPassword: '', routerLocation: '', deviceNotes: '', techContactName: '', techContactPhone: '' }
  );

  const [homeSafety, setHomeSafety] = useState<HomeSafety>(
    initial?.homeSafety || { keyLocation: '', pets: '', hasAlarmCode: false, mobilityNotes: '', accessibilityNotes: '' }
  );

  const [churchCare, setChurchCare] = useState<ChurchCare>(
    initial?.churchCare || { visitationPreferences: '', prayerRequests: '' }
  );

  const [notes, setNotes] = useState<string>(
    typeof initial?.notes === 'string' ? initial.notes : ''
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...profile,
      nextOfKin,
      willLegal,
      technology,
      homeSafety,
      churchCare,
      notes,
    };

    const url = id ? `/api/congregants/${id}` : '/api/congregants';
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (res.ok) {
      const data = await res.json();
      router.push(`/dashboard/congregants/${id || data.id}`);
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to save');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded">{error}</div>}

      <FormSection title="Profile">
        <FormRow>
          <FormField label="First Name *">
            <input required value={profile.firstName} onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Last Name *">
            <input required value={profile.lastName} onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormRow>
          <FormField label="Preferred Name">
            <input value={profile.preferredName} onChange={(e) => setProfile((p) => ({ ...p, preferredName: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Date of Birth">
            <input type="date" value={profile.dateOfBirth} onChange={(e) => setProfile((p) => ({ ...p, dateOfBirth: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormField label="Address" full>
          <input value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} className={inputCls} />
        </FormField>
        <FormRow>
          <FormField label="Phone">
            <input type="tel" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Alt Phone">
            <input type="tel" value={profile.altPhone} onChange={(e) => setProfile((p) => ({ ...p, altPhone: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormRow>
          <FormField label="Email">
            <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Preferred Contact">
            <select value={profile.preferredContact} onChange={(e) => setProfile((p) => ({ ...p, preferredContact: e.target.value }))} className={inputCls}>
              <option value="">Select...</option>
              <option value="phone">Phone</option>
              <option value="email">Email</option>
              <option value="in-person">In Person</option>
              <option value="mail">Mail</option>
            </select>
          </FormField>
        </FormRow>
        <FormField label="Member Status">
          <select value={profile.memberStatus} onChange={(e) => setProfile((p) => ({ ...p, memberStatus: e.target.value }))} className={inputCls}>
            <option value="">Select...</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="homebound">Homebound</option>
            <option value="nursing-home">Nursing Home</option>
          </select>
        </FormField>
      </FormSection>

      <FormSection title="Next of Kin" sensitive>
        <FormRow>
          <FormField label="Name">
            <input value={nextOfKin.name} onChange={(e) => setNextOfKin((n) => ({ ...n, name: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Relationship">
            <input value={nextOfKin.relationship} onChange={(e) => setNextOfKin((n) => ({ ...n, relationship: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormRow>
          <FormField label="Phone">
            <input type="tel" value={nextOfKin.phone} onChange={(e) => setNextOfKin((n) => ({ ...n, phone: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Email">
            <input type="email" value={nextOfKin.email} onChange={(e) => setNextOfKin((n) => ({ ...n, email: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormField label="Address" full>
          <input value={nextOfKin.address} onChange={(e) => setNextOfKin((n) => ({ ...n, address: e.target.value }))} className={inputCls} />
        </FormField>
        <FormField label="Notes" full>
          <textarea value={nextOfKin.notes} onChange={(e) => setNextOfKin((n) => ({ ...n, notes: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
      </FormSection>

      <FormSection title="Will / Legal" sensitive>
        <FormRow>
          <FormField label="Will Exists">
            <select value={willLegal.willExists} onChange={(e) => setWillLegal((w) => ({ ...w, willExists: e.target.value as 'yes' | 'no' | 'unknown' }))} className={inputCls}>
              <option value="unknown">Unknown</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </FormField>
          <FormField label="DNR Status">
            <select value={willLegal.dnrStatus} onChange={(e) => setWillLegal((w) => ({ ...w, dnrStatus: e.target.value as 'yes' | 'no' | 'unknown' }))} className={inputCls}>
              <option value="unknown">Unknown</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </FormField>
        </FormRow>
        <FormField label="Document Location" full>
          <input value={willLegal.documentLocation} onChange={(e) => setWillLegal((w) => ({ ...w, documentLocation: e.target.value }))} className={inputCls} />
        </FormField>
        <FormRow>
          <FormField label="Executor Name">
            <input value={willLegal.executorName} onChange={(e) => setWillLegal((w) => ({ ...w, executorName: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Executor Phone">
            <input type="tel" value={willLegal.executorPhone} onChange={(e) => setWillLegal((w) => ({ ...w, executorPhone: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormRow>
          <FormField label="POA Name">
            <input value={willLegal.poaName} onChange={(e) => setWillLegal((w) => ({ ...w, poaName: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="POA Phone">
            <input type="tel" value={willLegal.poaPhone} onChange={(e) => setWillLegal((w) => ({ ...w, poaPhone: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormRow>
          <FormField label="Attorney Name">
            <input value={willLegal.attorneyName} onChange={(e) => setWillLegal((w) => ({ ...w, attorneyName: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Attorney Phone">
            <input type="tel" value={willLegal.attorneyPhone} onChange={(e) => setWillLegal((w) => ({ ...w, attorneyPhone: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormField label="Funeral Preferences" full>
          <textarea value={willLegal.funeralPreferences} onChange={(e) => setWillLegal((w) => ({ ...w, funeralPreferences: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
        <FormField label="Notes" full>
          <textarea value={willLegal.notes} onChange={(e) => setWillLegal((w) => ({ ...w, notes: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
      </FormSection>

      <FormSection title="Technology" sensitive>
        <FormRow>
          <FormField label="Wi-Fi SSID">
            <input value={technology.wifiSsid} onChange={(e) => setTechnology((t) => ({ ...t, wifiSsid: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Wi-Fi Password">
            <input type="password" value={technology.wifiPassword} onChange={(e) => setTechnology((t) => ({ ...t, wifiPassword: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormField label="Router Location" full>
          <input value={technology.routerLocation} onChange={(e) => setTechnology((t) => ({ ...t, routerLocation: e.target.value }))} className={inputCls} />
        </FormField>
        <FormField label="Device Notes" full>
          <textarea value={technology.deviceNotes} onChange={(e) => setTechnology((t) => ({ ...t, deviceNotes: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
        <FormRow>
          <FormField label="Tech Contact Name">
            <input value={technology.techContactName} onChange={(e) => setTechnology((t) => ({ ...t, techContactName: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Tech Contact Phone">
            <input type="tel" value={technology.techContactPhone} onChange={(e) => setTechnology((t) => ({ ...t, techContactPhone: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
      </FormSection>

      <FormSection title="Home & Safety" sensitive>
        <FormRow>
          <FormField label="Key Location">
            <input value={homeSafety.keyLocation} onChange={(e) => setHomeSafety((h) => ({ ...h, keyLocation: e.target.value }))} className={inputCls} />
          </FormField>
          <FormField label="Pets">
            <input value={homeSafety.pets} onChange={(e) => setHomeSafety((h) => ({ ...h, pets: e.target.value }))} className={inputCls} />
          </FormField>
        </FormRow>
        <FormField label="Has Alarm Code">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={homeSafety.hasAlarmCode} onChange={(e) => setHomeSafety((h) => ({ ...h, hasAlarmCode: e.target.checked }))} className="w-4 h-4" />
            <span className="text-sm text-gray-700">Alarm code present</span>
          </label>
        </FormField>
        <FormField label="Mobility Notes" full>
          <textarea value={homeSafety.mobilityNotes} onChange={(e) => setHomeSafety((h) => ({ ...h, mobilityNotes: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
        <FormField label="Accessibility Notes" full>
          <textarea value={homeSafety.accessibilityNotes} onChange={(e) => setHomeSafety((h) => ({ ...h, accessibilityNotes: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
      </FormSection>

      <FormSection title="Church Care">
        <FormField label="Visitation Preferences" full>
          <textarea value={churchCare.visitationPreferences} onChange={(e) => setChurchCare((c) => ({ ...c, visitationPreferences: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
        <FormField label="Prayer Requests" full>
          <textarea value={churchCare.prayerRequests} onChange={(e) => setChurchCare((c) => ({ ...c, prayerRequests: e.target.value }))} rows={2} className={inputCls} />
        </FormField>
      </FormSection>

      <FormSection title="Notes" sensitive>
        <FormField label="Freeform Notes" full>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className={inputCls} placeholder="Any additional notes..." />
        </FormField>
      </FormSection>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
          {saving ? 'Saving...' : id ? 'Save Changes' : 'Create Record'}
        </button>
      </div>
    </form>
  );
}

const inputCls = 'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm';

function FormSection({ title, children, sensitive }: { title: string; children: React.ReactNode; sensitive?: boolean }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        {sensitive && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">Encrypted</span>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-4">{children}</div>;
}

function FormField({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
