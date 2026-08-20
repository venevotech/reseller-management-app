import React, { useState, useEffect, useId } from 'react';
import { Product } from '../../types';
import { api, formatBDT } from '../../lib/api';
import {
  ShoppingBag,
  Plus,
  Edit2,
  Trash2,
  Check,
  RefreshCw,
  Search,
  Package,
  Star,
  StarOff
} from 'lucide-react';

export const ProductsManager: React.FC = () => {
  const searchId = useId();
  const nameId = useId();
  const skuId = useId();
  const costId = useId();
  const sellingId = useId();
  const pkgId = useId();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [cost, setCost] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [packagingCost, setPackagingCost] = useState<number>(35);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [isDefault, setIsDefault] = useState<boolean>(false);

  const calculatedProfit = (sellingPrice || 0) - (cost || 0) - (packagingCost || 0);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (e) {
      console.error('Error fetching products:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setName('');
    setSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setCost(500);
    setSellingPrice(1400);
    setPackagingCost(35);
    setStatus('active');
    setIsDefault(products.length === 0);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setSku(prod.sku || '');
    setCost(prod.cost);
    setSellingPrice(prod.sellingPrice);
    setPackagingCost(prod.packagingCost);
    setStatus(prod.status);
    setIsDefault(Boolean(prod.isDefault));
    setIsModalOpen(true);
  };

  const handleSetDefault = async (prod: Product) => {
    try {
      const updated = await api.updateProduct(prod.id, {
        ...prod,
        isDefault: true
      });
      setProducts(prev =>
        prev.map(p => ({
          ...p,
          isDefault: p.id === updated.id
        }))
      );
    } catch (err: any) {
      alert(err.message || 'Failed to set default product');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const updated = await api.updateProduct(editingProduct.id, {
          name,
          sku,
          cost: Number(cost),
          sellingPrice: Number(sellingPrice),
          packagingCost: Number(packagingCost),
          status,
          isDefault
        });
        setProducts(prev =>
          prev.map(p => (p.id === updated.id ? updated : isDefault ? { ...p, isDefault: false } : p))
        );
      } else {
        const created = await api.createProduct({
          name,
          sku,
          cost: Number(cost),
          sellingPrice: Number(sellingPrice),
          packagingCost: Number(packagingCost),
          status,
          isDefault
        });
        setProducts(prev => [
          created,
          ...(isDefault ? prev.map(p => ({ ...p, isDefault: false })) : prev)
        ]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product? Historical orders will still preserve their snapshot price.')) {
      return;
    }
    try {
      await api.deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      alert('Failed to delete product');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div id="products-manager" className="space-y-5 pb-16">
      {/* Header */}
      <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-lg shadow-blue-900/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base sm:text-lg flex items-center gap-2 text-slate-900">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            <span>Product Catalog & Unit Cost Manager</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure product cost, packaging cost, selling price, and assign the <strong>Default Catalog Product</strong> auto-selected on order entry.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="backdrop-blur-md bg-white/70 border border-white/40 rounded-2xl p-3 sm:p-4 shadow-md shadow-blue-900/5 flex items-center gap-2">
        <label htmlFor={searchId} className="sr-only">Search products by name or SKU</label>
        <Search className="w-4 h-4 text-slate-400 ml-2" />
        <input
          id={searchId}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="w-full bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400"
        />
      </div>

      {/* Products Table */}
      <div className="backdrop-blur-md bg-white/80 border border-white/40 rounded-2xl p-4 sm:p-6 text-slate-900 shadow-lg shadow-blue-900/5">
        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            <p className="text-xs">Loading products catalog...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-wider bg-slate-50/60">
                  <th className="py-2.5 px-3">Product Name / SKU</th>
                  <th className="py-2.5 px-3 text-center">Default</th>
                  <th className="py-2.5 px-3 text-right">Cost (৳)</th>
                  <th className="py-2.5 px-3 text-right">Pkg Cost (৳)</th>
                  <th className="py-2.5 px-3 text-right">Selling Price (৳)</th>
                  <th className="py-2.5 px-3 text-right">Unit Profit Before Ad</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3 px-3 font-sans">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{prod.name}</span>
                        {prod.isDefault && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 fill-blue-600 text-blue-600" />
                            Default
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{prod.sku || prod.id}</div>
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      {prod.isDefault ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200">
                          <Check className="w-3 h-3 text-blue-600 stroke-[3]" /> Active Default
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(prod)}
                          className="text-[11px] font-medium text-slate-500 hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors border border-transparent hover:border-blue-200"
                          title="Make this the default product on order form"
                        >
                          Set Default
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {formatBDT(prod.cost)}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-500">
                      {formatBDT(prod.packagingCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 text-sm">
                      {formatBDT(prod.sellingPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-700 text-sm">
                      {formatBDT(prod.profitBeforeAd)}
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prod.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {prod.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-sans">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(prod)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors border border-slate-200"
                          title="Edit Product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(prod.id)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors border border-rose-200"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md backdrop-blur-xl bg-white/95 border border-white/40 rounded-2xl p-5 sm:p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm sm:text-base text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor={nameId} className="block font-semibold text-slate-700 mb-1">Product Title</label>
                <input
                  id={nameId}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Wireless ANC Earbuds Pro Max"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label htmlFor={skuId} className="block font-semibold text-slate-700 mb-1">SKU / Code</label>
                <input
                  id={skuId}
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. EAR-ANC-01"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor={costId} className="block font-semibold text-slate-700 mb-1">Cost (৳)</label>
                  <input
                    id={costId}
                    type="number"
                    min={0}
                    required
                    value={cost}
                    onChange={(e) => setCost(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-2.5 py-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor={pkgId} className="block font-semibold text-slate-700 mb-1">Packaging (৳)</label>
                  <input
                    id={pkgId}
                    type="number"
                    min={0}
                    required
                    value={packagingCost}
                    onChange={(e) => setPackagingCost(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-2.5 py-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor={sellingId} className="block font-semibold text-slate-700 mb-1">Selling (৳)</label>
                  <input
                    id={sellingId}
                    type="number"
                    min={0}
                    required
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-2.5 py-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              {/* Profit preview */}
              <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200/60 flex justify-between items-center text-xs">
                <span className="text-slate-600">Calculated Profit Before Ad:</span>
                <span className="font-mono font-bold text-emerald-700 text-sm">
                  {formatBDT(calculatedProfit)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-2 text-slate-900"
                  >
                    <option value="active">Active (Available)</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Default Item</label>
                  <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                    />
                    <span className="text-[11px] font-medium text-slate-800">Auto-Select Default</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-600/20"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

