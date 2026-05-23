'use client';

import { useState, useEffect } from 'react';
import BackButton from '@/components/BackButton';
import Image from 'next/image';
import Link from 'next/link';

export default function EntryPage() {
    type FormType = {
        name: string;
        barcode: string;
        brand: string;
        gender: string;
        description: string;
        costPrice: string;
        salePrice: string;
        quantity: string;
    };
    const initialForm = {
        name: '',
        barcode: '',
        brand: '',
        gender: '',
        description: '',
        costPrice: '0',
        salePrice: '0',
        quantity: '0',
    };
    const [status, setStatus] = useState<'idle' | 'found' | 'new'>('idle');
    const [image, setImage] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [form, setForm] = useState<any>(initialForm);

    useEffect(() => {
        resetForm();
    }, []);

    function resetForm() {
        setForm({ ...initialForm });
        setStatus('idle');
        setImage(null);
        setPreview(null);
    }

    //ao ler o codigo de barras, retorna o produto caso exista
    async function handleSearchBarcode() {
        if (!form.barcode) return;

        setPreview(null);
        setImage(null);
        
        const res = await fetch(`http://localhost:3001/product/barcode/${form.barcode}`);
        if (res.status === 404) {
            const currentBarcode = form.barcode;

            setForm({
            ...initialForm,
            barcode: currentBarcode,
            });

            setStatus('new');
            return;
        }

        const product = await res.json(); 

        if (product) {
            setForm({
                ...form,
                name: product.name || '',
                brand: product.brand || '',
                gender: product.gender || '',
                description: product.description || '',
                costPrice: product.costPrice || '',
                salePrice: product.salePrice || '',
            });

            if (product.imageUrl) {
                setPreview(`http://localhost:3001${product.imageUrl}`);
                setImageUrl(product.imageUrl);
                setImage(null);
            }

            setStatus('found');
        }
    }

    //Ao clicar no botão submit, envia o formulario para o backend
    async function handleSubmit() {
        if (!validateForm()) return;

        const formData = new FormData();

        Object.keys(form).forEach((key) => {
            formData.append(key, form[key]);
        });

        if (image) {
            formData.append('file', image);
        } else if (imageUrl) {
            formData.append('imageUrl', imageUrl);
        }

        await fetch('http://localhost:3001/product/create', {
            method: 'POST',
            body: formData,
        });

        alert('Produto salvo!');

        resetForm();
    }

    //valida o formulario se existe campos nao preenchidos.
    function validateForm() {
        const requiredFields: (keyof FormType)[] = [
            'barcode',
            'name',
            'brand',
            'description',
            'costPrice',
            'salePrice',
            'quantity',
        ];

        const fieldLabels: Record<keyof FormType, string> = {
            name: 'Nome',
            barcode: 'Código de Barras',
            brand: 'Marca',
            gender: 'Sexo',
            description: 'Descrição',
            costPrice: 'Preço de Custo',
            salePrice: 'Preço de Venda',
            quantity: 'Quantidade',
        };

        const numericFields: (keyof FormType)[] = [
            'costPrice',
            'salePrice',
            'quantity',
        ];

        for (const field of requiredFields) {
            const rawValue = form[field];
            const value = String(rawValue ?? '');

            if (numericFields.includes(field)) {
                const num = Number(value);

                if (value.trim() === '' || isNaN(num) || num <= 0) {
                alert(`Preencha corretamente o campo: ${fieldLabels[field]}`);
                return false;
                }
            } else {
                if (value.trim() === '') {
                alert(`Preencha o campo: ${fieldLabels[field]}`);
                return false;
                }
            }
        }

        return true;
    }

    return (
        <div className="min-h-screen bg-[#e7c5dd] p-6 flex flex-col items-center">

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

            <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-6">

                <BackButton />

                <h1 className="text-2xl font-bold mb-6">📦 Entrada de Estoque</h1>

                {/* Barcode */}
                <div className="flex gap-2 mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código de barras<span className="text-red-500"> *</span></label>
                    <input
                        className="border p-2 w-full"
                        value={form.barcode}
                        onChange={(e) => {
                            const value = e.target.value;

                            setForm({ ...form, barcode: value });

                            if (!value) {
                                resetForm();
                            }
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearchBarcode()}
                    />

                    <button onClick={handleSearchBarcode} className="bg-purple-600 text-white px-4 rounded">Buscar</button>
                </div>

                {status === 'found' && (
                    <p className="text-green-600 text-sm mb-2">✔ Produto encontrado</p>
                )}

                {status === 'new' && (
                    <p className="text-orange-500 text-sm mb-2">⚠ Produto novo, preencha os dados</p>
                )}

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Imagem do Produto
                    </label>

                    {/* Botão custom */}
                    <label className="cursor-pointer bg-gray-100 border border-gray-300 px-4 py-2 rounded inline-block hover:bg-gray-200 transition">
                        📁 Selecione a imagem do produto
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    setImage(file);
                                    setPreview(URL.createObjectURL(file));
                                }
                            }}
                        />
                    </label>

                    {/* Nome do arquivo */}
                    {image && (
                        <p className="text-sm text-gray-600 mt-2">
                        {image.name}
                        </p>
                    )}

                    {preview && (
                    <div className="mt-2">
                        <img src={preview} className="w-32 h-32 object-cover rounded border"/>
                        <button
                            type="button"
                            onClick={() => {
                                setImage(null);
                                setPreview(null);
                            }}
                            className="text-red-500 text-sm mt-1"
                        >Remover imagem</button>
                    </div>
                    )}
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do produto<span className="text-red-500"> *</span></label>
                <input
                    className="border p-2 w-full mb-2"
                    value={form.name}
                    onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                    }
                />

                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição do produto<span className="text-red-500"> *</span></label>
                <input
                    className="border p-2 w-full mb-2"
                    value={form.description}
                    onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                    }
                />

                <label className="block text-sm font-medium text-gray-700 mb-1">Sexo<span className="text-red-500"> *</span></label>
                <select
                    className="border p-2 w-full mb-2 rounded bg-white"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                    <option value="">Selecione o sexo</option>
                    <option value="F">Feminino</option>
                    <option value="M">Masculino</option>
                </select>

                <label className="block text-sm font-medium text-gray-700 mb-1">Marca<span className="text-red-500"> *</span></label>
                <select
                    className="border p-2 w-full mb-2 rounded bg-white"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                >
                    <option value="">Selecione a marca</option>
                    <option value="Natura">Natura</option>
                    <option value="OBoticário">OBoticário</option>
                    <option value="Avon">Avon</option>
                    <option value="Eudora">Eudora</option>
                    <option value="Mary Kay">Mary Kay</option>
                    <option value="Nina Secrets">Nina Secrets</option>
                </select>

                <label className="block text-sm font-medium text-gray-700 mb-1">Preço de custo<span className="text-red-500"> *</span></label>
                <input
                    type="number"
                    className="border p-2 w-full mb-2"
                    value={form.costPrice}
                    onChange={(e) =>
                        setForm({ ...form, costPrice: e.target.value })
                    }
                />

                <label className="block text-sm font-medium text-gray-700 mb-1">Preço de venda<span className="text-red-500"> *</span></label>
                <input
                    type="number"
                    className="border p-2 w-full mb-2"
                    value={form.salePrice}
                    onChange={(e) =>
                        setForm({ ...form, salePrice: e.target.value })
                    }
                />

                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade recebida<span className="text-red-500"> *</span></label>
                <input
                    type="number"
                    className="border p-2 w-full mb-4"
                    value={form.quantity}
                    onChange={(e) =>
                        setForm({ ...form, quantity: e.target.value })
                    }
                />

                <button onClick={handleSubmit} className="w-full bg-green-600 text-white p-3 rounded">Salvar</button>
            </div>
        </div>
  );
}