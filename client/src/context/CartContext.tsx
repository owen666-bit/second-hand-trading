import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { getCartCount } from '../api/cart';

interface CartState {
  cartCount: number;
  refreshCartCount: () => void;
}

const CartContext = createContext<CartState>({ cartCount: 0, refreshCartCount: () => {} });

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0);
  const { token } = useAuth();

  const refreshCartCount = useCallback(async () => {
    if (!token) { setCartCount(0); return; }
    try {
      const res = await getCartCount();
      setCartCount(res.data.data.count);
    } catch { /* ignore */ }
  }, [token]);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
