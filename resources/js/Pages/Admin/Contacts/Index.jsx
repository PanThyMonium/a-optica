import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const emptyForm = {
    city: '',
    title: '',
    address: '',
    hours: '',
    phone: '',
    map_url: '',
    sort_order: 0,
    is_active: true,
    existing_photo: '',
    photo_file: null,
};

export default function AdminContactsIndex({ locations = [] }) {
    const list = Array.isArray(locations) ? locations : [];
    const [editingId, setEditingId] = useState(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const { data, setData, processing, errors, reset } = useForm(emptyForm);

    const startCreate = () => {
        setEditingId(null);
        reset();
        setData(emptyForm);
        setFileInputKey((k) => k + 1);
    };

    const startEdit = (loc) => {
        setEditingId(loc.id);
        setData({
            city: loc.city ?? '',
            title: loc.title ?? '',
            address: loc.address ?? '',
            hours: loc.hours ?? '',
            phone: loc.phone ?? '',
            map_url: loc.map_url ?? '',
            sort_order: loc.sort_order ?? 0,
            is_active: Boolean(loc.is_active),
            existing_photo: loc.photo ?? '',
            photo_file: null,
        });
        setFileInputKey((k) => k + 1);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('city', data.city ?? '');
        formData.append('title', data.title ?? '');
        formData.append('address', data.address ?? '');
        formData.append('hours', data.hours ?? '');
        formData.append('phone', data.phone ?? '');
        formData.append('map_url', data.map_url ?? '');
        formData.append('sort_order', String(data.sort_order ?? 0));
        formData.append('is_active', data.is_active ? '1' : '0');

        if (editingId) {
            formData.append('_method', 'PUT');
            formData.append('keep_existing_photo', data.existing_photo ? '1' : '0');
            if (data.photo_file) {
                formData.append('photo_file', data.photo_file);
            }

            router.post(`/admin/contacts/${editingId}`, formData, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    startCreate();
                },
            });
        } else {
            if (data.photo_file) {
                formData.append('photo_file', data.photo_file);
            }

            router.post('/admin/contacts', formData, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    startCreate();
                },
            });
        }
    };

    const handleDelete = (loc) => {
        if (!window.confirm(`Видалити локацію «${loc.title}» (${loc.address})?`)) {
            return;
        }

        router.delete(`/admin/contacts/${loc.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === loc.id) {
                    startCreate();
                }
            },
        });
    };

    return (
        <AdminLayout title="Контакти (адреси оптик)">
            <div className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування локації #${editingId}` : 'Нова локація'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="adm-grid-2">
                        <label className="adm-field">
                            <span>Місто / філія *</span>
                            <input
                                type="text"
                                className="adm-input"
                                required
                                value={data.city}
                                onChange={(e) => setData('city', e.target.value)}
                            />
                            {errors.city && <span className="adm-error">{errors.city}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Назва *</span>
                            <input
                                type="text"
                                className="adm-input"
                                required
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                            />
                            {errors.title && <span className="adm-error">{errors.title}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Адреса *</span>
                            <input
                                type="text"
                                className="adm-input"
                                required
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                            />
                            {errors.address && <span className="adm-error">{errors.address}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Графік роботи</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.hours}
                                onChange={(e) => setData('hours', e.target.value)}
                            />
                            {errors.hours && <span className="adm-error">{errors.hours}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Телефон</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                            />
                            {errors.phone && <span className="adm-error">{errors.phone}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Порядок сортування</span>
                            <input
                                type="number"
                                min="0"
                                className="adm-input"
                                value={data.sort_order}
                                onChange={(e) => setData('sort_order', e.target.value)}
                            />
                            {errors.sort_order && <span className="adm-error">{errors.sort_order}</span>}
                        </label>

                        <label className="adm-field" style={{ gridColumn: '1 / -1' }}>
                            <span>Google Maps embed URL (src з iframe)</span>
                            <input
                                type="text"
                                className="adm-input"
                                placeholder="https://www.google.com/maps/embed?..."
                                value={data.map_url}
                                onChange={(e) => setData('map_url', e.target.value)}
                            />
                            {errors.map_url && <span className="adm-error">{errors.map_url}</span>}
                        </label>

                        <label className="adm-field" style={{ gridColumn: '1 / -1' }}>
                            <span>Фото локації</span>
                            <input
                                key={fileInputKey}
                                type="file"
                                accept="image/*"
                                className="adm-input"
                                onChange={(e) => setData('photo_file', e.target.files?.[0] ?? null)}
                            />
                            {errors.photo_file && <span className="adm-error">{errors.photo_file}</span>}
                        </label>
                    </div>

                    {data.existing_photo && (
                        <div className="adm-thumbs">
                            <div className="adm-thumb-item">
                                <img src={data.existing_photo} alt="" />
                                <button
                                    type="button"
                                    className="adm-btn adm-btn--danger adm-btn--sm"
                                    onClick={() => setData('existing_photo', '')}
                                >
                                    Прибрати фото
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="adm-checkbox-row">
                        <label className="adm-checkbox-label">
                            <input
                                type="checkbox"
                                checked={Boolean(data.is_active)}
                                onChange={(e) => setData('is_active', e.target.checked)}
                            />
                            <span>Активна локація (показувати на /contacts)</span>
                        </label>
                    </div>

                    <div className="adm-actions">
                        <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                            {editingId ? 'Зберегти зміни' : 'Додати локацію'}
                        </button>
                        {editingId && (
                            <button type="button" className="adm-btn" onClick={startCreate}>
                                Скасувати
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="adm-table-wrap">
                <table className="adm-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Фото</th>
                            <th>Місто</th>
                            <th>Назва</th>
                            <th>Адреса</th>
                            <th>Телефон</th>
                            <th>Порядок</th>
                            <th>Статус</th>
                            <th>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.length === 0 ? (
                            <tr>
                                <td colSpan="9">Локацій ще немає.</td>
                            </tr>
                        ) : (
                            list.map((loc) => (
                                <tr key={loc.id}>
                                    <td>{loc.id}</td>
                                    <td>
                                        {loc.photo ? (
                                            <img
                                                src={loc.photo}
                                                alt={loc.title}
                                                style={{ width: 56, height: 40, objectFit: 'cover', borderRadius: 4 }}
                                            />
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td>{loc.city}</td>
                                    <td>{loc.title}</td>
                                    <td>{loc.address}</td>
                                    <td>{loc.phone || '—'}</td>
                                    <td>{loc.sort_order}</td>
                                    <td>
                                        <span
                                            className={`adm-badge ${
                                                loc.is_active ? 'adm-badge--active' : 'adm-badge--inactive'
                                            }`}
                                        >
                                            {loc.is_active ? 'Активна' : 'Прихована'}
                                        </span>
                                    </td>
                                    <td style={{ whiteSpace: 'nowrap' }}>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--sm"
                                            style={{ marginRight: 6 }}
                                            onClick={() => startEdit(loc)}
                                        >
                                            Редагувати
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--danger adm-btn--sm"
                                            onClick={() => handleDelete(loc)}
                                        >
                                            Видалити
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}