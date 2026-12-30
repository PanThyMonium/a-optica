import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const formatOptionsForTextarea = (options) => {
    if (!Array.isArray(options) || options.length === 0) {
        return '';
    }

    return options
        .map((opt) => {
            if (typeof opt === 'string') {
                return opt;
            }
            return opt?.label ?? opt?.value ?? '';
        })
        .map((val) => String(val).trim())
        .filter(Boolean)
        .join('\n');
};

const emptyForm = {
    category_id: '',
    title: '',
    slug: '',
    price: '',
    stock: '0',
    description: '',
    characteristics: '',
    optionsText: '',
    tag_ids: [],
    attribute_value_ids: [],
    existingImages: [],
    uploadedImages: [],
    is_active: true,
};

export default function ProductsIndex({ products = [], categories = [], tags = [], attributes = [] }) {
    const [editingId, setEditingId] = useState(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const { data, setData, processing, errors, clearErrors } = useForm(emptyForm);

    const startCreate = () => {
        setEditingId(null);
        clearErrors();
        setFileInputKey((k) => k + 1);
        setData({
            ...emptyForm,
            tag_ids: [],
            attribute_value_ids: [],
            existingImages: [],
            uploadedImages: [],
        });
    };

    const startEdit = (product) => {
        setEditingId(product.id);
        clearErrors();
        setFileInputKey((k) => k + 1);
        setData({
            category_id: product.category_id ?? '',
            title: product.title ?? '',
            slug: product.slug ?? '',
            price: product.price ?? '',
            stock: String(product.stock ?? 0),
            description: product.description ?? '',
            characteristics: product.characteristics ?? '',
            optionsText: formatOptionsForTextarea(product.options),
            tag_ids: Array.isArray(product.tag_ids) ? [...product.tag_ids] : [],
            attribute_value_ids: Array.isArray(product.attribute_value_ids)
                ? [...product.attribute_value_ids]
                : [],
            existingImages: Array.isArray(product.images) ? [...product.images] : [],
            uploadedImages: [],
            is_active: Boolean(product.is_active),
        });
    };

    const toggleTag = (tagId) => {
        const current = Array.isArray(data.tag_ids) ? data.tag_ids : [];
        const exists = current.includes(tagId);
        setData(
            'tag_ids',
            exists ? current.filter((id) => id !== tagId) : [...current, tagId]
        );
    };

    const toggleAttributeValue = (valId) => {
        const current = Array.isArray(data.attribute_value_ids) ? data.attribute_value_ids : [];
        const exists = current.includes(valId);
        setData(
            'attribute_value_ids',
            exists ? current.filter((id) => id !== valId) : [...current, valId]
        );
    };

    const removeExistingImage = (imgUrl) => {
        setData(
            'existingImages',
            (data.existingImages || []).filter((item) => item !== imgUrl)
        );
    };

    const handleFileChange = (e) => {
        const files = e.target.files ? Array.from(e.target.files) : [];
        setData('uploadedImages', files);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        if (data.category_id !== '' && data.category_id !== null) {
            formData.append('category_id', String(data.category_id));
        }
        formData.append('title', data.title);
        if (data.slug) {
            formData.append('slug', data.slug);
        }
        formData.append('price', String(data.price === '' ? 0 : data.price));
        formData.append('stock', String(Math.max(0, parseInt(data.stock || '0', 10) || 0)));
        formData.append('description', data.description ?? '');
        formData.append('characteristics', data.characteristics ?? '');
        formData.append('options', data.optionsText ?? '');
        formData.append('is_active', data.is_active ? '1' : '0');
        formData.append('existing_images', JSON.stringify(data.existingImages || []));

        (data.tag_ids || []).forEach((tagId) => {
            formData.append('tag_ids[]', String(tagId));
        });

        (data.attribute_value_ids || []).forEach((valId) => {
            formData.append('attribute_value_ids[]', String(valId));
        });

        (data.uploadedImages || []).forEach((file) => {
            formData.append('uploaded_images[]', file);
        });

        if (editingId) {
            formData.append('_method', 'PUT');
            router.post(`/admin/products/${editingId}`, formData, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    startCreate();
                },
            });
        } else {
            router.post('/admin/products', formData, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    startCreate();
                },
            });
        }
    };

    const handleDelete = (product) => {
        if (!window.confirm(`Видалити товар «${product.title}»?`)) {
            return;
        }

        router.delete(`/admin/products/${product.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === product.id) {
                    startCreate();
                }
            },
        });
    };

    return (
        <AdminLayout title="Товари">
            <form onSubmit={handleSubmit} className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування товару #${editingId}` : 'Додати товар'}
                </h2>

                <div className="adm-grid-2">
                    <label className="adm-field">
                        <span>Категорія</span>
                        <select
                            className="adm-select"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value)}
                        >
                            <option value="">— Без категорії —</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.title}
                                </option>
                            ))}
                        </select>
                        {errors.category_id && <span className="adm-error">{errors.category_id}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Назва товару *</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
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
                        />
                        {errors.slug && <span className="adm-error">{errors.slug}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Ціна *</span>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            className="adm-input"
                            value={data.price}
                            onChange={(e) => setData('price', e.target.value)}
                            required
                        />
                        {errors.price && <span className="adm-error">{errors.price}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Кількість на складі *</span>
                        <input
                            type="number"
                            step="1"
                            min="0"
                            className="adm-input"
                            value={data.stock}
                            onChange={(e) => setData('stock', e.target.value)}
                            required
                        />
                        {errors.stock && <span className="adm-error">{errors.stock}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Опис</span>
                        <textarea
                            rows="4"
                            className="adm-textarea"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                        {errors.description && <span className="adm-error">{errors.description}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Характеристики</span>
                        <textarea
                            rows="4"
                            className="adm-textarea"
                            value={data.characteristics}
                            onChange={(e) => setData('characteristics', e.target.value)}
                        />
                        {errors.characteristics && <span className="adm-error">{errors.characteristics}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Опції (кожне значення з нового рядка)</span>
                        <textarea
                            rows="4"
                            className="adm-textarea"
                            value={data.optionsText}
                            onChange={(e) => setData('optionsText', e.target.value)}
                        />
                    </label>

                    <label className="adm-field">
                        <span>Завантажити нові фото</span>
                        <input
                            key={fileInputKey}
                            type="file"
                            className="adm-input"
                            accept="image/*"
                            multiple
                            onChange={handleFileChange}
                        />
                        {errors.uploaded_images && <span className="adm-error">{errors.uploaded_images}</span>}
                    </label>
                </div>

                <div style={{ marginTop: '16px' }}>
                    <div className="adm-field">
                        <span>Теги</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px' }}>
                            {tags.length === 0 ? (
                                <span style={{ color: '#6b7280', fontSize: '13px' }}>
                                    Тегів ще немає — додай їх у вкладці «Теги».
                                </span>
                            ) : (
                                tags.map((tag) => {
                                    const checked = (data.tag_ids || []).includes(tag.id);
                                    return (
                                        <label
                                            key={tag.id}
                                            className="adm-checkbox-label"
                                            style={{ margin: 0, cursor: 'pointer' }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleTag(tag.id)}
                                            />
                                            <span>{tag.name}</span>
                                        </label>
                                    );
                                })
                            )}
                        </div>
                        {errors.tag_ids && <span className="adm-error">{errors.tag_ids}</span>}
                    </div>
                </div>

                <div style={{ marginTop: '16px' }}>
                    <div className="adm-field">
                        <span>Атрибути</span>
                        {attributes.length === 0 ? (
                            <span style={{ color: '#6b7280', fontSize: '13px' }}>
                                Атрибутів ще немає — створи їх у вкладці «Атрибути».
                            </span>
                        ) : (
                            <div className="adm-grid-2" style={{ marginTop: '6px' }}>
                                {attributes.map((attr) => (
                                    <div
                                        key={attr.id}
                                        style={{ padding: '10px', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                                    >
                                        <strong style={{ display: 'block', marginBottom: '6px' }}>{attr.name}</strong>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                            {(attr.values || []).map((val) => {
                                                const checked = (data.attribute_value_ids || []).includes(val.id);
                                                return (
                                                    <label key={val.id} className="adm-checkbox-label" style={{ margin: 0 }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => toggleAttributeValue(val.id)}
                                                        />
                                                        <span>{val.value}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {errors.attribute_value_ids && (
                            <span className="adm-error">{errors.attribute_value_ids}</span>
                        )}
                    </div>
                </div>

                {Array.isArray(data.existingImages) && data.existingImages.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                        <div className="adm-field">
                            <span>Збережені фото товару:</span>
                        </div>
                        <div className="adm-thumbs">
                            {data.existingImages.map((imgUrl, idx) => (
                                <div key={`${imgUrl}-${idx}`} className="adm-thumb-item">
                                    <img src={imgUrl} alt="" />
                                    <button
                                        type="button"
                                        className="adm-btn adm-btn--danger adm-btn--sm"
                                        onClick={() => removeExistingImage(imgUrl)}
                                    >
                                        Прибрати
                                    </button>
                                </div>
                            ))}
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
                        <span>Активний товар</span>
                    </label>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                        {editingId ? 'Зберегти зміни' : 'Створити товар'}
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
                            <th>Фото</th>
                            <th>Назва</th>
                            <th>Категорія</th>
                            <th>Теги</th>
                            <th>Ціна</th>
                            <th>Кількість</th>
                            <th>Статус</th>
                            <th style={{ textAlign: 'right' }}>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                                    Товарів ще немає. Додай перший товар вище.
                                </td>
                            </tr>
                        ) : (
                            products.map((product) => {
                                const firstImage = Array.isArray(product.images) ? product.images[0] : null;
                                const productTags = Array.isArray(product.tags) ? product.tags : [];
                                return (
                                    <tr key={product.id}>
                                        <td>{product.id}</td>
                                        <td>
                                            {firstImage ? (
                                                <img
                                                    src={firstImage}
                                                    alt={product.title}
                                                    style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '4px' }}
                                                />
                                            ) : (
                                                '—'
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 500 }}>{product.title}</div>
                                            <small style={{ color: '#6b7280' }}>/product/{product.slug}</small>
                                        </td>
                                        <td>{product.category_title || '—'}</td>
                                        <td>
                                            {productTags.length > 0
                                                ? productTags.map((t) => t.name).join(', ')
                                                : '—'}
                                        </td>
                                        <td>{product.price}</td>
                                        <td>{product.stock ?? 0}</td>
                                        <td>
                                            <span
                                                className={`adm-badge ${
                                                    product.is_active ? 'adm-badge--active' : 'adm-badge--inactive'
                                                }`}
                                            >
                                                {product.is_active ? 'Активний' : 'Вимкнений'}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                            <button
                                                type="button"
                                                className="adm-btn adm-btn--sm"
                                                onClick={() => startEdit(product)}
                                                style={{ marginRight: '6px' }}
                                            >
                                                Редагувати
                                            </button>
                                            <button
                                                type="button"
                                                className="adm-btn adm-btn--danger adm-btn--sm"
                                                onClick={() => handleDelete(product)}
                                            >
                                                Видалити
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}