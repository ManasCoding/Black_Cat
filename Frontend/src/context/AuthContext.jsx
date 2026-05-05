import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for existing auth data in localStorage
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        
        if (storedUser && storedToken) {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
        }
        setLoading(false);
    }, []);

    const login = (userData, userToken) => {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', userToken);
        setUser(userData);
        setToken(userToken);
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
    };

    const updateProfile = async (updatedData) => {
        try {
            const res = await fetch('http://localhost:7000/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });
            const data = await res.json();
            
            if (res.ok) {
                // Remove token from data if we want to keep the old one, 
                // but the backend sends a new one if sensitive fields change.
                const { token: newToken, ...userData } = data;
                
                localStorage.setItem('user', JSON.stringify(userData));
                if (newToken) {
                    localStorage.setItem('token', newToken);
                    setToken(newToken);
                }
                setUser(userData);
                return true;
            } else {
                console.error('Update Profile Failed:', data.message || 'Unknown error');
                return false;
            }
        } catch (error) {
            console.error('Update Profile Error:', error);
            return false;
        }
    };

    const uploadProfileImage = async (file) => {
        try {
            const formData = new FormData();
            formData.append('image', file);

            console.log('📡 AuthContext: Uploading image to http://localhost:7000/api/users/profile-image');
            const res = await fetch('http://localhost:7000/api/users/profile-image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            console.log('📡 AuthContext: Upload response status:', res.status);
            const data = await res.json();
            console.log('📡 AuthContext: Upload response data:', data);

            if (res.ok) {
                const updatedUser = { ...user, profileImage: data.profileImage };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
                return { success: true, profileImage: data.profileImage };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Upload Image Error:', error);
            return { success: false, message: error.message };
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, token, loading, login, logout, 
            updateProfile, uploadProfileImage, 
            isAuthenticated: !!user 
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
