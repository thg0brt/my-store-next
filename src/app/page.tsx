'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-6">

      {/* Banner */}
      <div className="w-full max-w-full mb-10">
        <Link href="/" target="_blank" rel="noopener noreferrer">
          <Image
            src="/banner-home.png"
            alt="Banner da loja"
            width={2000}
            height={200}
            className="rounded-xl shadow-md cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:brightness-105"
            priority
          />
        </Link>
      </div>

      {/* Botões */}
      <div className="w-full max-w-md flex flex-col gap-4">

        <button
          onClick={() => router.push('/sales')}
          className="bg-button text-white p-4 rounded-xl shadow hover:bg-buttonhover transition"
        >
          VENDA
        </button>

        <button
          onClick={() => router.push('/entry')}
          className="bg-button text-white p-4 rounded-xl shadow hover:bg-buttonhover transition"
        >
          ENTRADA DE ESTOQUE
        </button>

        <button
          onClick={() => router.push('/consult')}
          className="bg-button text-white p-4 rounded-xl shadow hover:bg-buttonhover transition"
        >
          CONSULTAR PRODUTO
        </button>

        <button
          onClick={() => router.push('/sales/list')}
          className="bg-button text-white p-4 rounded-xl shadow hover:bg-buttonhover transition"
        >
          HISTÓRICO DE VENDAS
        </button>

      </div>
    </div>
  );
}