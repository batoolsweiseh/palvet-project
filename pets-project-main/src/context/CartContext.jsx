// src/context/CartContext.jsx
import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('petStoreCart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error('Error reading cart from localStorage:', error);
      return [];
    }
  });

  React.useEffect(() => {
    try {
      localStorage.setItem('petStoreCart', JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [cart]);

  const addToCart = (product, clinicId, clinicName) => {
    // Robustly handle clinic details
    const targetClinicId = clinicId || product.clinicId || product.clinic_id;
    const targetClinicName = clinicName || product.clinicName || product.clinic_name;

    setCart(prev => {
      const existingItem = prev.find(item =>
        item.id === product.id && item.clinicId === targetClinicId
      );

      if (existingItem) {
        return prev.map(item =>
          item.id === product.id && item.clinicId === targetClinicId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, {
        ...product,
        clinicId: targetClinicId,
        clinicName: targetClinicName,
        quantity: 1
      }];
    });
  };

  const removeFromCart = (productId, clinicId) => {
    setCart(prev => prev.filter(item =>
      !(item.id === productId && item.clinicId === clinicId)
    ));
  };

  const updateQuantity = (productId, clinicId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId, clinicId);
      return;
    }

    setCart(prev => prev.map(item =>
      item.id === productId && item.clinicId === clinicId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartItemsCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartTotal,
      cartItemsCount
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
