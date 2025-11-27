import { create } from 'zustand';

export const useStore = create((set) => ({
  user: null,
  cart: [],
  orders: [],
  
  setUser: (user) => set({ user }),
  
  addToCart: (item) => set((state) => {
    const existing = state.cart.find(i => i.id === item.id);
    if (existing) {
      return {
        cart: state.cart.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      };
    }
    return { cart: [...state.cart, { ...item, quantity: 1 }] };
  }),
  
  removeFromCart: (itemId) => set((state) => ({
    cart: state.cart.filter(i => i.id !== itemId)
  })),
  
  updateQuantity: (itemId, quantity) => set((state) => ({
    cart: state.cart.map(i => 
      i.id === itemId ? { ...i, quantity } : i
    )
  })),
  
  clearCart: () => set({ cart: [] }),
  
  addOrder: (order) => set((state) => ({
    orders: [...state.orders, order]
  })),
}));
