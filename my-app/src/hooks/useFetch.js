import { useState, useEffect } from 'react';

export const useFetch = (url= '/mockData.json') => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        fetch(url)
            .then((res) => {
                if (!res.ok) throw new Error('Не вдалося завантажити дані');
                return res.json();
            })
            .then((result) => {
                setData(result.flowers || result);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
                setError(err.message);
            });
        }, [url]);
    const postData = async (newItem) => {
        setLoading(true);
        const newFlower = { id: Date.now(), ...newItem };
        setData((prev) => [...prev, newFlower]);
        setLoading(false);
        return newFlower;
    };

    return { data, loading, postData, error};
};