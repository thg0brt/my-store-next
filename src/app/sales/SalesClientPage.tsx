'use client';

import { useState } from 'react';
import BackButton from '@/components/BackButton';
import Image from 'next/image';
import Link from 'next/link';

export const metadata = {
  title: 'Vendas | Minha Loja',
};

type Item = {
  id: number;
  name: string;
  salePrice: number;
  quantity: number;
};

export default function SalesPage() {
  const [barcode, setBarcode] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  const [saleData, setSaleData] = useState({
    customerName: '',
    paymentMethod: '',
    obs: ''
  });

  async function handleAddProduct() {
    if (!barcode) return;

    const res = await fetch(`http://localhost:3001/product/barcode/${barcode}`);
    const product = await res.json();

    if (!product) {
      alert('Produto não encontrado');
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);

      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          salePrice: product.salePrice,
          quantity: 1,
        },
      ];
    });

    setBarcode('');
  }

  async function handleConfirmSale() {
    const payload = {
      customerName: saleData.customerName,
      paymentMethod: saleData.paymentMethod,
      obs: saleData.obs,
      products: items.map((p) => ({
        productId: p.id,
        quantity: p.quantity,
      })),
    };

    if (!saleData.paymentMethod) {
      alert('Selecione forma de pagamento');
      return;
    }

    if (items.length === 0) {
      alert('Nenhum item no carrinho');
      return;
    }

    const res = await fetch('http://localhost:3001/sale/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      alert('Erro ao salvar venda');
      return;
    }

    setItems([]); // 🔥 limpa carrinho
    setSaleModalOpen(false);
    setSaleData({ customerName: '', paymentMethod: '', obs: '' });

    alert('Venda realizada!');
  }

  const total = items.reduce(
    (sum, item) => sum + item.salePrice * item.quantity,
    0
  );

  return (
    <div className="min-h-screen p-6 flex flex-col items-center">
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

      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg p-6">

        <BackButton />

        <h1 className="text-2xl font-bold mb-6 text-gray-900">🛒 Venda</h1>

        <div className="flex gap-2 mb-6">
          <input
            autoFocus
            className="border border-gray-400 p-3 w-full rounded text-lg"
            placeholder="Bipar código de barras"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddProduct()}
          />
          <button onClick={handleAddProduct} className="bg-purple-600 text-white px-4 rounded hover:bg-purple-700">Adicionar</button>
        </div>

        <div className="border rounded-lg mb-6 bg-gray-50">
          {items.length === 0 && (
            <p className="p-4 text-gray-500">Nenhum item</p>
          )}

          {items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between p-3"
            >
              <div>
                <p className="font-semibold text-fuchsia-600 text-2xl">{item.name}</p>
                <p className="text-sm text-gray-600">
                  {item.quantity} x R$ {item.salePrice}
                </p>
              </div>

              <p className="font-bold text-green-600">
                R$ {(item.salePrice * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex justify-between text-xl font-bold mb-6">
          <span>Total:</span>
          <span className="text-green-600">
            R$ {total.toFixed(2)}
          </span>
        </div>

        <button onClick={() => setSaleModalOpen(true)} className="bg-green-600 text-white px-3 py-1 rounded">Vender</button>
      </div>
      {saleModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">

            <h2 className="text-lg font-bold mb-4">Finalizar Venda</h2>

            {/* Cliente */}
            <label className="text-sm">Cliente</label>
            <input
              className="border p-2 w-full mb-3 rounded"
              value={saleData.customerName}
              onChange={(e) =>
                setSaleData({ ...saleData, customerName: e.target.value })
              }
              placeholder="Nome da cliente"
            />

            {/* Pagamento */}
            <label className="text-sm">Forma de Pagamento</label>
            <select
              className="border p-2 w-full mb-4 rounded"
              value={saleData.paymentMethod}
              onChange={(e) =>
                setSaleData({ ...saleData, paymentMethod: e.target.value })
              }
            >
              <option value="">Selecione</option>
              <option value="dinheiro">Dinheiro</option>
              <option value="pix">PIX</option>
              <option value="cartao">Cartão</option>
              <option value="prazo">A prazo</option>
            </select>

            <label className="text-sm">Observação</label>

            <textarea
              className="border p-2 w-full mb-4 rounded min-h-[100px] resize-y"
              value={saleData.obs}
              onChange={(e) =>
                setSaleData({
                  ...saleData,
                  obs: e.target.value,
                })
              }
              placeholder="Observações da venda..."
            />

            {/* Ações */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSaleModalOpen(false)}
                className="bg-gray-400 text-white px-3 py-1 rounded"
              >
                Cancelar
              </button>

              <button
                onClick={handleConfirmSale}
                className="bg-green-600 text-white px-3 py-1 rounded"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    
  );
}