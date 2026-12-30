import { useMemo, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const emptyHeroSlide = () => ({
    photo: '/img/hero-main-slider-photo.webp',
    text: '',
    title: '',
});

const emptyServiceSlide = () => ({
    photo: '/img/services-photo.webp',
    title: '',
    text: '',
    button_text: 'Детальніше про послугу',
    button_url: '',
});

function SearchablePicker({
    label,
    hint,
    items = [],
    selectedIds = [],
    onChange,
    placeholder = 'Пошук...',
    getLabel = (item) => item.name ?? item.title ?? `#${item.id}`,
}) {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);

    const byId = useMemo(() => {
        const map = new Map();
        items.forEach((item) => map.set(Number(item.id), item));
        return map;
    }, [items]);

    const selectedSet = useMemo(() => new Set(selectedIds.map(Number)), [selectedIds]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items
            .filter((item) => {
                const id = Number(item.id);
                if (selectedSet.has(id)) return false;
                if (!q) return true;
                return String(getLabel(item)).toLowerCase().includes(q) || String(id).includes(q);
            })
            .slice(0, 25);
    }, [items, selectedSet, query, getLabel]);

    const addId = (id) => {
        const numId = Number(id);
        if (!numId || selectedSet.has(numId)) return;
        onChange([...selectedIds, numId]);
        setQuery('');
        setOpen(false);
    };

    const removeId = (index) => {
        onChange(selectedIds.filter((_, i) => i !== index));
    };

    const moveId = (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= selectedIds.length) return;
        const next = [...selectedIds];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };

    return (
        <div className="adm-field" style={{ position: 'relative' }}>
            <span>{label}</span>
            {hint && <small style={{ opacity: 0.75 }}>{hint}</small>}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px', marginBottom: '8px' }}>
                {selectedIds.map((id, idx) => {
                    const item = byId.get(Number(id));
                    const title = item ? getLabel(item) : `#${id}`;
                    return (
                        <span
                            key={id}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                border: '1px solid rgba(0,0,0,0.15)',
                                background: '#f5f7fa',
                                fontSize: '13px',
                            }}
                        >
                            <span>{title}</span>
                            <button
                                type="button"
                                onClick={() => moveId(idx, -1)}
                                disabled={idx === 0}
                                title="Вгору"
                                style={{ cursor: 'pointer', border: 'none', background: 'transparent' }}
                            >
                                ↑
                            </button>
                            <button
                                type="button"
                                onClick={() => moveId(idx, 1)}
                                disabled={idx === selectedIds.length - 1}
                                title="Вниз"
                                style={{ cursor: 'pointer', border: 'none', background: 'transparent' }}
                            >
                                ↓
                            </button>
                            <button
                                type="button"
                                onClick={() => removeId(idx)}
                                title="Прибрати"
                                style={{ cursor: 'pointer', border: 'none', background: 'transparent' }}
                            >
                                ×
                            </button>
                        </span>
                    );
                })}
            </div>

            <input
                type="text"
                className="adm-input"
                placeholder={placeholder}
                value={query}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 150)}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(true);
                }}
            />

            {open && (
                <div
                    style={{
                        position: 'absolute',
                        zIndex: 30,
                        left: 0,
                        right: 0,
                        top: '100%',
                        maxHeight: '240px',
                        overflowY: 'auto',
                        background: '#fff',
                        border: '1px solid rgba(0,0,0,0.18)',
                        borderRadius: '6px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        marginTop: '4px',
                    }}
                >
                    {filtered.length === 0 ? (
                        <div style={{ padding: '10px 12px', fontSize: '13px', opacity: 0.7 }}>
                            Нічого не знайдено
                        </div>
                    ) : (
                        filtered.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    addId(item.id);
                                }}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '8px 12px',
                                    border: 'none',
                                    borderBottom: '1px solid rgba(0,0,0,0.06)',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                }}
                            >
                                <span>{getLabel(item)}</span>
                                <span style={{ opacity: 0.55 }}>#{item.id}</span>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default function AdminHomePageIndex({ homePage, tags = [], products = [], posts = [] }) {
    const { data, setData, errors, clearErrors } = useForm({
        hero_slides: Array.isArray(homePage?.hero_slides) && homePage.hero_slides.length > 0
            ? homePage.hero_slides
            : [emptyHeroSlide()],
        favorites_title: homePage?.favorites_title ?? 'Наші фаворити',
        favorite_tag_ids: Array.isArray(homePage?.favorite_tag_ids) ? homePage.favorite_tag_ids : [],
        favorites_button_text: homePage?.favorites_button_text ?? '',
        favorites_button_url: homePage?.favorites_button_url ?? '/catalog',
        subscribe_image_desktop: homePage?.subscribe_image_desktop ?? '/img/section-photo.webp',
        subscribe_image_mobile: homePage?.subscribe_image_mobile ?? '/img/section-photo-mobile.webp',
        subscribe_image_desktop_file: null,
        subscribe_image_mobile_file: null,
        subscribe_title: homePage?.subscribe_title ?? '',
        subscribe_text: homePage?.subscribe_text ?? '',
        subscribe_button_text: homePage?.subscribe_button_text ?? 'Підписатися',
        services_slides: Array.isArray(homePage?.services_slides) && homePage.services_slides.length > 0
            ? homePage.services_slides
            : [emptyServiceSlide()],
        promo_title: homePage?.promo_title ?? 'Акції та спеціальні пропозиції',
        promo_product_ids: Array.isArray(homePage?.promo_product_ids) ? homePage.promo_product_ids : [],
        blog_title: homePage?.blog_title ?? 'Корисні статті та новини',
        blog_post_ids: Array.isArray(homePage?.blog_post_ids) ? homePage.blog_post_ids : [],
        blog_button_text: homePage?.blog_button_text ?? 'Преглянути блог',
        blog_button_url: homePage?.blog_button_url ?? '/blog',
    });

    const [heroFiles, setHeroFiles] = useState({});
    const [servicesFiles, setServicesFiles] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const updateHeroSlide = (index, key, value) => {
        const next = [...(data.hero_slides || [])];
        next[index] = { ...next[index], [key]: value };
        setData('hero_slides', next);
    };

    const addHeroSlide = () => {
        setData('hero_slides', [...(data.hero_slides || []), emptyHeroSlide()]);
    };

    const removeHeroSlide = (index) => {
        const next = (data.hero_slides || []).filter((_, i) => i !== index);
        setData('hero_slides', next.length > 0 ? next : [emptyHeroSlide()]);
    };

    const updateServiceSlide = (index, key, value) => {
        const next = [...(data.services_slides || [])];
        next[index] = { ...next[index], [key]: value };
        setData('services_slides', next);
    };

    const addServiceSlide = () => {
        setData('services_slides', [...(data.services_slides || []), emptyServiceSlide()]);
    };

    const removeServiceSlide = (index) => {
        const next = (data.services_slides || []).filter((_, i) => i !== index);
        setData('services_slides', next.length > 0 ? next : [emptyServiceSlide()]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        clearErrors();
        setSubmitting(true);

        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('hero_slides', JSON.stringify(data.hero_slides || []));
        formData.append('favorites_title', data.favorites_title ?? '');
        formData.append('favorites_button_text', data.favorites_button_text ?? '');
        formData.append('favorites_button_url', data.favorites_button_url ?? '');
        formData.append('subscribe_image_desktop', data.subscribe_image_desktop ?? '');
        formData.append('subscribe_image_mobile', data.subscribe_image_mobile ?? '');
        formData.append('subscribe_title', data.subscribe_title ?? '');
        formData.append('subscribe_text', data.subscribe_text ?? '');
        formData.append('subscribe_button_text', data.subscribe_button_text ?? '');
        formData.append('services_slides', JSON.stringify(data.services_slides || []));
        formData.append('promo_title', data.promo_title ?? '');
        formData.append('blog_title', data.blog_title ?? '');
        formData.append('blog_button_text', data.blog_button_text ?? '');
        formData.append('blog_button_url', data.blog_button_url ?? '');

        (data.favorite_tag_ids || []).forEach((id) => {
            formData.append('favorite_tag_ids[]', String(id));
        });

        (data.promo_product_ids || []).forEach((id) => {
            formData.append('promo_product_ids[]', String(id));
        });

        (data.blog_post_ids || []).forEach((id) => {
            formData.append('blog_post_ids[]', String(id));
        });

        Object.entries(heroFiles).forEach(([idx, file]) => {
            if (file) {
                formData.append(`hero_slide_files[${idx}]`, file);
            }
        });

        Object.entries(servicesFiles).forEach(([idx, file]) => {
            if (file) {
                formData.append(`services_slide_files[${idx}]`, file);
            }
        });

        if (data.subscribe_image_desktop_file) {
            formData.append('subscribe_image_desktop_file', data.subscribe_image_desktop_file);
        }
        if (data.subscribe_image_mobile_file) {
            formData.append('subscribe_image_mobile_file', data.subscribe_image_mobile_file);
        }

        router.post('/admin/home-page', formData, {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
        });
    };

    return (
        <AdminLayout title="Головна сторінка">
            <form onSubmit={handleSubmit}>
                <div className="adm-card">
                    <h2 className="adm-card-title">Hero-слайдер</h2>

                    {(data.hero_slides || []).map((slide, idx) => (
                        <div key={idx} className="adm-card" style={{ marginBottom: '12px' }}>
                            <div className="adm-grid-2">
                                <label className="adm-field">
                                    <span>Малий текст</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.text ?? ''}
                                        onChange={(e) => updateHeroSlide(idx, 'text', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Заголовок</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.title ?? ''}
                                        onChange={(e) => updateHeroSlide(idx, 'title', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Шлях до фото</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.photo ?? ''}
                                        onChange={(e) => updateHeroSlide(idx, 'photo', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Завантажити нове фото</span>
                                    <input
                                        type="file"
                                        className="adm-input"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] ?? null;
                                            setHeroFiles((prev) => ({ ...prev, [idx]: file }));
                                        }}
                                    />
                                </label>
                            </div>

                            <div className="adm-actions">
                                <button
                                    type="button"
                                    className="adm-btn adm-btn--danger adm-btn--sm"
                                    onClick={() => removeHeroSlide(idx)}
                                >
                                    Видалити слайд
                                </button>
                            </div>
                        </div>
                    ))}

                    <button type="button" className="adm-btn" onClick={addHeroSlide}>
                        + Додати слайд
                    </button>
                </div>

                <div className="adm-card">
                    <h2 className="adm-card-title">Наші фаворити</h2>

                    <div className="adm-grid-2">
                        <label className="adm-field">
                            <span>Заголовок секції</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.favorites_title}
                                onChange={(e) => setData('favorites_title', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Текст кнопки</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.favorites_button_text}
                                onChange={(e) => setData('favorites_button_text', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Посилання кнопки</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.favorites_button_url}
                                onChange={(e) => setData('favorites_button_url', e.target.value)}
                            />
                        </label>

                        <SearchablePicker
                            label="Теги для вкладок"
                            hint="Якщо нічого не обрано — беруться всі теги. Порядок чіпсів = порядок вкладок."
                            items={tags}
                            selectedIds={data.favorite_tag_ids || []}
                            onChange={(ids) => setData('favorite_tag_ids', ids)}
                            placeholder="Пошук тегу..."
                            getLabel={(tag) => tag.name}
                        />
                    </div>
                </div>

                <div className="adm-card">
                    <h2 className="adm-card-title">Секція банера та підписки</h2>

                    <div className="adm-grid-2">
                        <label className="adm-field">
                            <span>Заголовок</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.subscribe_title}
                                onChange={(e) => setData('subscribe_title', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Текст кнопки</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.subscribe_button_text}
                                onChange={(e) => setData('subscribe_button_text', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Фото (десктоп) — шлях</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.subscribe_image_desktop}
                                onChange={(e) => setData('subscribe_image_desktop', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Фото (десктоп) — файл</span>
                            <input
                                type="file"
                                className="adm-input"
                                accept="image/*"
                                onChange={(e) => setData('subscribe_image_desktop_file', e.target.files?.[0] ?? null)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Фото (мобілка) — шлях</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.subscribe_image_mobile}
                                onChange={(e) => setData('subscribe_image_mobile', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Фото (мобілка) — файл</span>
                            <input
                                type="file"
                                className="adm-input"
                                accept="image/*"
                                onChange={(e) => setData('subscribe_image_mobile_file', e.target.files?.[0] ?? null)}
                            />
                        </label>
                    </div>

                    <div style={{ marginTop: '12px' }}>
                        <label className="adm-field">
                            <span>Текст підписки</span>
                            <textarea
                                rows="2"
                                className="adm-textarea"
                                value={data.subscribe_text}
                                onChange={(e) => setData('subscribe_text', e.target.value)}
                            />
                        </label>
                    </div>
                </div>

                <div className="adm-card">
                    <h2 className="adm-card-title">Слайдер послуг</h2>

                    {(data.services_slides || []).map((slide, idx) => (
                        <div key={idx} className="adm-card" style={{ marginBottom: '12px' }}>
                            <div className="adm-grid-2">
                                <label className="adm-field">
                                    <span>Заголовок</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.title ?? ''}
                                        onChange={(e) => updateServiceSlide(idx, 'title', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Текст кнопки</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.button_text ?? ''}
                                        onChange={(e) => updateServiceSlide(idx, 'button_text', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Посилання кнопки</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.button_url ?? ''}
                                        onChange={(e) => updateServiceSlide(idx, 'button_url', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Шлях до фото</span>
                                    <input
                                        type="text"
                                        className="adm-input"
                                        value={slide.photo ?? ''}
                                        onChange={(e) => updateServiceSlide(idx, 'photo', e.target.value)}
                                    />
                                </label>

                                <label className="adm-field">
                                    <span>Завантажити нове фото</span>
                                    <input
                                        type="file"
                                        className="adm-input"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] ?? null;
                                            setServicesFiles((prev) => ({ ...prev, [idx]: file }));
                                        }}
                                    />
                                </label>
                            </div>

                            <div style={{ marginTop: '12px' }}>
                                <label className="adm-field">
                                    <span>Опис послуги</span>
                                    <textarea
                                        rows="3"
                                        className="adm-textarea"
                                        value={slide.text ?? ''}
                                        onChange={(e) => updateServiceSlide(idx, 'text', e.target.value)}
                                    />
                                </label>
                            </div>

                            <div className="adm-actions">
                                <button
                                    type="button"
                                    className="adm-btn adm-btn--danger adm-btn--sm"
                                    onClick={() => removeServiceSlide(idx)}
                                >
                                    Видалити послугу
                                </button>
                            </div>
                        </div>
                    ))}

                    <button type="button" className="adm-btn" onClick={addServiceSlide}>
                        + Додати слайд послуги
                    </button>
                </div>

                <div className="adm-card">
                    <h2 className="adm-card-title">Акції та спеціальні пропозиції</h2>

                    <label className="adm-field">
                        <span>Заголовок секції</span>
                        <input
                            type="text"
                            className="adm-input"
                            value={data.promo_title}
                            onChange={(e) => setData('promo_title', e.target.value)}
                        />
                    </label>

                    <div style={{ marginTop: '12px' }}>
                        <SearchablePicker
                            label="Товари в акції"
                            hint="Якщо нічого не обрано — показуються останні активні товари. Порядок чіпсів = порядок у слайдері."
                            items={products}
                            selectedIds={data.promo_product_ids || []}
                            onChange={(ids) => setData('promo_product_ids', ids)}
                            placeholder="Пошук товару за назвою або ID..."
                            getLabel={(product) => product.title}
                        />
                    </div>
                </div>

                <div className="adm-card">
                    <h2 className="adm-card-title">Блок «Корисні статті та новини»</h2>

                    <div className="adm-grid-2">
                        <label className="adm-field">
                            <span>Заголовок секції</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.blog_title}
                                onChange={(e) => setData('blog_title', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Текст кнопки</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.blog_button_text}
                                onChange={(e) => setData('blog_button_text', e.target.value)}
                            />
                        </label>

                        <label className="adm-field">
                            <span>Посилання кнопки</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.blog_button_url}
                                onChange={(e) => setData('blog_button_url', e.target.value)}
                            />
                        </label>

                        <SearchablePicker
                            label="Статті для виводу"
                            hint="Якщо нічого не обрано — показуються останні 4 опубліковані статті."
                            items={posts}
                            selectedIds={data.blog_post_ids || []}
                            onChange={(ids) => setData('blog_post_ids', ids)}
                            placeholder="Пошук статті за назвою або ID..."
                            getLabel={(post) => post.title}
                        />
                    </div>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
                        Зберегти головну сторінку
                    </button>
                </div>

                {Object.keys(errors).length > 0 && (
                    <div style={{ marginTop: '12px' }}>
                        {Object.values(errors).map((err, i) => (
                            <div key={i} className="adm-error">
                                {err}
                            </div>
                        ))}
                    </div>
                )}
            </form>
        </AdminLayout>
    );
}