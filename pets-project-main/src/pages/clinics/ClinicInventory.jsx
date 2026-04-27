import React, { useState, useMemo } from 'react';
import Layout from '../../components/Layout';
import {
  Search, Plus, Edit, Trash2, Package, AlertTriangle,
  XCircle, ChevronLeft, ChevronRight, Barcode
} from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import toast from 'react-hot-toast';
import { api } from '../../utils/api';

const ClinicInventory = () => {
  const { products, addProduct, updateProduct, deleteProduct, getProductStatus } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // البيانات الأساسية
  const categoriesList = [
    { id: 1, name: 'طعام وتغذية' },
    { id: 2, name: 'أدوية' },
    { id: 3, name: 'لقاحات' },
    { id: 4, name: 'مستلزمات طبية' },
    { id: 5, name: 'منتجات العناية' },
    { id: 6, name: 'إكسسوارات' },
    { id: 7, name: 'ألعاب' },
    { id: 8, name: 'مكملات غذائية' },
    { id: 9, name: 'طعام علاجي' },
    { id: 10, name: 'وقاية طبية' }
  ];

  const categories = ['all', ...categoriesList.map(c => c.name)]; // Keep for legacy compatibility if needed

  // الإحصائيات
  const stats = useMemo(() => {
    const totalProducts = products.length;
    const lowStock = products.filter(p => getProductStatus(p.quantity) === 'منخفض').length;
    const outOfStock = products.filter(p => getProductStatus(p.quantity) === 'منتهي').length;
    const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);

    return { totalProducts, lowStock, outOfStock, totalValue };
  }, [products, getProductStatus]);

  // تصفية وترتيب المنتجات
  const filteredProducts = useMemo(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase());

      let productCatId = product.category_id;
      if (!productCatId && product.category) {
        // Fallback map if category_id missing
        const catObj = categoriesList.find(c => c.name === product.category);
        productCatId = catObj ? catObj.id : 0;
      }

      const matchesCategory = selectedCategory === 'all' ||
        (typeof selectedCategory === 'number' ? productCatId === selectedCategory : product.category === selectedCategory);

      return matchesSearch && matchesCategory;
    });

    // الترتيب
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === 'price' || sortField === 'quantity') {
        aValue = Number(aValue);
        bValue = Number(bValue);
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [products, searchTerm, selectedCategory, sortField, sortDirection]);

  // الترقيم
  const PRODUCTS_PER_PAGE = 8;
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  // معالجة الأحداث
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (productData) => {
    try {
      if (editingProduct) {
        // Update: Use product_id for API (Master Record) but keep inventory_id for local state
        await updateProduct({
          ...productData,
          id: editingProduct.id,
          product_id: editingProduct.product_id || editingProduct.id // Prefer real Product ID
        });
        toast.success('تم تحديث المنتج بنجاح');
      } else {
        // إضافة منتج جديد
        await addProduct(productData);
        toast.success('تم إضافة المنتج بنجاح');
      }
      setShowProductModal(false);
      setEditingProduct(null);
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('حدث خطأ أثناء حفظ المنتج');
    }
  };

  const handleDeleteProduct = (productId) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="font-medium">هل أنت متأكد من حذف هذا المنتج؟</p>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              try {
                await deleteProduct(productId);
                toast.success('تم حذف المنتج بنجاح');
              } catch (error) {
                toast.error('حدث خطأ أثناء حذف المنتج');
              }
              toast.dismiss(t.id);
            }}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm"
          >
            حذف
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors text-sm"
          >
            إلغاء
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      style: {
        background: '#fff',
        color: '#000',
      },
    });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        {/* الهيدر */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800">إدارة المخزون</h1>
          <p className="text-gray-600">إدارة منتجات العيادة البيطرية ومستويات المخزون</p>
        </div>

        {/* بطاقات الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            title="إجمالي المنتجات"
            value={stats.totalProducts}
            icon={<Package className="text-blue-500" />}
            color="blue"
          />
          <StatCard
            title="منخفض المخزون"
            value={stats.lowStock}
            icon={<AlertTriangle className="text-yellow-500" />}
            color="yellow"
          />
          <StatCard
            title="منتهي المخزون"
            value={stats.outOfStock}
            icon={<XCircle className="text-red-500" />}
            color="red"
          />
        </div>

        {/* البحث والفلاتر */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="ابحث عن المنتجات بالاسم، الوصف أو SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCategory(val === 'all' ? 'all' : Number(val));
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">جميع الفئات</option>
              {categoriesList.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleAddProduct}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus size={20} />
              إضافة منتج جديد
            </button>
          </div>
        </div>

        {/* جدول المنتجات */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* عرض الجدول للشاشات الكبيرة */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الصورة
                  </th>
                  <TableHeader
                    label="اسم المنتج"
                    field="name"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                  />
                  <TableHeader
                    label="الفئة"
                    field="category"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                  />
                  <TableHeader
                    label="الكمية"
                    field="quantity"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                  />
                  <TableHeader
                    label="السعر"
                    field="price"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                  />
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة / الوسوم
                  </th>
                  <TableHeader
                    label="SKU"
                    field="sku"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                  />
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedProducts.map(product => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                    getProductStatus={getProductStatus}
                    categoriesList={categoriesList}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* عرض الكروت للشاشات الصغيرة */}
          <div className="lg:hidden">
            {paginatedProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
                getProductStatus={getProductStatus}
                categoriesList={categoriesList}
              />
            ))}
          </div>
        </div>

        {/* الترقيم */}
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}

        {/* مودال إضافة/تعديل المنتج */}
        {showProductModal && (
          <ProductModal
            product={editingProduct}
            onClose={() => {
              setShowProductModal(false);
              setEditingProduct(null);
            }}
            onSave={handleSaveProduct}
            categoriesList={categoriesList}
          />
        )}
      </div>
    </Layout>
  );
};

