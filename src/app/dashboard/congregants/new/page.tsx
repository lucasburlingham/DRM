import CongregantsForm from '@/components/CongregantsForm';

export default function NewCongregantsPage() {
  return (
    <div>
      <div className="mb-6">
        <a href="/dashboard" className="text-blue-600 hover:underline text-sm">← Back to list</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">Add Congregant</h1>
      </div>
      <CongregantsForm />
    </div>
  );
}
