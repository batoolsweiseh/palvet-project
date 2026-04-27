// src/context/InventoryContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { api } from '../utils/api';
import { supabase } from '../utils/supabase';

const InventoryContext = createContext();

export const InventoryProvider = ({ children }) => {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        try {
            setLoading(true);
            const userStr = localStorage.getItem('userData');
            if (!userStr) {
                setLoading(false);
                return;
            }
            const user = JSON.parse(userStr);

            if (user.type !== 'clinic') {
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('clinic_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            setInventory(data || []);
            return { success: true, data: { inventory_items: data } };
        } catch (error) {
            console.error('Error fetching inventory:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const addInventoryItem = async (itemData) => {
        return addProduct(itemData);
    };

    const updateInventoryItem = async (itemId, itemData) => {
        return updateProduct({ id: itemId, ...itemData });
    };

    const deleteInventoryItem = async (itemId) => {
        return deleteProduct(itemId);
    };

    const getLowStockProducts = () => {
        return inventory.filter(item => {
            const minStock = item.min_stock || item.minStock || 10;
            const quantity = item.quantity || 0;
            return quantity <= minStock;
        });
    };

    const getProductStatus = (quantity) => {
        if (quantity === 0) return 'منتهي';
        if (quantity <= 10) return 'منخفض';
        return 'متوفر';
    };

    const uploadImage = async (imageData) => {
        if (!imageData || !imageData.startsWith('data:image')) return imageData;

        try {
            const formData = new FormData();
            formData.append('image', imageData);

            const response = await fetch('/api/shared/upload_image.php', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Failed to upload image');

            const result = await response.json();
            if (!result.success) throw new Error(result.message || 'Image upload failed');

            return result.url;
        } catch (error) {
            console.error('Image upload failed:', error);
            return null;
        }
    };

    const addProduct = async (productData) => {
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);
            const userId = user.id;

            const category_id = productData.category_id || productData.category || 'all';

            const { data, error } = await supabase
                .from('products')
                .insert([
                    {
                        clinic_id: userId,
                        name: productData.name,
                        description: productData.description || '',
                        category_id: category_id,
                        price: Number(productData.price),
                        stock: Number(productData.quantity ?? productData.stock ?? 0),
                        brand: productData.brand || productData.supplier || '',
                        image: productData.image || null,
                        features: productData.features || {},
                        sku: productData.sku || `SKU-${Date.now()}`
                    }
                ])
                .select()
                .single();

            if (error) throw error;

            await fetchInventory();
            return { success: true, data };
        } catch (error) {
            console.error('[addProduct] error:', error);
            throw error;
        }
    };

    const updateProduct = async (productData) => {
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);
            const userId = user.id;

            const category_id = productData.category_id || productData.category || 'all';

            const { data, error } = await supabase
                .from('products')
                .update({
                    name: productData.name,
                    description: productData.description,
                    category_id: category_id,
                    price: Number(productData.price),
                    stock: Number(productData.quantity ?? productData.stock ?? 0),
                    brand: productData.brand || productData.supplier,
                    image: productData.image,
                    features: productData.features || {}
                })
                .eq('id', productData.id)
                .eq('clinic_id', userId)
                .select()
                .single();

            if (error) throw error;

            await fetchInventory();
            return { success: true, data };
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    };

    const deleteProduct = async (productId) => {
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);
            const userId = user.id;

            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', productId)
                .eq('clinic_id', userId);

            if (error) throw error;

            setInventory(prev => prev.filter(item => item.id !== productId));
            return { success: true };
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    };

    return (
        <InventoryContext.Provider value={{
            inventory,
            products: inventory,
            loading,
            fetchInventory,
            addInventoryItem,
            updateInventoryItem,
            deleteInventoryItem,
            getLowStockProducts,
            getProductStatus,
            addProduct,
            updateProduct,
            deleteProduct,
            setInventory
        }}>
            {children}
        </InventoryContext.Provider>
    );
};

export const useInventory = () => {
    const context = useContext(InventoryContext);
    if (!context) {
        throw new Error('useInventory must be used within an InventoryProvider');
    }
    return context;
};
