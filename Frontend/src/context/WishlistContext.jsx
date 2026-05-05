import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
    const { token, isAuthenticated } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    // Initial load: Fetch from DB if logged in, else LocalStorage
    useEffect(() => {
        const fetchWishlist = async () => {
            if (isAuthenticated && token) {
                setLoading(true);
                try {
                    const res = await fetch('http://localhost:7000/api/users/wishlist', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    const data = await res.json();
                    if (res.ok) {
                        setItems(data);
                    }
                } catch (error) {
                    console.error('Error fetching persistent wishlist:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                // Guest mode fallback
                const saved = localStorage.getItem('wishlist');
                setItems(saved ? JSON.parse(saved) : []);
            }
        };

        fetchWishlist();
    }, [isAuthenticated, token]);

    const toggleWishlist = async (product) => {
        if (isAuthenticated && token) {
            try {
                const res = await fetch('http://localhost:7000/api/users/wishlist', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    },
                    body: JSON.stringify({ productId: product._id })
                });
                const data = await res.json();
                if (res.ok) {
                    setItems(data);
                }
            } catch (error) {
                console.error('Error toggling persistent wishlist:', error);
            }
        } else {
            // Force login redirect for guests
            window.location.href = '/login';
        }
    };

    const isWishlisted = (productId) => items.some(p => p._id === productId);
    const getWishlistCount = () => items.length;

    return (
        <WishlistContext.Provider value={{
            items,
            toggleWishlist,
            isWishlisted,
            getWishlistCount,
            loading
        }}>
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    return useContext(WishlistContext);
}
