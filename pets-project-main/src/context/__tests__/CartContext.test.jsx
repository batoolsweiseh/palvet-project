import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { CartProvider, useCart } from '../CartContext';

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;

describe('CartContext', () => {
  test('initial cart state is empty', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.cart).toEqual([]);
  });

  test('addToCart adds item to cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addToCart({ id: 1, price: 10 }, 'clinic1', 'Clinic One');
    });
    expect(result.current.cart).toHaveLength(1);
    expect(result.current.cartItemsCount).toBe(1);
  });

  test('removeFromCart removes item from cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addToCart({ id: 1, price: 10 }, 'clinic1', 'Clinic One');
      result.current.removeFromCart(1, 'clinic1');
    });
    expect(result.current.cart).toHaveLength(0);
  });

  test('updateQuantity updates item quantity', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addToCart({ id: 1, price: 10 }, 'clinic1', 'Clinic One');
      result.current.updateQuantity(1, 'clinic1', 5);
    });
    expect(result.current.cart[0].quantity).toBe(5);
  });

  test('updateQuantity removes item when quantity is less than 1', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addToCart({ id: 1, price: 10 }, 'clinic1', 'Clinic One');
      result.current.updateQuantity(1, 'clinic1', 0);
    });
    expect(result.current.cart).toHaveLength(0);
  });

  test('clearCart empties the cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addToCart({ id: 1, price: 10 }, 'clinic1', 'Clinic One');
      result.current.clearCart();
    });
    expect(result.current.cart).toHaveLength(0);
  });

  test('cartTotal calculates total price correctly', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addToCart({ id: 1, price: 10 }, 'clinic1', 'Clinic One');
      result.current.updateQuantity(1, 'clinic1', 3);
    });
    expect(result.current.cartTotal).toBe(30);
  });
});
