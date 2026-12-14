import React, { useEffect, useState } from 'react';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useFetch } from '../../hooks/useFetch';
import styles from './WarehouseTable.module.css';

const FlowerIcon = () => (
    <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle cx="12" cy="5.5" r="3.5" fill="#F43F5E" />
        <circle cx="12" cy="18.5" r="3.5" fill="#F43F5E" />
        <circle cx="5.5" cy="12" r="3.5" fill="#F43F5E" />
        <circle cx="18.5" cy="12" r="3.5" fill="#F43F5E" />
        <circle cx="7.4" cy="7.4" r="3.5" fill="#F43F5E" />
        <circle cx="16.6" cy="16.6" r="3.5" fill="#F43F5E" />
        <circle cx="7.4" cy="16.6" r="3.5" fill="#F43F5E" />
        <circle cx="16.6" cy="7.4" r="3.5" fill="#F43F5E" />

        <circle cx="12" cy="6.8" r="2.2" fill="#FB7185" opacity="0.85" />
        <circle cx="12" cy="17.2" r="2.2" fill="#FB7185" opacity="0.85" />
        <circle cx="6.8" cy="12" r="2.2" fill="#FB7185" opacity="0.85" />
        <circle cx="17.2" cy="12" r="2.2" fill="#FB7185" opacity="0.85" />
        <circle cx="8.3" cy="8.3" r="2.2" fill="#FB7185" opacity="0.85" />
        <circle cx="15.7" cy="15.7" r="2.2" fill="#FB7185" opacity="0.85" />

        <circle cx="12" cy="12" r="3.5" fill="#FBBF24" />
        <circle cx="12" cy="12" r="2" fill="#F59E0B" />
    </svg>
);

const WasteFlowerIcon = () => (
    <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M13 21C13 16 11 13 8 10"
            stroke="#4D7C0F"
            strokeWidth="3"
            strokeLinecap="round"
        />
        <path
            d="M11 16C8 16 6 14 6 12"
            stroke="#4D7C0F"
            strokeWidth="2.5"
            strokeLinecap="round"
        />
        <ellipse cx="8" cy="9.5" rx="3" ry="2" fill="#B45309" />

        <path
            d="M8 8C6 6 4 7 5 4.5C6.5 2 9 3 9.5 5.5C10 3.5 12 3 13.5 5C14.5 7 12.5 7 10 8.5Z"
            fill="#BE123C"
        />
        <path
            d="M5.5 9.5C3.5 9 3 7.5 5 7C7 6.5 8 8 7.5 9.5Z"
            fill="#BE123C"
        />
        <path
            d="M10.5 9.5C12.5 9 13 7.5 11 7C9 6.5 8.5 8 9 9.5Z"
            fill="#BE123C"
        />
    </svg>
);

