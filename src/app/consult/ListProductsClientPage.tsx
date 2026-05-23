'use client';

import { useEffect, useState } from 'react';
import BackButton from '@/components/BackButton';
import Image from 'next/image';
import Link from 'next/link';

export default function ConsultPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editPreview, setEditPreview] = useState('');
    const [editForm, setEditForm] = useState({
        name: '',
        description: '',
        barcode: '',
        brand: '',
        gender: '',
        costPrice: '0',
        salePrice: '0',
        qty: '0',
        imageUrl: ''
    });
    const [editImage, setEditImage] = useState<File | null>(null);
    const formatCurrency =
     (value: number) =>
        value.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
    });

    const totalCost = products.reduce((sum, p) => {
        const qty = p.stock?.quantity || 0;
        return sum + p.costPrice * qty;
    }, 0);

    const totalSale = products.reduce((sum, p) => {
        const qty = p.stock?.quantity || 0;
        return sum + p.salePrice * qty;
    }, 0);
    
    async function loadProducts() {
        const res = await fetch(
        `http://localhost:3001/product?search=${search}`
        );
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
    }

    async function handleSave() {
        const formData = new FormData();

        for (const [key, value] of Object.entries(editForm)) {
            formData.append(key, value);
        }

        if (editImage) {
            formData.append('file', editImage);
        }

        await fetch(`http://localhost:3001/product/${editingId}`, {
            method: 'PUT',
            body: formData,
        });

        setEditingId(null);
        setEditPreview('');
        setEditImage(null);
        loadProducts();
    }

    useEffect(() => {
        loadProducts();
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

            <h1 className="text-2xl font-bold mb-6 text-gray-900">
            🔍 Consulta de Produtos
            </h1>

            {/* Busca */}
            <div className="flex gap-2 mb-6">
                <input
                    className="border border-gray-400 p-2 w-full rounded bg-white text-black"
                    placeholder="Buscar por nome, marca, código..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadProducts()}
                />

                <button
                    onClick={loadProducts}
                    className="bg-purple-600 text-white px-4 rounded hover:bg-purple-700 transition"
                >
                    Buscar
                </button>
            </div>

            {/* Tabela */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="max-h-[500px] overflow-y-auto">
                    <table className="w-full table-fixed text-sm">
                        <thead className="bg-purple-600 text-white sticky top-0 z-10">
                            <tr>
                            <th className="p-3 text-left">Img</th>
                            <th className="p-3 text-left">Código</th>
                            <th className="p-3 text-left">Nome</th>
                            <th className="p-3 text-left">Descrição</th>
                            <th className="p-3 text-left">Marca</th>
                            <th className="p-3 text-left">Sexo</th>
                            <th className="p-3 text-left">Qtd</th>
                            <th className="p-3 text-left">Custo</th>
                            <th className="p-3 text-left">Venda</th>
                            <th className="p-3 text-left">Total Custo</th>
                            <th className="p-3 text-left">Total Venda</th>
                            <th className="p-3 text-left">Ação</th>
                            </tr>
                        </thead>

                        <tbody className="text-gray-700">
                            {products.map((p) => {
                            const qty = p.stock?.quantity || 0;

                            return (
                                <tr
                                    key={p.id}
                                    className="border-b hover:bg-purple-50 transition"
                                    >
                                    <td className="p-2">
                                       {editingId === p.id ? (
                                            <div className="flex flex-col gap-2">
                                                <label className="cursor-pointer bg-gray-100 border border-gray-300 px-4 py-2 rounded inline-block hover:bg-gray-200 transition">
                                                    📁 Selecione a imagem do produto

                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];

                                                            if (!file) return;

                                                            setEditImage(file);

                                                            setEditPreview(URL.createObjectURL(file));
                                                        }}
                                                    />
                                                </label>

                                                {editPreview && (
                                                    <img
                                                        src={editPreview}
                                                        className="w-20 h-20 rounded object-cover border"
                                                    />
                                                )}
                                            </div>
                                        ) : (
                                            p.imageUrl && (
                                                <img
                                                    src={`http://localhost:3001${p.imageUrl}`}
                                                    className="w-12 h-12 rounded object-cover"
                                                />
                                            )
                                        )}
                                    </td>
                                    <td className="p-2">{p.barcode}</td>
                                    <td className="p-2">
                                        {editingId === p.id ? (
                                            <textarea
                                                value={editForm.name}
                                                onChange={(e) =>
                                                    setEditForm({ ...editForm, name: e.target.value })
                                                }
                                                className="border border-gray-300 p-2 rounded-lg w-full min-h-[90px] focus:ring-2 focus:ring-purple-500 outline-none"
                                            />
                                        ) : (
                                            p.name
                                        )}
                                    </td>
                                    <td className="p-2">
                                        {editingId === p.id ? (
                                            <textarea
                                                value={editForm.description}
                                                onChange={(e) =>
                                                    setEditForm({ ...editForm, description: e.target.value })
                                                }
                                                className="border border-gray-300 p-2 rounded-lg w-full min-h-[90px] focus:ring-2 focus:ring-purple-500 outline-none"
                                            />
                                        ) : (
                                            p.description
                                        )}
                                    </td>
                                    
                                    <td className="p-2">
                                        {editingId === p.id ? (
                                            <select
                                                className="border p-2 w-full mb-2 rounded bg-white"
                                                value={editForm.brand}
                                                onChange={(e) =>
                                                    setEditForm({ ...editForm, brand: e.target.value })
                                                }
                                            >
                                                <option value="">Selecione a marca</option>
                                                <option value="Natura">Natura</option>
                                                <option value="OBoticário">OBoticário</option>
                                                <option value="Avon">Avon</option>
                                                <option value="Eudora">Eudora</option>
                                                <option value="Mary Kay">Mary Kay</option>
                                                <option value="Nina Secrets">Nina Secrets</option>
                                            </select>
                                        ) : (
                                            p.brand
                                        )}
                                    </td>
                                    
                                    <td className="p-2">
                                        {editingId === p.id ? (
                                            <select
                                                className="border p-1 w-full mb-2 rounded bg-white"
                                                value={editForm.gender}
                                                onChange={(e) =>
                                                    setEditForm({ ...editForm, gender: e.target.value })
                                                }
                                            >
                                                <option value="F">Feminino</option>
                                                <option value="M">Masculino</option>
                                            </select>
                                        ) : (
                                            p.gender
                                        )}
                                    </td>

                                    <td className="p-2 font-semibold">
                                        {editingId === p.id ? (
                                            <input
                                                type="number"
                                                value={editForm.qty}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        qty: e.target.value,
                                                    })
                                                }
                                                className="border p-1 rounded w-full"
                                            />
                                        ) : (
                                            qty
                                        )}
                                    </td>

                                    <td className="p-2">
                                        {editingId === p.id ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editForm.costPrice}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        costPrice: e.target.value.replace(',', '.'),
                                                    })
                                                }
                                                className="border p-1 rounded w-full"
                                            />
                                        ) : (
                                            formatCurrency(p.costPrice)
                                        )}
                                    </td>

                                    <td className="p-2">
                                        {editingId === p.id ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editForm.salePrice}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        salePrice: e.target.value.replace(',', '.'),
                                                    })
                                                }
                                                className="border p-1 rounded w-full"
                                            />
                                        ) : (
                                            formatCurrency(p.salePrice)
                                        )}
                                    </td>

                                    <td className="p-2 font-semibold text-red-600">
                                        {formatCurrency(p.costPrice * qty)}
                                    </td>

                                    <td className="p-2 font-semibold text-green-600">
                                        {formatCurrency(p.salePrice * qty)}
                                    </td>
                                    <td className="p-2">
                                        <button
                                            onClick={() => {
                                                setEditingId(p.id);
                                                setEditForm({
                                                    ...p,
                                                    qty: p.stock?.quantity || 0,
                                                });
                                            }}
                                            className="bg-blue-500 text-white px-2 py-1 rounded"
                                        >
                                            Editar
                                        </button>
                                        {editingId === p.id ? (
                                            <>
                                            <button
                                            onClick={handleSave}
                                            className="bg-green-600 text-white px-2 py-1 rounded"
                                            >
                                            Salvar
                                            </button>

                                            <button
                                            onClick={() => setEditingId(null)}
                                            className="bg-red-800 text-white px-2 py-1 rounded"
                                            >
                                            Cancelar
                                            </button>
                                            </>
                                        ) : null}
                                    </td>
                                </tr>
                            );
                            })}
                        </tbody>
                        <tfoot className="bg-purple-100 font-bold text-gray-800 sticky bottom-0">
                            <tr>
                                <td colSpan={9} className="p-3 text-right">
                                Totais:
                                </td>

                                <td className="p-3 text-red-600">
                                {formatCurrency(totalCost)}
                                </td>

                                <td className="p-3 text-green-600">
                                {formatCurrency(totalSale)}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
}