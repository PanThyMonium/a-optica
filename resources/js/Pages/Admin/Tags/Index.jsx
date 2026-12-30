import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const emptyForm = {
    name: '',
    slug: '',
};

export default function AdminTagsIndex({ tags = [] }) {
    const [editingId, setEditingId] = useState(null);
    const { data, setData, errors, clearErrors, processing } = useForm(emptyForm);

    const startCreate = () => {
        setEditingId(null);
        clearErrors();
        setData(emptyForm);
    };

    const startEdit = (tag) => {
        setEditingId(tag.id);
        clearErrors();
        setData({
            name: tag.name ?? '',
            slug: tag.slug ?? '',
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => startCreate(),
        };

        if (editingId) {
            router.put(`/admin/tags/${editingId}`, data, options);
        } else {
            router.post('/admin/tags', data, options);
        }
    };

    const handleDelete = (tag) => {
        if (!window.confirm(`Видалити тег «${tag.name}»?`)) {
            return;
        }

        router.delete(`/admin/tags/${tag.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === tag.id) {
                    startCreate();
                }
            },
        });
    };

    return (
        <AdminLayout title="Теги">
            <form onSubmit={handleSubmit} className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування тегу #${editingId}` : 'Додати тег'}
                </h2>

                <div className="adm-grid-2">
                    <label className="adm-field">
                        <span>Назва тегу *</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Наприклад: Оправи"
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
                            placeholder="opravy"
                        />
                        {errors.slug && <span className="adm-error">{errors.slug}</span>}
                    </label>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                        {editingId ? 'Зберегти зміни' : 'Створити тег'}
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
                            <th>Товарів</th>
                            <th style={{ textAlign: 'right' }}>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tags.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                                    Тегів ще немає. Додай перший тег вище.
                                </td>
                            </tr>
                        ) : (
                            tags.map((tag) => (
                                <tr key={tag.id}>
                                    <td>{tag.id}</td>
                                    <td style={{ fontWeight: 500 }}>{tag.name}</td>
                                    <td>{tag.slug}</td>
                                    <td>{tag.products_count ?? 0}</td>
                                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--sm"
                                            onClick={() => startEdit(tag)}
                                            style={{ marginRight: '6px' }}
                                        >
                                            Редагувати
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--danger adm-btn--sm"
                                            onClick={() => handleDelete(tag)}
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