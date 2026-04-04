'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const invite = searchParams.get('invite');

    if (!token && !invite) {
      setStatus('error');
      setMessage('No token provided');
      return;
    }

    const body = token ? { token } : { invite };

    fetch('/api/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatus('success');
          router.push('/dashboard');
        } else {
          setStatus('error');
          setMessage(data.error || 'Verification failed');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('An error occurred');
      });
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow text-center">
        {status === 'verifying' && (
          <>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Verifying your login link...</p>
          </>
        )}
        {status === 'success' && (
          <p className="text-green-600 font-semibold">Login successful! Redirecting...</p>
        )}
        {status === 'error' && (
          <>
            <h2 className="text-xl font-semibold text-red-600 mb-2">Login Failed</h2>
            <p className="text-gray-600 mb-4">{message}</p>
            <a href="/login" className="text-blue-600 underline">Try again</a>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>}>
      <VerifyContent />
    </Suspense>
  );
}
