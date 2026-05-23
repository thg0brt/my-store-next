'use client';

import { useRouter } from 'next/navigation';

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push('/')}
      className="flex items-center gap-2 bg-white border border-gray-300 px-3 py-2 mb-[2%] rounded-lg shadow-sm hover:bg-gray-100 hover:border-purple-400 transition "
    >
      <span className="text-lg">←</span>
      <span className="font-medium text-gray-800">Voltar ao menu</span>
    </button>
  );
}