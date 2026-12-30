import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const emptyForm = {
    name: '',
    slug: '',
};

export default function AdminBlogCategories({ categories = [] }) {
    const [editingId, setEditingId] = useState(null);
    const { data, setData, errors, clearErrors, processing } = useForm(emptyForm);

    const startCreate = () => {
        setEditingId(null);
        clearErrors();
        setData(emptyForm);
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        clearErrors();
        setData({
            name: item.name ?? '',
            slug: item.slug ?? '',
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => startCreate(),
        };

        if (editingId) {
            router.put(`/admin/blog-categories/${editingId}`, data, options);
        } else {
            router.post('/admin/blog-categories', data, options);
        }
    };

    const handleDelete = (item) => {
        if (!window.confirm(`Видалити категорію блогу «${item.name}»?`)) {
            return;
        }

        router.delete(`/admin/blog-categories/${item.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === item.id) {
                    startCreate();
                }
            },
        });
    };

    return (
        <AdminLayout title="Категорії блогу">
            <form onSubmit={handleSubmit} className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування категорії блогу #${editingId}` : 'Додати категорію блогу'}
                </h2>

                <div className="adm-grid-2">
                    <label className="adm-field">
                        <span>Назва категорії *</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        {errors.name && <span className="adm-error">{errors.name}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Slug (необов’язково)</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                        />
                        {errors.slug && <span className="adm-error">{errors.slug}</span>}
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
                            <th>Статей</th>
                            <th style={{ textAlign: 'right' }}>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                                    Категорій блогу ще немає.
                                </td>
                            </tr>
                        ) : (
                            categories.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td style={{ fontWeight: 500 }}>{item.name}</td>
                                    <td>{item.slug}</td>
                                    <td>{item.posts_count ?? 0}</td>
                                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--sm"
                                            onClick={() => startEdit(item)}
                                            style={{ marginRight: '6px' }}
                                        >
                                            Редагувати
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--danger adm-btn--sm"
                                            onClick={() => handleDelete(item)}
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