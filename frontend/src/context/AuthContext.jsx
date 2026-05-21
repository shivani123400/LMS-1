import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch CSRF Token helper for POST requests
    const getCookie = (name) => {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    };

    // Check if user is already logged in
    const checkCurrentUser = async () => {
        try {
            const res = await fetch('/api/current-user/');
            const data = await res.json();
            if (data.is_authenticated) {
                setUser(data.user);
            } else {
                setUser(null);
            }
        } catch (err) {
            console.error('Error fetching current user:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkCurrentUser();
    }, []);

    const login = async (username, password) => {
        setError(null);
        try {
            const csrfToken = getCookie('csrftoken');
            const res = await fetch('/api/login/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken || ''
                },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setUser(data.user);
                return true;
            } else {
                setError(data.message || 'Login failed. Please check credentials.');
                return false;
            }
        } catch (err) {
            setError('Connection failed. Is the backend running?');
            return false;
        }
    };

    const logout = async () => {
        try {
            const csrfToken = getCookie('csrftoken');
            await fetch('/api/logout/', {
                method: 'POST',
                headers: {
                    'X-CSRFToken': csrfToken || ''
                }
            });
        } catch (err) {
            console.error('Error during logout:', err);
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, login, logout, getCookie, refreshUser: checkCurrentUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
