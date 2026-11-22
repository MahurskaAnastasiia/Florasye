import { useState } from 'react';

export const useLogin = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const login = async (email, password) => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/mockData.json');
            if (!response.ok) throw new Error('Помилка даних');

            const data = await response.json();
            if (data.user && email === data.user.email && password === data.user.password) {
                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
                return true;
            } else {
                throw new Error('Невірний email або пароль');
            }
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    };
    return { user, loading, error, login };
};