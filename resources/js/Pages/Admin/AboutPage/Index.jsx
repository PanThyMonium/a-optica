import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const normalizeRangeItems = (items) => {
    if (!Array.isArray(items)) return [];
    return items.map((item) => ({
        category_id: item?.category_id ? String(item.category_id) : '',
        title: item?.title ?? '',
        text: item?.text ?? '',
        button_text: item?.button_text ?? '',
        existing_image: item?.image ?? '',
        image_file: null,
    }));
};

const normalizeServiceItems = (items) => {
    if (!Array.isArray(items)) return [];
    return items.map((item) => ({
        title: item?.title ?? '',
        text: item?.text ?? '',
    }));
};

export default function AdminAboutPageIndex({ page = {}, categories = [] }) {
    const [photoKey, setPhotoKey] = useState(0);

    const { data, setData, processing, errors } = useForm({
        title: page.title ?? '',
        description: page.description ?? '',
        existingPhoto: page.photo ?? '',
        photoFile: null,
        range_title: page.range_title ?? '',
        range_items: normalizeRangeItems(page.range_items),
        services_title: page.services_title ?? '',
        services_items: normalizeServiceItems(page.services_items),
    });

    const addRangeItem = () => {
        setData('range_items', [
            ...(data.range_items || []),
            {
                category_id: '',
                title: '',
                text: '',
                button_text: 'Дізнатися більше',
                existing_image: '',
                image_file: null,
            },
        ]);
    };

    const updateRangeItem = (index, field, value) => {
        const next = [...(data.range_items || [])];
        next[index] = { ...next[index], [field]: value };
        setData('range_items', next);
    };

    const removeRangeItem = (index) => {
        setData(
            'range_items',
            (data.range_items || []).filter((_, i) => i !== index)
        );
    };

    const addServiceItem = () => {
        setData('services_items', [
            ...(data.services_items || []),
            { title: '', text: '' },
        ]);
    };

    const updateServiceItem = (index, field, value) => {
        const next = [...(data.services_items || [])];
        next[index] = { ...next[index], [field]: value };
        setData('services_items', next);
    };

    const removeServiceItem = (index) => {
        setData(
            'services_items',
            (data.services_items || []).filter((_, i) => i !== index)
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('title', data.title ?? '');
        formData.append('description', data.description ?? '');
        formData.append('range_title', data.range_title ?? '');
        formData.append('services_title', data.services_title ?? '');
        formData.append('keep_existing_photo', data.existingPhoto ? '1' : '0');

        if (data.photoFile) {
            formData.append('photo_file', data.photoFile);
        }

        (data.range_items || []).forEach((item, index) => {
            formData.append(`range_items[${index}][category_id]`, item.category_id ?? '');
            formData.append(`range_items[${index}][title]`, item.title ?? '');
            formData.append(`range_items[${index}][text]`, item.text ?? '');
            formData.append(`range_items[${index}][button_text]`, item.button_text ?? '');
            formData.append(`range_items[${index}][existing_image]`, item.existing_image ?? '');
            if (item.image_file) {
                formData.append(`range_images[${index}]`, item.image_file);
            }
        });

        (data.services_items || []).forEach((item, index) => {
            formData.append(`services_items[${index}][title]`, item.title ?? '');
            formData.append(`services_items[${index}][text]`, item.text ?? '');
        });

        router.post('/admin/about-page', formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setPhotoKey((k) => k + 1);
            },
        });
    };

    return (
        <AdminLayout title="Сторінка «Про нас»">
            <form onSubmit={handleSubmit}>
                <div className="adm-card">
                    <h2 className="adm-card-title">Секція 1: Про нас</h2>

                    <div className="adm-grid-2">
                        <label className="adm-field">
                            <span>Заголовок</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                            />
                            {errors.title && <span className="adm-error">{errors.title}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Фото</span>
                            <input
                                key={photoKey}
                                type="file"
                                className="adm-input"
                                accept="image/*,.svg"
                                onChange={(e) => setData('photoFile', e.target.files?.[0] ?? null)}
                            />
                        </label>

                        <label className="adm-field" style={{ gridColumn: '1 / -1' }}>
                            <span>Текст</span>
                            <textarea
                                rows="5"
                                className="adm-textarea"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                            />
                        </label>
                    </div>

                    {data.existingPhoto && (
                        <div className="adm-thumbs">
                            <div className="adm-thumb-item">
                                <img src={data.existingPhoto} alt="" />
                                <button
                                    type="button"
                                    className="adm-btn adm-btn--danger adm-btn--sm"
                                    onClick={() => setData('existingPhoto', '')}
                                >
                                    Прибрати
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="adm-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h2 className="adm-card-title" style={{ margin: 0 }}>Секція 2: Асортимент товару</h2>
                        <button type="button" className="adm-btn adm-btn--sm" onClick={addRangeItem}>
                            + Додати категорію
                        </button>
                    </div>

                    <label className="adm-field" style={{ marginBottom: '16px' }}>
                        <span>Заголовок секції</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.range_title}
                            onChange={(e) => setData('range_title', e.target.value)}
                        />
                    </label>

                    {(data.range_items || []).length === 0 ? (
                        <p style={{ color: '#6b7280', fontSize: '14px' }}>Карток категорій ще немає.</p>
                    ) : (
                        data.range_items.map((item, idx) => (
                            <div
                                key={idx}
                                style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                    padding: '14px',
                                    marginBottom: '12px',
                                    background: '#f9fafb',
                                }}
                            >
                                <div className="adm-grid-2">
                                    <label className="adm-field">
                                        <span>Категорія</span>
                                        <select
                                            className="adm-select"
                                            value={item.category_id}
                                            onChange={(e) => updateRangeItem(idx, 'category_id', e.target.value)}
                                        >
                                            <option value="">— Без прив’язки —</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.title}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="adm-field">
                                        <span>Назва (якщо пусто — береться з категорії)</span>
                                        <input
                                            type="text"
                                            className="adm-input"
                                            value={item.title}
                                            onChange={(e) => updateRangeItem(idx, 'title', e.target.value)}
                                        />
                                    </label>

                                    <label className="adm-field">
                                        <span>Текст кнопки</span>
                                        <input
                                            type="text"
                                            className="adm-input"
                                            value={item.button_text}
                                            onChange={(e) => updateRangeItem(idx, 'button_text', e.target.value)}
                                        />
                                    </label>

                                    <label className="adm-field">
                                        <span>Зображення / іконка</span>
                                        <input
                                            type="file"
                                            className="adm-input"
                                            accept="image/*,.svg"
                                            onChange={(e) =>
                                                updateRangeItem(idx, 'image_file', e.target.files?.[0] ?? null)
                                            }
                                        />
                                    </label>

                                    <label className="adm-field" style={{ gridColumn: '1 / -1' }}>
                                        <span>Короткий опис</span>
                                        <textarea
                                            rows="2"
                                            className="adm-textarea"
                                            value={item.text}
                                            onChange={(e) => updateRangeItem(idx, 'text', e.target.value)}
                                        />
                                    </label>
                                </div>

                                {item.existing_image && (
                                    <div className="adm-thumbs">
                                        <div className="adm-thumb-item">
                                            <img src={item.existing_image} alt="" />
                                            <button
                                                type="button"
                                                className="adm-btn adm-btn--danger adm-btn--sm"
                                                onClick={() => updateRangeItem(idx, 'existing_image', '')}
                                            >
                                                Прибрати
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div style={{ marginTop: '10px', textAlign: 'right' }}>
                                    <button
                                        type="button"
                                        className="adm-btn adm-btn--danger adm-btn--sm"
                                        onClick={() => removeRangeItem(idx)}
                                    >
                                        Видалити картку
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="adm-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h2 className="adm-card-title" style={{ margin: 0 }}>Секція 3: Комплекс послуг</h2>
                        <button type="button" className="adm-btn adm-btn--sm" onClick={addServiceItem}>
                            + Додати послугу
                        </button>
                    </div>

                    <label className="adm-field" style={{ marginBottom: '16px' }}>
                        <span>Заголовок секції</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.services_title}
                            onChange={(e) => setData('services_title', e.target.value)}
                        />
                    </label>

                    {(data.services_items || []).length === 0 ? (
                        <p style={{ color: '#6b7280', fontSize: '14px' }}>Послуг ще немає.</p>
                    ) : (
                        data.services_items.map((item, idx) => (
                            <div
                                key={idx}
                                style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                    padding: '14px',
                                    marginBottom: '12px',
                                    background: '#f9fafb',
                                }}
                            >
                                <label className="adm-field" style={{ marginBottom: '10px' }}>
                                    <span>Назва послуги</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={item.title}
                                        onChange={(e) => updateServiceItem(idx, 'title', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Опис послуги</span>
                                    <textarea
                                        rows="4"
                                        className="adm-textarea"
                                        value={item.text}
                                        onChange={(e) => updateServiceItem(idx, 'text', e.target.value)}
                                    />
                                </label>

                                <div style={{ marginTop: '10px', textAlign: 'right' }}>
                                    <button
                                        type="button"
                                        className="adm-btn adm-btn--danger adm-btn--sm"
                                        onClick={() => removeServiceItem(idx)}
                                    >
                                        Видалити послугу
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                        Зберегти сторінку «Про нас»
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}