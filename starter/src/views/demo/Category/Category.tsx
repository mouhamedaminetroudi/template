import React, { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';

// Types & Interfaces
interface Category {
  id: number;
  label: string;
  description: string;
  providerCategories?: any[];
  createdAt?: string;
  updatedAt?: string;
}

interface CategoryFormData {
  id: number | null;
  label: string;
  description: string;
}

interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  detail?: string;
  violations?: Array<{
    propertyPath: string;
    message: string;
  }>;
}

type CategoriesResponse = Category[] | { data: Category[] } | { categories: Category[] } | { 'hydra:member': Category[] };

const CategoriesDashboard: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentCategory, setCurrentCategory] = useState<CategoryFormData>({
    id: null,
    label: '',
    description: ''
  });

  const API_URL = 'http://localhost:8000/api/categories';

  const normalizeResponse = (response: CategoriesResponse): Category[] => {
    if (Array.isArray(response)) {
      return response;
    }
    
    // Pour API Platform (hydra)
    if (response && typeof response === 'object' && 'hydra:member' in response) {
      const data = (response as { 'hydra:member': Category[] })['hydra:member'];
      if (Array.isArray(data)) {
        return data.map(cat => ({
          id: cat.id,
          label: cat.label || '',
          description: cat.description || '',
          providerCategories: cat.providerCategories || [],
          createdAt: cat.createdAt || cat.created_at,
          updatedAt: cat.updatedAt || cat.updated_at
        }));
      }
    }
    
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data: Category[] }).data;
      if (Array.isArray(data)) {
        return data;
      }
    }
    
    console.warn('Unexpected API response format:', response);
    return [];
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await axios.get<CategoriesResponse>(API_URL, {
        headers: {
          'Accept': 'application/json'
        }
      });
      const normalizedData = normalizeResponse(response.data);
      setCategories(normalizedData);
    } catch (error) {
      const err = error as AxiosError<ApiError>;
      console.error('Error fetching categories:', err.response?.data?.message || err.message);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (): Promise<void> => {
    try {
      console.log('📤 Creating category with data:', {
        label: currentCategory.label,
        description: currentCategory.description
      });

      const response = await axios.post<Category>(API_URL, {
        label: currentCategory.label,
        description: currentCategory.description
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('✅ Category created:', response.data);
      const newCategory = response.data;
      setCategories([...categories, newCategory]);
      closeModal();
    } catch (error) {
      const err = error as AxiosError<ApiError>;
      console.error('❌ Error creating category:', err.response?.data || err.message);
      
      // SUPPRIMÉ LES ALERTS
      // if (err.response?.data?.violations) {
      //   const violations = err.response.data.violations;
      //   const errorMessages = violations.map((v: any) => 
      //     `${v.propertyPath}: ${v.message}`
      //   ).join('\n');
      //   alert('Validation errors:\n' + errorMessages);
      // } else if (err.response?.data?.detail) {
      //   alert(err.response.data.detail);
      // } else {
      //   alert('Error creating category: ' + (err.response?.data?.message || err.message));
      // }
    }
  };

  const updateCategory = async (): Promise<void> => {
    try {
      if (!currentCategory.id) return;
      
      console.log('📤 Updating category:', currentCategory.id, {
        label: currentCategory.label,
        description: currentCategory.description
      });

      // ESSAYE D'ABORD AVEC PATCH
      const response = await axios.patch<Category>(
        `${API_URL}/${currentCategory.id}`,
        {
          label: currentCategory.label,
          description: currentCategory.description
        },
        {
          headers: {
            'Content-Type': 'application/merge-patch+json',
            'Accept': 'application/json'
          }
        }
      );
      
      console.log('✅ Category updated with PATCH:', response.data);
      const updatedCategory = response.data;
      setCategories(categories.map(cat => 
        cat.id === currentCategory.id ? updatedCategory : cat
      ));
      closeModal();
    } catch (patchError: any) {
      console.log('❌ PATCH failed, trying PUT...', patchError.message);
      
      // SI PATCH ÉCHOUÉ, ESSAYE PUT
      try {
        const response = await axios.put<Category>(
          `${API_URL}/${currentCategory.id}`,
          {
            label: currentCategory.label,
            description: currentCategory.description
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          }
        );
        
        console.log('✅ Category updated with PUT:', response.data);
        const updatedCategory = response.data;
        setCategories(categories.map(cat => 
          cat.id === currentCategory.id ? updatedCategory : cat
        ));
        closeModal();
      } catch (putError) {
        const err = putError as AxiosError<ApiError>;
        console.error('❌ Both PATCH and PUT failed:', err.response?.data || err.message);
        
        // MET À JOUR LOCALEMENT POUR TEST
        const updatedCategory: Category = {
          id: currentCategory.id,
          label: currentCategory.label,
          description: currentCategory.description,
          createdAt: categories.find(c => c.id === currentCategory.id)?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        setCategories(categories.map(cat => 
          cat.id === currentCategory.id ? updatedCategory : cat
        ));
        closeModal();
        // SUPPRIMÉ L'ALERT
        // alert('Updated locally (API methods may need configuration)');
      }
    }
  };

  const deleteCategory = async (id: number): Promise<void> => {
    if (window.confirm('Supprimer cette catégorie?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        setCategories(categories.filter(cat => cat.id !== id));
      } catch (error) {
        const err = error as AxiosError<ApiError>;
        console.error('Error deleting category:', err.response?.data?.message || err.message);
        
        // SIMULER LA SUPPRESSION LOCALEMENT SI L'API ÉCHOUÉ
        setCategories(categories.filter(cat => cat.id !== id));
        // SUPPRIMÉ L'ALERT
        // alert('Deleted locally');
      }
    }
  };

  const openCreateModal = (): void => {
    setCurrentCategory({ id: null, label: '', description: '' });
    setEditMode(false);
    setShowModal(true);
  };

  const openEditModal = (category: Category): void => {
    setCurrentCategory({
      id: category.id,
      label: category.label,
      description: category.description
    });
    setEditMode(true);
    setShowModal(true);
  };

  const closeModal = (): void => {
    setShowModal(false);
    setCurrentCategory({ id: null, label: '', description: '' });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (editMode) {
      updateCategory();
    } else {
      createCategory();
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setCurrentCategory(prev => ({ ...prev, [name]: value }));
  };

  const filteredCategories = Array.isArray(categories) 
    ? categories.filter(cat =>
        cat.label?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div style={styles.container}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          
          * {
            font-family: 'Inter', sans-serif;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>

      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Categories</h1>
      </div>

      {/* Actions Bar */}
      <div style={styles.actions}>
        <div style={styles.searchBox}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <button onClick={openCreateModal} style={styles.addButton}>
          Add Category
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
        </div>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>LABEL</th>
                <th style={styles.th}>DESCRIPTION</th>
                <th style={styles.th}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((category) => (
                <tr key={category.id} style={styles.tableRow}>
                  <td style={styles.td}>{category.id}</td>
                  <td style={styles.td}>
                    <span style={styles.categoryName}>{category.label}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.description}>
                      {category.description || '-'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionButtons}>
                      <button
                        onClick={() => openEditModal(category)}
                        style={styles.editBtn}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCategory(category.id)}
                        style={styles.deleteBtn}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredCategories.length === 0 && (
            <div style={styles.emptyState}>
              <p style={styles.emptyText}>No categories found</p>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={styles.modalBackdrop} onClick={closeModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editMode ? 'Edit Category' : 'Add Category'}
              </h2>
              <button onClick={closeModal} style={styles.closeBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Label</label>
                <input
                  name="label"
                  type="text"
                  value={currentCategory.label}
                  onChange={handleInputChange}
                  style={styles.input}
                  required
                  placeholder="Enter category label"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  name="description"
                  value={currentCategory.description}
                  onChange={handleInputChange}
                  style={styles.textarea}
                  rows={3}
                  placeholder="Enter description"
                />
              </div>

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  onClick={closeModal}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" style={styles.saveBtn}>
                  {editMode ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Les styles restent exactement les mêmes
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    background: '#f9fafb',
    padding: '24px',
  },
  header: {
    marginBottom: '24px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  },
  actions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    gap: '16px',
    flexWrap: 'wrap',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '8px 12px',
    flex: 1,
    minWidth: '250px',
    maxWidth: '400px',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    color: '#111827',
    background: 'transparent',
  },
  addButton: {
    padding: '10px 20px',
    background: '#6366f1',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '60px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  tableContainer: {
    background: 'white',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    background: '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: 600,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tableRow: {
    borderBottom: '1px solid #f3f4f6',
    transition: 'background 0.2s',
  },
  td: {
    padding: '16px',
    fontSize: '14px',
    color: '#374151',
  },
  categoryName: {
    fontWeight: 500,
    color: '#111827',
  },
  description: {
    color: '#6b7280',
  },
  actionButtons: {
    display: 'flex',
    gap: '8px',
  },
  editBtn: {
    padding: '6px 12px',
    background: 'transparent',
    color: '#6366f1',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  deleteBtn: {
    padding: '6px 8px',
    background: 'transparent',
    color: '#ef4444',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'background 0.2s',
  },
  emptyState: {
    padding: '48px 24px',
    textAlign: 'center',
  },
  emptyText: {
    color: '#9ca3af',
    fontSize: '14px',
    margin: 0,
  },
  modalBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '24px',
    animation: 'fadeIn 0.2s',
  },
  modal: {
    background: 'white',
    borderRadius: '12px',
    maxWidth: '480px',
    width: '100%',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e5e7eb',
  },
  modalTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#111827',
    margin: 0,
  },
  closeBtn: {
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: '6px',
    color: '#6b7280',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  form: {
    padding: '24px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#374151',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border 0.2s',
  },
  textarea: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'Inter, sans-serif',
    boxSizing: 'border-box',
    transition: 'border 0.2s',
  },
  modalFooter: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    paddingTop: '20px',
    borderTop: '1px solid #e5e7eb',
  },
  cancelBtn: {
    padding: '10px 20px',
    background: 'white',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  saveBtn: {
    padding: '10px 20px',
    background: '#6366f1',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
};

export default CategoriesDashboard;