import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const emptyForm = {
    title: '',
    slug: '',
    parent_id: '',
    sort_order: 0,
    is_active: true,
};

export default function CategoriesIndex({ categories = [] }) {
    const [editingId, setEditingId] = useState(null);

    const { data, setData, reset, processing, errors, clearErrors } = useForm(emptyForm);

    const startCreate = () => {
        setEditingId(null);
        clearErrors();
        setData({ ...emptyForm });
    };

    const startEdit = (category) => {
        setEditingId(category.id);
        clearErrors();
        setData({
            title: category.title ?? '',
            slug: category.slug ?? '',
            parent_id: category.parent_id ?? '',
            sort_order: category.sort_order ?? 0,
            is_active: Boolean(category.is_active),
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            ...data,
            parent_id: data.parent_id === '' ? null : Number(data.parent_id),
            sort_order: Number(data.sort_order) || 0,
            is_active: Boolean(data.is_active),
        };

        if (editingId) {
            router.put(`/admin/categories/${editingId}`, payload, {
                preserveScroll: true,
                onSuccess: () => {
                    startCreate();
                },
            });
        } else {
            router.post('/admin/categories', payload, {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    startCreate();
                },
            });
        }
    };

    const handleDelete = (category) => {
        if (!window.confirm(`Видалити категорію «${category.title}»?`)) {
            return;
        }

        router.delete(`/admin/categories/${category.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === category.id) {
                    startCreate();
                }
            },
        });
    };

    const parentOptions = categories.filter((item) => item.id !== editingId);

    return (
        <AdminLayout title="Категорії товарів">
            <form onSubmit={handleSubmit} className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування категорії #${editingId}` : 'Додати категорію'}
                </h2>

                <div className="adm-grid-2">
                    <label className="adm-field">
                        <span>Назва *</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Наприклад, Сонцезахисні окуляри"
                            required
                        />
                        {errors.title && <span className="adm-error">{errors.title}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Slug (необов’язково)</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                            placeholder="sontsezahysni-okulyary"
                        />
                        {errors.slug && <span className="adm-error">{errors.slug}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Батьківська категорія</span>
                        <select
                            className="adm-select"
                            value={data.parent_id}
                            onChange={(e) => setData('parent_id', e.target.value)}
                        >
                            <option value="">— Коренева категорія —</option>
                            {parentOptions.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.title}
                                </option>
                            ))}
                        </select>
                        {errors.parent_id && <span className="adm-error">{errors.parent_id}</span>}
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
                </div>

                <div className="adm-checkbox-row">
                    <label className="adm-checkbox-label">
                        <input
                            type="checkbox"
                            checked={Boolean(data.is_active)}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <span>Активна категорія</span>
                    </label>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                        {editingId ? 'Зберегти зміни' : 'Створити категорію'}
                    </button>
                    {editingId && (
                        <button type="button" className="adm-btn" onClick={startCreate} disabled={processing}>
                            Скасувати
                        </button>
                    )}
                </div>
            </form>

            <div className="adm-table-wrap">
                <table className="adm-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Назва</th>
                            <th>Slug</th>
                            <th>Батьківська</th>
                            <th>Товарів</th>
                            <th>Статус</th>
                            <th style={{ textAlign: 'right' }}>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                                    Категорій ще немає. Додай першу категорію вище.
                                </td>
                            </tr>
                        ) : (
                            categories.map((category) => (
                                <tr key={category.id}>
                                    <td>{category.id}</td>
                                    <td>{category.title}</td>
                                    <td>{category.slug}</td>
                                    <td>{category.parent_title || '—'}</td>
                                    <td>{category.products_count ?? 0}</td>
                                    <td>
                                        <span
                                            className={`adm-badge ${
                                                category.is_active ? 'adm-badge--active' : 'adm-badge--inactive'
                                            }`}
                                        >
                                            {category.is_active ? 'Активна' : 'Вимкнена'}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--sm"
                                            onClick={() => startEdit(category)}
                                            style={{ marginRight: '6px' }}
                                        >
                                            Редагувати
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--danger adm-btn--sm"
                                            onClick={() => handleDelete(category)}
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