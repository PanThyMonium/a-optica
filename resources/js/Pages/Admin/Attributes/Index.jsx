import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const emptyAttrForm = {
    name: '',
    slug: '',
    sort_order: '0',
    is_filterable: true,
};

export default function AttributesIndex({ attributes = [] }) {
    const [editingId, setEditingId] = useState(null);
    const [valueInputs, setValueInputs] = useState({});

    const { data, setData, processing, errors, clearErrors } = useForm(emptyAttrForm);

    const startCreate = () => {
        setEditingId(null);
        clearErrors();
        setData({ ...emptyAttrForm });
    };

    const startEdit = (attr) => {
        setEditingId(attr.id);
        clearErrors();
        setData({
            name: attr.name ?? '',
            slug: attr.slug ?? '',
            sort_order: String(attr.sort_order ?? 0),
            is_filterable: Boolean(attr.is_filterable),
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            name: data.name,
            slug: data.slug || null,
            sort_order: Math.max(0, parseInt(data.sort_order || '0', 10) || 0),
            is_filterable: Boolean(data.is_filterable),
        };

        if (editingId) {
            router.put(`/admin/attributes/${editingId}`, payload, {
                preserveScroll: true,
                onSuccess: () => startCreate(),
            });
        } else {
            router.post('/admin/attributes', payload, {
                preserveScroll: true,
                onSuccess: () => startCreate(),
            });
        }
    };

    const handleDeleteAttr = (attr) => {
        if (!window.confirm(`Видалити атрибут «${attr.name}» разом із його значеннями?`)) {
            return;
        }
        router.delete(`/admin/attributes/${attr.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === attr.id) startCreate();
            },
        });
    };

    const handleAddValue = (e, attrId) => {
        e.preventDefault();
        const raw = (valueInputs[attrId] || '').trim();
        if (!raw) return;

        router.post(
            `/admin/attributes/${attrId}/values`,
            { value: raw, sort_order: 0 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setValueInputs((prev) => ({ ...prev, [attrId]: '' }));
                },
            }
        );
    };

    const handleDeleteValue = (valueId) => {
        router.delete(`/admin/attribute-values/${valueId}`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Атрибути товарів">
            <form onSubmit={handleSubmit} className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування атрибута #${editingId}` : 'Додати атрибут'}
                </h2>

                <div className="adm-grid-2">
                    <label className="adm-field">
                        <span>Назва атрибута (напр. Бренд, Колір) *</span>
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

                    <label className="adm-field">
                        <span>Порядок сортування</span>
                        <input
                            type="number"
                            min="0"
                            className="adm-input"
                            value={data.sort_order}
                            onChange={(e) => setData('sort_order', e.target.value)}
                        />
                    </label>
                </div>

                <div className="adm-checkbox-row">
                    <label className="adm-checkbox-label">
                        <input
                            type="checkbox"
                            checked={Boolean(data.is_filterable)}
                            onChange={(e) => setData('is_filterable', e.target.checked)}
                        />
                        <span>Показувати у фільтрі каталогу</span>
                    </label>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                        {editingId ? 'Зберегти зміни' : 'Створити атрибут'}
                    </button>
                    {editingId && (
                        <button type="button" className="adm-btn" onClick={startCreate}>
                            Скасувати
                        </button>
                    )}
                </div>
            </form>

            {attributes.length === 0 ? (
                <div className="adm-card">Атрибутів ще немає.</div>
            ) : (
                attributes.map((attr) => (
                    <div key={attr.id} className="adm-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            <div>
                                <strong>{attr.name}</strong>{' '}
                                <small style={{ color: '#6b7280' }}>({attr.slug})</small>{' '}
                                <span className={`adm-badge ${attr.is_filterable ? 'adm-badge--active' : 'adm-badge--inactive'}`}>
                                    {attr.is_filterable ? 'У фільтрі' : 'Прихований'}
                                </span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button type="button" className="adm-btn adm-btn--sm" onClick={() => startEdit(attr)}>
                                    Редагувати
                                </button>
                                <button
                                    type="button"
                                    className="adm-btn adm-btn--danger adm-btn--sm"
                                    onClick={() => handleDeleteAttr(attr)}
                                >
                                    Видалити
                                </button>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => handleAddValue(e, attr.id)}
                            style={{ display: 'flex', gap: '8px', marginTop: '14px', maxWidth: '460px' }}
                        >
                            <input
                                type="text"
                                className="adm-input"
                                placeholder="Нове значення (напр. Чорний, Метал)"
                                value={valueInputs[attr.id] || ''}
                                onChange={(e) =>
                                    setValueInputs((prev) => ({ ...prev, [attr.id]: e.target.value }))
                                }
                            />
                            <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm">
                                Додати
                            </button>
                        </form>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                            {(attr.values || []).length === 0 ? (
                                <span style={{ color: '#6b7280', fontSize: '13px' }}>Значень поки немає.</span>
                            ) : (
                                attr.values.map((val) => (
                                    <span
                                        key={val.id}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '4px 10px',
                                            borderRadius: '999px',
                                            background: '#f3f4f6',
                                            fontSize: '13px',
                                        }}
                                    >
                                        {val.value} ({val.products_count})
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteValue(val.id)}
                                            style={{
                                                border: 'none',
                                                background: 'transparent',
                                                color: '#dc2626',
                                                cursor: 'pointer',
                                                padding: 0,
                                                fontWeight: 700,
                                            }}
                                            aria-label="Видалити значення"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))
                            )}
                        </div>
                    </div>
                ))
            )}
        </AdminLayout>
    );
}