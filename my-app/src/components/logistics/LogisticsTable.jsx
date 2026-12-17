import React, { useEffect, useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import styles from './LogisticsTable.module.css';

const initialRouteForm = {
    routeNumber: '',
    car: '',
    location: '',
    cargoCount: '',
    status: 'В дорозі',
};

export const LogisticsTable = ({ useFetchHook = useFetch }) => {
    const { data, loading, error, postData } = useFetchHook('logistics');
    const [routes, setRoutes] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState(initialRouteForm);

    useEffect(() => {
        setRoutes(data);
    }, [data]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateRoute = async (e) => {
        e.preventDefault();
        if (!formData.car.trim() || !formData.location.trim()) return;

        const nextNumber =
            Number(formData.routeNumber) ||
            (routes.length > 0
                ? Math.max(...routes.map((r) => Number(r.routeNumber) || 0)) + 1 : 1);

        const newRoute = {
            routeNumber: nextNumber,
            car: formData.car.trim(),
            location: formData.location.trim(),
            cargoCount: Number(formData.cargoCount) || 0,
            status: formData.status,
        };

        const created = await postData(newRoute);
        if (created) {
            setRoutes((prev) => [...prev, created]);
            setFormData(initialRouteForm);
            setIsFormOpen(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.topBanner}>
                <div className={styles.titleCard}>Моніторинг логістики</div>
                <button
                    type="button"
                    className={styles.btnCreate}
                    onClick={() => setIsFormOpen((prev) => !prev)}
                >
                    + Створити рейс
                </button>
            </div>

            {isFormOpen && (
                <form onSubmit={handleCreateRoute} className={styles.tableCard}>
                    <input
                        type="number"
                        name="routeNumber"
                        min="1"
                        step="1"
                        placeholder="№ рейсу "
                        value={formData.routeNumber}
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="text"
                        name="car"
                        placeholder="Закріплене авто"
                        value={formData.car}
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="text"
                        name="location"
                        placeholder="Кінцева точка"
                        value={formData.location}
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="number"
                        name="cargoCount"
                        min="1"
                        step="1"
                        placeholder="Кількість вантажу (шт.)"
                        value={formData.cargoCount}
                        onChange={handleChange}
                    />
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                    >
                        <option value="В дорозі">В дорозі</option>
                        <option value="Виконано">Виконано</option>
                    </select>
                    <button type="submit" className={styles.btnCreate}>
                        Зберегти рейс
                    </button>
                </form>
            )}

            <div className={styles.tableCard}>
                {loading && <p className={styles.infoText}>Завантаження рейсів...</p>}
                {error && <p className={styles.errorText}>Помилка: {error}</p>}

                {!loading && !error && (
                    <table className={styles.table}>
                        <thead>
                        <tr>
                            <th>№ РЕЙСУ</th>
                            <th>ЗАКРІПЛЕНЕ АВТО</th>
                            <th>КІНЦЕВА ТОЧКА</th>
                            <th>КІЛЬКІСТЬ ВАНТАЖУ</th>
                            <th>СТАТУС ЗАМОВЛЕННЯ</th>
                        </tr>
                        </thead>
                        <tbody>
                        {routes.map((route, index) => {
                            const isDone = route.status === 'Виконано';

                            return (
                                <tr key={route.id}>
                                    <td className={styles.routeNumber}>
                                        {route.routeNumber ?? index + 1}
                                    </td>
                                    <td className={styles.carInfo}>{route.car}</td>
                                    <td>
                                        <span className={styles.locationBadge}>
                                            {route.location}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.cargoBadge}>
                                            <span className={styles.cargoAmount}>
                                                {route.cargoCount}
                                            </span>
                                            <span>штук</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span
                                            className={`${styles.statusBadge} ${
                                                isDone ? styles.statusDone : styles.statusInTransit
                                            }`}
                                        >
                                            {route.status}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};