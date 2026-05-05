import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
    return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
    const { token, isAuthenticated } = useAuth();
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);

    // Derived values for easy consumption
    const cartCount = cart.reduce((count, item) => count + (item.quantity || 0), 0);
    const cartTotal = cart.reduce((total, item) => total + (item.price || 0) * (item.quantity || 0), 0);

    // Format backend data to frontend structure
    const formatCartData = (data) => {
        return data.filter(item => item.product).map(item => ({
            ...item.product,
            itemId: item._id, // Database Cart Item ID
            quantity: item.quantity,
            size: item.size,
            color: item.color
        }));
    };

    // Fetch cart from backend
    const fetchCart = useCallback(async () => {
        if (!isAuthenticated || !token) return;
        
        try {
            setLoading(true);
            const res = await fetch('http://localhost:7000/api/users/cart', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCart(formatCartData(data));
            }
        } catch (error) {
            console.error('Cart Fetch Error:', error);
        } finally {
            setLoading(false);
        }
    }, [token, isAuthenticated]);

    // Initial load and Sync local cart to DB on login
    useEffect(() => {
        if (isAuthenticated && token) {
            const syncCart = async () => {
                const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
                if (localCart.length > 0) {
                    try {
                        await fetch('http://localhost:7000/api/users/cart/sync', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({ 
                                localCart: localCart.map(item => ({
                                    productId: item._id,
                                    quantity: item.quantity,
                                    size: item.size,
                                    color: item.color
                                }))
                            })
                        });
                        localStorage.removeItem('cart');
                    } catch (error) {
                        console.error('Cart Sync Error:', error);
                    }
                }
                fetchCart();
            };
            syncCart();
        } else {
            const localData = localStorage.getItem('cart');
            setCart(localData ? JSON.parse(localData) : []);
        }
    }, [isAuthenticated, token, fetchCart]);

    // Persist to local storage only if NOT authenticated
    useEffect(() => {
        if (!isAuthenticated) {
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    }, [cart, isAuthenticated]);

    const addToCart = async (product) => {
        if (!isAuthenticated || !token) {
            window.location.href = '/login';
            return;
        }

        const productSize = product.selectedSize || product.size || 'M';
        
        // Optimistic Update
        const newItem = { ...product, quantity: 1, size: productSize };
        setCart(prev => {
            const existing = prev.find(item => item._id === product._id && item.size === productSize);
            if (existing) {
                return prev.map(item => 
                    (item._id === product._id && item.size === productSize) 
                    ? { ...item, quantity: item.quantity + 1 } 
                    : item
                );
            }
            return [...prev, newItem];
        });

        try {
            console.log('🛒 CartContext: Sending POST to /api/cart...');
            const res = await fetch('http://localhost:7000/api/users/cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    productId: product._id,
                    quantity: 1,
                    size: productSize,
                    color: product.color
                })
            });
            
            if (res.ok) {
                const data = await res.json();
                setCart(formatCartData(data));
            } else {
                fetchCart();
            }
        } catch (error) {
            console.error('Cart Add Error:', error);
            fetchCart();
        }
    };

    const removeFromCart = async (productId, itemId) => {
        if (isAuthenticated && token && itemId) {
            try {
                const res = await fetch(`http://localhost:7000/api/users/cart/${itemId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setCart(formatCartData(data));
                }
            } catch (error) {
                console.error('Cart Remove Error:', error);
            }
        } else {
            setCart((prevCart) => prevCart.filter((item) => item._id !== productId));
        }
    };

    const updateQuantity = async (productId, itemId, quantity) => {
        if (quantity < 1) return;
        
        if (isAuthenticated && token && itemId) {
            try {
                const res = await fetch(`http://localhost:7000/api/users/cart/${itemId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ quantity })
                });
                if (res.ok) {
                    const data = await res.json();
                    setCart(formatCartData(data));
                }
            } catch (error) {
                console.error('Cart Update Error:', error);
            }
        } else {
            setCart((prevCart) =>
                prevCart.map((item) =>
                    item._id === productId ? { ...item, quantity } : item
                )
            );
        }
    };

    const clearCart = async () => {
        if (isAuthenticated && token) {
            try {
                await fetch('http://localhost:7000/api/users/cart', {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setCart([]);
            } catch (error) {
                console.error('Cart Clear Error:', error);
            }
        } else {
            setCart([]);
        }
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                cartCount,
                cartTotal,
                loading,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                getCartTotal: () => cartTotal,
                getCartCount: () => cartCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};
