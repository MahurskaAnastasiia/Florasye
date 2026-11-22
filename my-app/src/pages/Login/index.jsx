import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header';
import styles from './Login.module.css';
import { useLogin } from '../../hooks/useLogin.js';

export const LoginPage = ({ onNavigate }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const { login, loading, error } = useLogin();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const success = await login(formData.email, formData.password);

        if (success) {
            navigate('/warehouse');
        }
    };
    return (
        <div className={styles.page}>
            <Header onNavigate={onNavigate} />

            <main className={styles.container}>
                <div className={styles.authCard}>
                    <h2 className={styles.title}>Авторизація</h2>
                    <p className={styles.subtitle}>
                        Увійдіть у систему FLORASYE
                    </p>
                    {error && (
                        <div style={{ color: '#BE123C', marginBottom: '12px', fontSize: '14px', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.inputGroup}>
                            <label htmlFor="email">Email / Логін</label>
                            <input
                                type="text"
                                id="email"
                                name="email"
                                placeholder="example@florasye.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={styles.inputGroup}>
                            <label htmlFor="password">Пароль</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={loading}
                        >
                            {loading ? 'Завантаження...' : 'Увійти'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default LoginPage;