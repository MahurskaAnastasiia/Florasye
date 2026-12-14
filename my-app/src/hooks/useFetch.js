import { useState, useEffect, useCallback } from 'react';
import {
    collection,
    getDocs,
    addDoc,
} from 'firebase/firestore';
import { db } from '../api/firebase';

export const useFetch = (collectionName = 'flowers') => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        setError(null);

        getDocs(collection(db, collectionName))
            .then((snapshot) => {
                const items = snapshot.docs.map((itemDoc) => ({
                    id: itemDoc.id,
                    ...itemDoc.data(),
                }));
                setData(items);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
                setError(err.message || 'Не вдалося завантажити дані');
            });
    }, [collectionName]);
    const postData = (newItem) => {
        setLoading(true);
        setError(null);

        return addDoc(collection(db, collectionName), newItem)
            .then((docRef) => {
                const newFlower = { id: docRef.id, ...newItem };
                setData((prev) => [...prev, newFlower]);
                setLoading(false);
                return newFlower;
            })
            .catch((err) => {
                setLoading(false);
                setError(err.message);
                return null;
            });
    };

    return { data, loading, postData, error};
};