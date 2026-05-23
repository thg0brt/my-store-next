'use client';

import { useEffect, useState } from 'react';
import BackButton from '@/components/BackButton';
import Image from 'next/image';
import Link from 'next/link';

export default function SalesListPage() {
  const [sales, setSales] = useState<any[]>([]);

  async function loadSales() {
    const res = await fetch('http://localhost:3001/sale');
    const data = await res.json();
    setSales(data);
  }

  useEffect(() => {
    loadSales();
  }, []);

  return (
    <div className="min-h-screen p-6 flex flex-col items-center">

        {/* Banner */}
        <div className="w-full flex justify-center mb-10">
            <Link href="/" target="_blank" rel="noopener noreferrer">
                <Image
                src="/banner.png"
                alt="Banner da loja"
                width={800}
                height={100}
                className="rounded-xl shadow-md w-[700px] h-[250px] cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:brightness-105"
                priority
                />
            </Link>
        </div>

        {/* Conteúdo */}
        <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg p-6">

            <BackButton />

            <h1 className="text-2xl font-bold mb-4">Histórico de Vendas</h1>

            {sales.length === 0 && <p>Nenhuma venda encontrada</p>}

            {sales.map((sale) => (
                <div key={sale.id} className="border rounded p-4 mb-4 bg-white">

                {/* Cabeçalho */}
                <div className="flex justify-between mb-2">
                    <div>
                    <p><b>Número da venda:</b> {sale.id}</p>
                    <p><b>Cliente:</b> {sale.customerName || 'Não informado'}</p>
                    <p><b>Pagamento:</b> {sale.paymentMethod || 'Não informado'}</p>
                    <p><b>Observações:</b> {sale.obs || ''}</p>
                    </div>

                    <div className="text-right">
                    <p><b>Total:</b> R$ {sale.totalAmount}</p>
                    <p className="text-sm text-gray-500">
                        {new Date(sale.createdAt).toLocaleString()}
                    </p>
                    </div>
                </div>

                {/* Itens */}
                <div className="mt-2">
                    {sale.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm border-t py-1">
                        <span>{item.quantity}x {item.name}</span>
                        <span>R$ {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    ))}
                </div>

                </div>
            ))}
        </div>
    </div>
  );
}