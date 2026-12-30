import { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const todayStr = () => new Date().toISOString().slice(0, 10);

const emptyForm = {
    blog_category_id: '',
    tag_ids: [],
    title: '',
    slug: '',
    image: '',
    uploaded_image: null,
    remove_image: false,
    excerpt: '',
    content: '',
    published_at: todayStr(),
    is_active: true,
};

export default function AdminBlogIndex({ posts = [], categories = [], tags = [] }) {
    const { errors: pageErrors = {} } = usePage().props;
    const [editingId, setEditingId] = useState(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [localError, setLocalError] = useState('');

    const { data, setData, errors: formErrors, clearErrors } = useForm(emptyForm);
    const errors = { ...pageErrors, ...formErrors };
    const [submitting, setSubmitting] = useState(false);

    const startCreate = () => {
        setEditingId(null);
        setLocalError('');
        clearErrors();
        setFileInputKey((k) => k + 1);
        setData({
            ...emptyForm,
            tag_ids: [],
            published_at: todayStr(),
        });
    };

    const startEdit = (post) => {
        setEditingId(post.id);
        setLocalError('');
        clearErrors();
        setFileInputKey((k) => k + 1);
        setData({
            blog_category_id: post.blog_category_id ?? '',
            tag_ids: Array.isArray(post.tag_ids) ? [...post.tag_ids] : [],
            title: post.title ?? '',
            slug: post.slug ?? '',
            image: post.image ?? '',
            uploaded_image: null,
            remove_image: false,
            excerpt: post.excerpt ?? '',
            content: post.content ?? '',
            published_at: post.published_at ?? todayStr(),
            is_active: Boolean(post.is_active),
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

    const handleSubmit = (e) => {
        e.preventDefault();
        setLocalError('');

        if (data.uploaded_image && data.uploaded_image.size > 8 * 1024 * 1024) {
            setLocalError('Файл завеликий (максимум 8 МБ). Стисни зображення перед завантаженням.');
            return;
        }

        setSubmitting(true);

        const formData = new FormData();
        if (data.blog_category_id !== '' && data.blog_category_id !== null) {
            formData.append('blog_category_id', String(data.blog_category_id));
        }
        (data.tag_ids || []).forEach((tagId) => {
            formData.append('tag_ids[]', String(tagId));
        });
        formData.append('title', data.title);
        if (data.slug) {
            formData.append('slug', data.slug);
        }
        formData.append('excerpt', data.excerpt ?? '');
        formData.append('content', data.content ?? '');
        formData.append('published_at', data.published_at ?? todayStr());
        formData.append('is_active', data.is_active ? '1' : '0');
        formData.append('remove_image', data.remove_image ? '1' : '0');
        if (data.image) {
            formData.append('image', data.image);
        }
        if (data.uploaded_image) {
            formData.append('uploaded_image', data.uploaded_image);
        }

        const callbacks = {
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
            onSuccess: () => startCreate(),
            onError: (errs) => {
                const first = errs && Object.values(errs)[0];
                if (first) {
                    setLocalError(Array.isArray(first) ? first[0] : String(first));
                }
            },
        };

        if (editingId) {
            formData.append('_method', 'PUT');
            router.post(`/admin/blog/${editingId}`, formData, callbacks);
        } else {
            router.post('/admin/blog', formData, callbacks);
        }
    };

    const handleDelete = (post) => {
        if (!window.confirm(`Видалити статтю «${post.title}»?`)) {
            return;
        }

        router.delete(`/admin/blog/${post.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === post.id) {
                    startCreate();
                }
            },
        });
    };

    return (
        <AdminLayout title="Блог">
            <form onSubmit={handleSubmit} className="adm-card">
                <h2 className="adm-card-title">
                    {editingId ? `Редагування статті #${editingId}` : 'Додати статтю'}
                </h2>

                {localError && (
                    <div className="adm-error" style={{ marginBottom: '12px' }}>
                        {localError}
                    </div>
                )}

                <div className="adm-grid-2">
                    <label className="adm-field">
                        <span>Заголовок статті *</span>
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
                        <span>Категорія блогу</span>
                        <select
                            className="adm-select"
                            value={data.blog_category_id}
                            onChange={(e) => setData('blog_category_id', e.target.value)}
                        >
                            <option value="">— Без категорії —</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        {errors.blog_category_id && <span className="adm-error">{errors.blog_category_id}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Дата публікації</span>
                        <input
                            type="date"
                            className="adm-input"
                            value={data.published_at}
                            onChange={(e) => setData('published_at', e.target.value)}
                        />
                        {errors.published_at && <span className="adm-error">{errors.published_at}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Головне фото (файл)</span>
                        <input
                            key={fileInputKey}
                            type="file"
                            className="adm-input"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                setLocalError('');
                                setData((prev) => ({
                                    ...prev,
                                    uploaded_image: file,
                                    remove_image: file ? false : prev.remove_image,
                                }));
                            }}
                        />
                        {errors.uploaded_image && <span className="adm-error">{errors.uploaded_image}</span>}
                    </label>

                    <label className="adm-field">
                        <span>Або шлях до фото</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.image}
                            onChange={(e) => setData('image', e.target.value)}
                        />
                        {errors.image && <span className="adm-error">{errors.image}</span>}
                    </label>
                </div>

                <div style={{ marginTop: '16px' }}>
                    <div className="adm-field">
                        <span>Теги блогу</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px' }}>
                            {tags.length === 0 ? (
                                <span style={{ color: '#6b7280', fontSize: '13px' }}>Тегів блогу ще немає</span>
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

                {data.image && !data.remove_image && (
                    <div className="adm-thumbs">
                        <div className="adm-thumb-item">
                            <img src={data.image} alt="" />
                            <button
                                type="button"
                                className="adm-btn adm-btn--danger adm-btn--sm"
                                onClick={() => {
                                    setData((prev) => ({
                                        ...prev,
                                        remove_image: true,
                                        image: '',
                                    }));
                                }}
                            >
                                Прибрати
                            </button>
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '16px' }}>
                    <label className="adm-field">
                        <span>Короткий анонс (для списку блогу)</span>
                        <textarea
                            rows="2"
                            className="adm-textarea"
                            value={data.excerpt}
                            onChange={(e) => setData('excerpt', e.target.value)}
                        />
                        {errors.excerpt && <span className="adm-error">{errors.excerpt}</span>}
                    </label>
                </div>

                <div style={{ marginTop: '16px' }}>
                    <label className="adm-field">
                        <span>Текст статті (підтримується HTML: &lt;p&gt;, &lt;ul&gt;, &lt;li&gt;, &lt;strong&gt;)</span>
                        <textarea
                            rows="8"
                            className="adm-textarea"
                            value={data.content}
                            onChange={(e) => setData('content', e.target.value)}
                        />
                        {errors.content && <span className="adm-error">{errors.content}</span>}
                    </label>
                </div>

                <div className="adm-checkbox-row">
                    <label className="adm-checkbox-label">
                        <input
                            type="checkbox"
                            checked={Boolean(data.is_active)}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <span>Опублікована стаття</span>
                    </label>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
                        {editingId ? 'Зберегти зміни' : 'Створити статтю'}
                    </button>
                    {editingId && (
                        <button type="button" className="adm-btn" onClick={startCreate} disabled={submitting}>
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
                            <th>Заголовок</th>
                            <th>Категорія</th>
                            <th>Теги</th>
                            <th>Дата</th>
                            <th>Статус</th>
                            <th style={{ textAlign: 'right' }}>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {posts.length === 0 ? (
                            <tr>
                                <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                                    Статей ще немає. Додай першу статтю вище.
                                </td>
                            </tr>
                        ) : (
                            posts.map((post) => (
                                <tr key={post.id}>
                                    <td>{post.id}</td>
                                    <td>
                                        {post.image ? (
                                            <img
                                                src={post.image}
                                                alt={post.title}
                                                style={{
                                                    width: '64px',
                                                    height: '44px',
                                                    objectFit: 'cover',
                                                    borderRadius: '4px',
                                                }}
                                            />
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{post.title}</div>
                                        <small style={{ color: '#6b7280' }}>/blog/{post.slug}</small>
                                    </td>
                                    <td>{post.category_name || '—'}</td>
                                    <td>
                                        {Array.isArray(post.tags) && post.tags.length > 0
                                            ? post.tags.map((t) => t.name).join(', ')
                                            : '—'}
                                    </td>
                                    <td>{post.published_at || '—'}</td>
                                    <td>
                                        <span
                                            className={`adm-badge ${
                                                post.is_active ? 'adm-badge--active' : 'adm-badge--inactive'
                                            }`}
                                        >
                                            {post.is_active ? 'Активна' : 'Чернетка'}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                        <a
                                            href={`/blog/${post.slug}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="adm-btn adm-btn--sm"
                                            style={{ marginRight: '6px', textDecoration: 'none', display: 'inline-block' }}
                                        >
                                            Переглянути
                                        </a>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--sm"
                                            onClick={() => startEdit(post)}
                                            style={{ marginRight: '6px' }}
                                        >
                                            Редагувати
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--danger adm-btn--sm"
                                            onClick={() => handleDelete(post)}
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