// المكونات المساعدة

const StatCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    red: 'bg-red-50 border-red-200',
    green: 'bg-green-50 border-green-200'
  };

  return (
    <div className={`${colorClasses[color]} border rounded-lg p-4`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500 mt-1">{title}</p>
        </div>
        <div className="p-3 rounded-full bg-white">
          {icon}
        </div>
      </div>
    </div>
  );
};

const TableHeader = ({ label, field, sortField, sortDirection, onSort }) => {
  const isActive = sortField === field;

  return (
    <th
      className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center justify-end gap-1">
        {label}
        {isActive && (
          <span className="text-blue-500">
            {sortDirection === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </div>
    </th>
  );
};

const ProductRow = ({ product, onEdit, onDelete, getProductStatus, categoriesList }) => {
  const status = getProductStatus(product.quantity);
  const categoryName = categoriesList?.find(c => c.id === Number(product.category_id))?.name || product.category || 'غير محدد';

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap">
        <img
          src={api.getImageUrl(product.image) || 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop'}
          alt={product.name}
          className="w-12 h-12 rounded-lg object-cover border border-gray-200"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop';
          }}
        />
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-right max-w-xs overflow-hidden">
          <div className="text-sm font-medium text-gray-900 truncate" title={product.name}>{product.name}</div>
          <div className="text-sm text-gray-500 truncate" title={product.description}>
            {product.description}
          </div>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
        {categoryName}
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
        {product.quantity}
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
        {product.price.toFixed(2)} ₪
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-right">
        {status === 'متوفر' && product.tags && product.tags.length > 0 && (
          <div className="flex gap-1 flex-wrap justify-end">
            {Array.isArray(product.tags) ? product.tags.slice(0, 2).map((t, i) => (
              <span key={i} className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100">{t}</span>
            )) : null}
            {Array.isArray(product.tags) && product.tags.length > 2 && <span className="text-[10px] text-gray-400">+{product.tags.length - 2}</span>}
          </div>
        )}
        <StatusBadge status={status} />
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
        <div className="flex items-center gap-2 justify-end">
          <Barcode className="w-4 h-4 text-gray-400" />
          <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
            {product.sku}
          </span>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center gap-2 justify-end">
          <button
            onClick={() => onEdit(product)}
            className="text-blue-600 hover:text-blue-900 transition-colors p-1 rounded hover:bg-blue-50"
            title="تعديل المنتج"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete(product.product_id || product.id)}
            className="text-red-600 hover:text-red-900 transition-colors p-1 rounded hover:bg-red-50"
            title="حذف المنتج"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
};

const ProductCard = ({ product, onEdit, onDelete, getProductStatus, categoriesList }) => {
  const status = getProductStatus(product.quantity);
  const categoryName = categoriesList?.find(c => c.id === Number(product.category_id))?.name || product.category || 'غير محدد';

  return (
    <div className="border-b border-gray-200 p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <img
            src={api.getImageUrl(product.image) || 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop'}
            alt={product.name}
            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop';
            }}
          />
          <div>
            <h3 className="font-medium text-gray-900">{product.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Barcode className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                {product.sku}
              </span>
            </div>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
        <div className="text-right">
          <p className="text-gray-500">الفئة</p>
          <p className="font-semibold text-gray-900">{categoryName}</p>
        </div>
        <div className="text-right">
          <p className="text-gray-500">الكمية</p>
          <p className="font-semibold text-gray-900">{product.quantity}</p>
        </div>
        <div className="text-right">
          <p className="text-gray-500">السعر</p>
          <p className="font-semibold text-gray-900">{product.price.toFixed(2)} ₪</p>
        </div>
      </div>

      <div className="flex justify-between items-center gap-4">
        <p className="text-sm text-gray-500 text-right flex-1 truncate" title={product.description}>
          {product.description}
        </p>
        <div className="flex items-center gap-2 mr-4">
          <button
            onClick={() => onEdit(product)}
            className="text-blue-600 hover:text-blue-900 transition-colors p-1 rounded hover:bg-blue-50"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete(product.product_id || product.id)}
            className="text-red-600 hover:text-red-900 transition-colors p-1 rounded hover:bg-red-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const getStatusStyles = (status) => {
    switch (status) {
      case 'متوفر':
        return 'bg-green-100 text-green-800';
      case 'منخفض':
        return 'bg-yellow-100 text-yellow-800';
      case 'منتهي':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusStyles(status)}`}>
      {status}
    </span>
  );
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  return (
    <div className="flex justify-between items-center mt-6 p-4 bg-white rounded-xl shadow-sm border border-gray-200">
      <button
        onClick={() => onPageChange(prev => Math.min(totalPages, prev + 1))}
        disabled={currentPage === totalPages}
        className="flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-100 transition"
      >
        التالي <ChevronLeft className="w-5 h-5 mr-1" />
      </button>

      <span className="text-sm font-medium text-gray-700">
        صفحة {currentPage} من {totalPages}
      </span>

      <button
        onClick={() => onPageChange(prev => Math.max(1, prev - 1))}
        disabled={currentPage === 1}
        className="flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-100 transition"
      >
        <ChevronRight className="w-5 h-5 ml-1" /> السابق
      </button>
    </div>
  );
};

const TAG_OPTIONS = ['حكة', 'تساقط شعر', 'رائحة فم', 'خمول', 'ديدان وقاية', 'مفاصل وعظام', 'هضم وحساسية', 'تنظيف وعناية', 'إثراء سلوكي'];

const ProductModal = ({ product, onClose, onSave, categoriesList }) => {
  // Map age range back to stage for editing
  const getStageFromAge = (min, max) => {
    if (min === 0 && max === 12) return 'صغير';
    if (min === 12 && max === 84) return 'بالغ';
    if (min === 84 && max === 240) return 'كبير';
    return 'كل الأعمار';
  };

  const [formData, setFormData] = useState({
    name: product?.name || '',
    category_id: product?.category_id ? Number(product.category_id) : (product?.category ? (categoriesList.find(c => c.name === product.category)?.id || 1) : 1),
    quantity: product?.quantity || 0,
    price: product?.price || 0,
    minStock: product?.minStock || 10,
    description: product?.description || '',
    supplier: product?.supplier || '',
    sku: product?.sku || `VET${Math.floor(10000 + Math.random() * 90000)}`,
    tags: product?.tags ? (Array.isArray(product.tags) ? product.tags : String(product.tags).split(',').map(t => t.trim())) : [],
    animal_type: product?.animal_type || 'both',
    age_stage: getStageFromAge(product?.min_age, product?.max_age),
    image: product?.image || 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop',
    active_ingredients: product?.active_ingredients || '',
    contraindications: product?.contraindications || '',
    use_case: product?.use_case || '',
    side_effects: product?.side_effects || ''
  });

  const generateSKU = () => {
    const prefix = 'VET';
    const random = Math.floor(10000 + Math.random() * 90000);
    return `${prefix}${random}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Age mapping
    const ageRanges = {
      'صغير': { min_age: 0, max_age: 12 },
      'بالغ': { min_age: 12, max_age: 84 },
      'كبير': { min_age: 84, max_age: 240 },
      'كل الأعمار': { min_age: 0, max_age: 240 }
    };

    const { min_age, max_age } = ageRanges[formData.age_stage] || ageRanges['كل الأعمار'];

    const finalData = {
      ...formData,
      category: formData.category_id, // Pass ID as 'category'
      tags: formData.tags,
      min_age,
      max_age
    };
    onSave(finalData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTagToggle = (tag) => {
    setFormData(prev => {
      const currentTags = prev.tags || [];
      const newTags = currentTags.includes(tag)
        ? currentTags.filter(t => t !== tag)
        : [...currentTags, tag];
      return { ...prev, tags: newTags };
    });
  };

  const generateNewSKU = () => {
    setFormData(prev => ({
      ...prev,
      sku: generateSKU()
    }));
  };



  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1100]" dir="rtl">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              {product ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Trash2 size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم المنتج *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SKU *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => handleChange('sku', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    placeholder="SKU المنتج"
                  />
                  <button
                    type="button"
                    onClick={generateNewSKU}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1 text-sm"
                  >
                    <Barcode size={16} />
                    توليد
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الفئة *
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => handleChange('category_id', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  {categoriesList.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              {/* Extended Information Fields */}
              <div className="col-span-full border-t pt-4 mt-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات إضافية</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      المكونات الفعالة
                    </label>
                    <textarea
                      value={formData.active_ingredients}
                      onChange={(e) => handleChange('active_ingredients', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      rows="3"
                      placeholder="اذكر المكونات الفعالة..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      دواعي الاستعمال
                    </label>
                    <textarea
                      value={formData.use_case}
                      onChange={(e) => handleChange('use_case', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      rows="3"
                      placeholder="اذكر دواعي الاستعمال..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      موانع الاستعمال
                    </label>
                    <textarea
                      value={formData.contraindications}
                      onChange={(e) => handleChange('contraindications', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      rows="3"
                      placeholder="اذكر موانع الاستعمال..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      الآثار الجانبية
                    </label>
                    <textarea
                      value={formData.side_effects}
                      onChange={(e) => handleChange('side_effects', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      rows="3"
                      placeholder="اذكر الآثار الجانبية..."
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الكمية في المخزون *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => handleChange('quantity', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  سعر البيع (₪) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleChange('price', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الحد الأدنى للمخزون *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.minStock}
                  onChange={(e) => handleChange('minStock', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  صورة المنتج
                </label>
                <div className="flex items-center gap-4">
                  {formData.image && (
                    <img
                      src={api.getImageUrl(formData.image)}
                      alt="Preview"
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop';
                      }}
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleChange('image', reader.result);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                نوع الحيوان المستهدف *
              </label>
              <select
                value={formData.animal_type}
                onChange={(e) => handleChange('animal_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="cat">قطط</option>
                <option value="dog">كلاب</option>
                <option value="bird">طيور</option>
                <option value="both">الكل</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المرحلة العمرية *
              </label>
              <select
                value={formData.age_stage}
                onChange={(e) => handleChange('age_stage', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="صغير">صغير (0 - 12 شهر)</option>
                <option value="بالغ">بالغ (1 - 7 سنوات)</option>
                <option value="كبير">كبير (أكثر من 7 سنوات)</option>
                <option value="كل الأعمار">كل الأعمار</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المورد
              </label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => handleChange('supplier', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الوصف
              </label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                الوسوم (Tags) - لاستهداف حالات معينة
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                {TAG_OPTIONS.map(tag => (
                  <label key={tag} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={Array.isArray(formData.tags) && formData.tags.includes(tag)}
                      onChange={() => handleTagToggle(tag)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-blue-600 transition-colors">
                      {tag}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                * ستساعد هذه الوسوم المستخدمين في العثور على منتجاتك بناءً على أعراض حيواناتهم.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors font-medium"
              >
                {product ? 'حفظ التغييرات' : 'إضافة المنتج'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClinicInventory;
