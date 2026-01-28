import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineTrash, HiOutlinePencil } from 'react-icons/hi';
import { FiPackage } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useNavigate } from 'react-router-dom'; // ← ZID HEDHA

export default function ProductTable() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const axiosLoaded = useRef(false);
  
  const navigate = useNavigate(); // ← ZID HEDHA

  useEffect(() => {
    if (!axiosLoaded.current) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/axios/1.6.2/axios.min.js';
      script.async = true;
      document.body.appendChild(script);
      
      script.onload = () => {
        axiosLoaded.current = true;
        fetchProducts();
      };

      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    }
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await window.axios.get('http://localhost:8000/api/products');
      const data = response.data['hydra:member'] || response.data.member || response.data;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Failed to load products: ' + err.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // ← BADDEL HEDHI - Navigate lel ProductEdit
  const openEditForm = (product) => {
    navigate(`/app/sales/product-edit/${product.id}`);
  };

  const handleDelete = async (id) => {
    try {
      await window.axios.delete(`http://localhost:8000/api/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
      setDeleteConfirm(null);
      setError('');
      await fetchProducts();
    } catch (err) {
      setError('Failed to delete: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-8">
        <div className="flex flex-col items-center justify-center h-48 sm:h-64 space-y-4">
          <div className="w-10 h-10 border-3 border-gray-300 border-t-indigo-600 rounded-full animate-spin"></div>
          <div className="text-gray-600 text-sm">Chargement...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-3 sm:p-0">
      <div className="max-w-7xl mx-auto">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm sm:text-base">
            {error}
          </div>
        )}

        {/* Table Container - Responsive */}
        <div className="bg-white rounded-lg overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <AiOutlineLoading3Quarters className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-gray-700">Bar Code</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-gray-700">Price</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-gray-700">Stock</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-gray-700">Unit</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs lg:text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {Array.isArray(products) && products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 lg:px-6 py-3 lg:py-4">
                          <div className="flex items-center gap-2 lg:gap-3">
                            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gray-100 rounded-md flex items-center justify-center overflow-hidden flex-shrink-0">
                              {product.imageName ? (
                                <img src={`/uploads/products/${product.imageName}`} alt={product.name} className="w-full h-full object-cover" />
                              ) : (
                                <FiPackage className="text-gray-400" size={16} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-gray-900 text-sm lg:text-base truncate">{product.name}</div>
                              {product.description && (
                                <div className="text-xs lg:text-sm text-gray-500 truncate">{product.description}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-gray-700 text-sm lg:text-base">{product.barCode || '-'}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-gray-900 font-medium text-sm lg:text-base">${product.price}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-gray-700 text-sm lg:text-base">{product.stock || 0}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-gray-600 text-sm lg:text-base">{product.unit || '-'}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditForm(product)}
                              className="p-2 text-gray-600 hover:text-indigo-600 transition-colors"
                              title="Edit product"
                            >
                              <HiOutlinePencil size={16} className="lg:w-5 lg:h-5" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(product)}
                              className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                              title="Delete product"
                            >
                              <HiOutlineTrash size={16} className="lg:w-5 lg:h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-gray-200">
                {Array.isArray(products) && products.map((product) => (
                  <div key={product.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                        {product.imageName ? (
                          <img src={`/uploads/products/${product.imageName}`} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <FiPackage className="text-gray-400" size={24} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-base mb-1">{product.name}</h3>
                        {product.description && (
                          <p className="text-sm text-gray-500 line-clamp-2">{product.description}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Price:</span>
                        <span className="ml-2 font-medium text-gray-900">${product.price}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Stock:</span>
                        <span className="ml-2 text-gray-700">{product.stock || 0}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Bar Code:</span>
                        <span className="ml-2 text-gray-700">{product.barCode || '-'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Unit:</span>
                        <span className="ml-2 text-gray-700">{product.unit || '-'}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditForm(product)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <HiOutlinePencil size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(product)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <HiOutlineTrash size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {(!Array.isArray(products) || products.length === 0) && !loading && (
                <div className="text-center py-8 sm:py-12 text-gray-500 text-sm sm:text-base">
                  No products found
                </div>
              )}
            </>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-4 sm:p-6 max-w-md w-full">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Delete Product?</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => handleDelete(deleteConfirm.id)}
                  className="flex-1 bg-red-600 text-white py-2 sm:py-2.5 rounded-lg hover:bg-red-700 transition-colors text-sm sm:text-base"
                >
                  Delete
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 sm:py-2.5 rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}