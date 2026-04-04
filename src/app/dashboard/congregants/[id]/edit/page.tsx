'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import CongregantsForm from '@/components/CongregantsForm';
import type { CongregantsDecrypted } from '@/types';

export default function EditCongregantsPage() {
  const params = useParams();
  const [data, setData] = useState<CongregantsDecrypted | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/congregants/${params.id}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (!data) return <div className="text-center py-8 text-red-600">Failed to load</div>;

  return (
    <div>
      <div className="mb-6">
        <a href={`/dashboard/congregants/${params.id}`} className="text-blue-600 hover:underline text-sm">← Back</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">Edit: {data.firstName} {data.lastName}</h1>
      </div>
      <CongregantsForm initial={data} id={params.id as string} />
    </div>
  );
}
