import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../api/firebase';

export const useLogin = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const login = async (email, password) => {
        setLoading(true);
        setError(null);

        try {
            const credential =await signInWithEmailAndPassword(auth, email, password);
            setUser(credential.user);
            localStorage.setItem(
                'user',
                JSON.stringify({
                    uid: credential.user.uid,
                    email: credential.user.email,
                })
            );
            return true;
        } catch (err) {
            setError('Невірний email або пароль');
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { user, loading, error, login };
};