const formatDaysLabel = (days) => {
    const absDays = Math.abs(days);
    const mod10 = absDays % 10;
    const mod100 = absDays % 100;

    if (mod10 === 1 && mod100 !== 11) return `${days} день`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${days} дні`;
    return `${days} днів`;
};

const initialForm = {
    name: '',
    category: '',
    count: '',
    buyPrice: '',
    sellPrice: '',
    expiryDays: '',
};

export const WarehouseTable = ({
                                   useFetchHook = useFetch,
                                   docFn = doc,
                                   updateDocFn = updateDoc,
                                   deleteDocFn = deleteDoc,
                                   dbInstance = db,
                               }) => {
    const { data, loading, postData, error } = useFetchHook('flowers');
    const [items, setItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDefectMode, setIsDefectMode] = useState(false);
    const [formData, setFormData] = useState(initialForm);

    useEffect(() => {
        setItems(data);
    }, [data]);

    const openForm = (asDefect) => {
        setIsDefectMode(asDefect);
        setFormData((prev) => ({
            ...initialForm,
            expiryDays: asDefect ? '0' : prev.expiryDays,
        }));
        setIsFormOpen(true);
    };

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredFlowers = items.filter((item) => {
        if (!normalizedQuery) return true;
        const name = String(item.name || '').toLowerCase();
        const category = String(item.category || '').toLowerCase();
        const defectText = item.isDefect ? 'брак' : '';
        return (
            name.includes(normalizedQuery) ||
            category.includes(normalizedQuery) ||
            defectText.includes(normalizedQuery)
        );
    });

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleAddFlower = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        const parsedExpiry = isDefectMode
            ? Math.min(Number(formData.expiryDays) || 0, 2)
            : Number(formData.expiryDays) || 0;

        const newFlower = {
            name: formData.name.trim(),
            category: formData.category.trim() || 'Інше',
            count: Number(formData.count) || 0,
            buyPrice: Number(formData.buyPrice) || 0,
            sellPrice: Number(formData.sellPrice) || 0,
            expiryDays: parsedExpiry,
            isDefect: isDefectMode,
        };

        const created = await postData(newFlower);
        if (created) {
            setItems((prev) => [...prev, created]);
            setFormData(initialForm);
            setIsFormOpen(false);
            setIsDefectMode(false);
        }
    };

    const handleDismiss = async (flower) => {
        const currentCount = Number(flower.count) || 0;
        const nextCount = currentCount - 1;

        if (nextCount > 0) {
            await updateDocFn(docFn(dbInstance, 'flowers', flower.id), { count: nextCount });
            setItems((prev) =>
                prev.map((row) =>
                    row.id === flower.id ? { ...row, count: nextCount } : row
                )
            );
        } else {
            await deleteDocFn(docFn(dbInstance, 'flowers', flower.id));
            setItems((prev) => prev.filter((row) => row.id !== flower.id));
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.topPanel}>
                <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Вікно пошуку....."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />

                <div className={styles.actionBtns}>
                    <button
                        type="button"
                        className={styles.btnAddFlower}
                        onClick={() => openForm(false)}
                    >
                        <span>ДОДАТИ КВІТИ</span>
                        <FlowerIcon />
                    </button>
                    <button
                        type="button"
                        className={styles.btnAddWaste}
                        onClick={() => openForm(true)}
                    >
                        <span>ДОДАТИ БРАК</span>
                        <WasteFlowerIcon />
                    </button>
                </div>
            </div>

            {isFormOpen && (
                <form onSubmit={handleAddFlower} className={styles.tableCard}>
                    <h4>
                        {isDefectMode
                            ? 'Додавання квітки з позначкою «Брак»'
                            : 'Додавання нової квітки на склад'}
                    </h4>
                    <input
                        type="text"
                        name="name"
                        placeholder="Назва (напр. Red Naomi 70cm)"
                        value={formData.name}
                        onChange={handleFormChange}
                        required
                    />
                    <input
                        type="text"
                        name="category"
                        placeholder="Категорія (напр. Троянди)"
                        value={formData.category}
                        onChange={handleFormChange}
                    />
                    <input
                        type="number"
                        name="count"
                        min="0"
                        step="1"
                        placeholder="Кількість"
                        value={formData.count}
                        onKeyDown={(e) => e.key === '-' && e.preventDefault()}
                        onChange={handleFormChange}
                    />
                    <input
                        type="number"
                        name="buyPrice"
                        min="0"
                        step="0.01"
                        placeholder="Ціна закупки"
                        value={formData.buyPrice}
                        onKeyDown={(e) => e.key === '-' && e.preventDefault()}
                        onChange={handleFormChange}
                    />
                    <input
                        type="number"
                        name="sellPrice"
                        min="0"
                        step="0.01"
                        placeholder="Ціна продажу"
                        value={formData.sellPrice}
                        onKeyDown={(e) => e.key === '-' && e.preventDefault()}
                        onChange={handleFormChange}
                    />
                    <input
                        type="number"
                        name="expiryDays"
                        min="0"
                        step="1"
                        placeholder="Термін придатності (к-сть днів)"
                        value={formData.expiryDays}
                        onKeyDown={(e) => e.key === '-' && e.preventDefault()}
                        onChange={handleFormChange}
                    />
                    <button type="submit" className={styles.btnAddFlower}>
                        Зберегти в Firestore
                    </button>
                </form>
            )}

            <div className={styles.tableCard}>
                {loading && <p>Завантаження товарів зі складу...</p>}
                {error && <p>Помилка: {error}</p>}

                {!loading && !error && (
                    <table className={styles.table}>
                        <thead>
                        <tr>
                            <th>НАЗВА КВІТІВ</th>
                            <th>КІЛЬКІСТЬ</th>
                            <th>ЦІНА ЗАКУПКИ (₴)</th>
                            <th>ЦІНА ПРОДАЖУ (₴)</th>
                            <th>ТЕРМІН ПРИДАТНОСТІ</th>
                            <th>ДІЇ</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredFlowers.map((item) => {
                            const count = Number(item.count) || 0;
                            const buyPrice = Number(item.buyPrice) || 0;
                            const sellPrice = Number(item.sellPrice) || 0;
                            const expiryDays = Number(item.expiryDays) || 0;
                            const isDefect = Boolean(item.isDefect) || expiryDays <= 2;

                            return (
                                <tr key={item.id}>
                                    <td>
                                        <div className={styles.flowerName}>
                                            {item.name}{' '}
                                            {item.isDefect && (
                                                <span className={styles.badgeCritical}>Брак</span>
                                            )}
                                        </div>
                                        <div className={styles.flowerCategory}>{item.category}</div>
                                    </td>
                                    <td className={styles.amountText}>
                                        {count.toLocaleString('uk-UA')} шт.
                                    </td>
                                    <td className={styles.buyPrice}>
                                        {buyPrice.toFixed(2)} ₴
                                    </td>
                                    <td className={styles.sellPrice}>
                                        {sellPrice.toFixed(2)} ₴
                                    </td>
                                    <td>
                                        <span
                                            className={
                                                isDefect
                                                    ? styles.badgeCritical
                                                    : styles.badgeNormal
                                            }
                                        >
                                            {item.isDefect
                                                ? `Брак (${formatDaysLabel(expiryDays)})`
                                                : expiryDays <= 2
                                                    ? `${formatDaysLabel(expiryDays)} (критично)`
                                                    : formatDaysLabel(expiryDays)}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className={styles.btnDismiss}
                                            onClick={() => handleDismiss(item)}
                                        >
                                            Списати
                                        </button>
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