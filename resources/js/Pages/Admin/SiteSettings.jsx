import { useEffect, useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const styles = {
    wrap: { maxWidth: 1140, margin: '0 auto', padding: '16px 0 40px', display: 'flex', flexDirection: 'column', gap: 18 },
    card: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 },
    headRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
    h2: { margin: 0, fontSize: 18, fontWeight: 700, color: '#0f172a' },
    grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 },
    field: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: '#334155', fontWeight: 600 },
    input: { width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: 7, padding: '8px 10px', fontSize: 14, fontWeight: 400, color: '#0f172a', background: '#fff' },
    textarea: { width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: 7, padding: '8px 10px', fontSize: 14, fontWeight: 400, color: '#0f172a', background: '#fff', minHeight: 84, resize: 'vertical' },
    box: { border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 10 },
    row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
    childRow: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginLeft: 18, paddingLeft: 12, borderLeft: '2px solid #cbd5e1' },
    btn: { border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', borderRadius: 7, padding: '7px 12px', fontSize: 13, cursor: 'pointer' },
    btnDanger: { border: '1px solid #fecaca', background: '#fff', color: '#dc2626', borderRadius: 7, padding: '7px 10px', fontSize: 13, cursor: 'pointer' },
    btnPrimary: { border: 'none', background: '#153155', color: '#fff', borderRadius: 8, padding: '11px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
    hint: { fontSize: 13, color: '#64748b' },
    okBox: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: 8, padding: 12, fontSize: 13 },
    errorBox: { background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, padding: 12, fontSize: 13 },
};

function resolveUpdateUrl() {
    try {
        if (typeof route === 'function') {
            return route('admin.site-settings.update');
        }
    } catch (_) {
        // fallback below
    }
    return '/admin/site-settings';
}

function detectLinkType(url, explicitType) {
    const allowed = ['pages', 'categories', 'products', 'blog_categories', 'posts'];
    if (explicitType && allowed.includes(explicitType)) {
        return explicitType;
    }
    const u = String(url || '');
    if (u.startsWith('/blog/category/')) return 'blog_categories';
    if (u.startsWith('/blog/')) return 'posts';
    if (u.startsWith('/product/')) return 'products';
    if (u.startsWith('/catalog/')) return 'categories';
    return 'pages';
}

function ensureTwoFooterColumns(menu) {
    const base = Array.isArray(menu) ? menu.slice(0, 2) : [];
    while (base.length < 2) {
        base.push({ title: '', items: [] });
    }
    return base.map((col) => ({
        title: col?.title || '',
        items: (Array.isArray(col?.items) ? col.items : []).map((item) => ({
            ...item,
            type: detectLinkType(item?.url, item?.type),
        })),
    }));
}

function normalizeHeaderMenuForForm(menu) {
    return (Array.isArray(menu) ? menu : []).map((item) => ({
        ...item,
        type: detectLinkType(item?.url, item?.type),
        children: (Array.isArray(item?.children) ? item.children : []).map((child) => ({
            ...child,
            type: detectLinkType(child?.url, child?.type),
        })),
    }));
}

function buildSources(menuSources, pagesRegistry) {
    const basePages = Array.isArray(menuSources?.pages) && menuSources.pages.length
        ? menuSources.pages
        : [{ label: 'Головна сторінка', url: '/' }];

    const regPages = (Array.isArray(pagesRegistry) ? pagesRegistry : [])
        .filter((p) => p?.title || p?.url)
        .map((p) => ({ label: p.title || p.url, url: p.url || '' }));

    const seen = new Set();
    const pages = [];
    for (const item of [...basePages, ...regPages]) {
        if (!item?.url || seen.has(item.url)) continue;
        seen.add(item.url);
        pages.push(item);
    }

    return {
        pages,
        categories: Array.isArray(menuSources?.categories) ? menuSources.categories : [],
        products: Array.isArray(menuSources?.products) ? menuSources.products : [],
        blog_categories: Array.isArray(menuSources?.blog_categories) ? menuSources.blog_categories : [],
        posts: Array.isArray(menuSources?.posts) ? menuSources.posts : [],
    };
}

function LinkPicker({ valueType, valueUrl, valueLabel, sources, onPick }) {
    const [sourceType, setSourceType] = useState(() => detectLinkType(valueUrl, valueType));

    useEffect(() => {
        setSourceType(detectLinkType(valueUrl, valueType));
    }, [valueType, valueUrl]);

    const options = sources[sourceType] || [];

    return (
        <div style={styles.row}>
            <select
                value={sourceType}
                onChange={(e) => {
                    const nextType = e.target.value;
                    setSourceType(nextType);
                    onPick({ type: nextType, url: valueUrl, label: valueLabel });
                }}
                style={{ ...styles.input, width: 170, flex: '0 0 auto' }}
            >
                <option value="pages">Сторінки</option>
                <option value="categories">Категорії</option>
                <option value="products">Товари</option>
                <option value="blog_categories">Категорії блогу</option>
                <option value="posts">Статті блогу</option>
            </select>

            <select
                value=""
                onChange={(e) => {
                    const selectedUrl = e.target.value;
                    if (!selectedUrl) return;
                    const found = options.find((opt) => opt.url === selectedUrl);
                    onPick({
                        type: sourceType,
                        url: selectedUrl,
                        label: !valueLabel && found ? found.label : valueLabel,
                    });
                }}
                style={{ ...styles.input, width: 220, flex: '0 1 240px' }}
            >
                <option value="">
                    {options.length ? 'Обрати зі списку...' : 'Список порожній'}
                </option>
                {options.map((opt, idx) => (
                    <option key={`${sourceType}-${idx}`} value={opt.url}>
                        {opt.label} ({opt.url})
                    </option>
                ))}
            </select>

            <input
                type="text"
                value={valueUrl || ''}
                onChange={(e) => {
                    const nextUrl = e.target.value;
                    const nextType = detectLinkType(nextUrl, sourceType);
                    onPick({ type: nextType, url: nextUrl, label: valueLabel });
                }}
                placeholder="Свій URL (/catalog, https://...)"
                style={{ ...styles.input, flex: '1 1 180px' }}
            />
        </div>
    );
}

function MenuBuilder({ title, menu, sources, onAdd, onRemove, onUpdate, onAddChild, onUpdateChild, onRemoveChild, supportChildren = true }) {
    return (
        <section style={styles.card}>
            <div style={styles.headRow}>
                <h2 style={styles.h2}>{title}</h2>
                <button type="button" onClick={onAdd} style={styles.btn}>+ Додати пункт</button>
            </div>

            {menu.length === 0 && (
                <div style={styles.hint}>Пунктів ще немає. Натисніть «+ Додати пункт».</div>
            )}

            {menu.map((item, idx) => (
                <div key={`m-${idx}`} style={styles.box}>
                    <div style={styles.row}>
                        <input
                            type="text"
                            value={item.label || ''}
                            onChange={(e) => onUpdate(idx, { label: e.target.value })}
                            placeholder="Назва пункту"
                            style={{ ...styles.input, width: 220, flex: '0 1 240px' }}
                        />
                        <div style={{ flex: '1 1 360px' }}>
                            <LinkPicker
                                valueType={item.type}
                                valueUrl={item.url || ''}
                                valueLabel={item.label || ''}
                                sources={sources}
                                onPick={({ type, url, label }) => onUpdate(idx, { type, url, label })}
                            />
                        </div>
                        {supportChildren && (
                            <button type="button" onClick={() => onAddChild(idx)} style={styles.btn}>+ Підпункт</button>
                        )}
                        <button type="button" onClick={() => onRemove(idx)} style={styles.btnDanger}>Видалити</button>
                    </div>

                    {supportChildren && (item.children || []).map((child, cIdx) => (
                        <div key={`mc-${idx}-${cIdx}`} style={styles.childRow}>
                            <input
                                type="text"
                                value={child.label || ''}
                                onChange={(e) => onUpdateChild(idx, cIdx, { label: e.target.value })}
                                placeholder="Назва підпункту"
                                style={{ ...styles.input, width: 200, flex: '0 1 220px' }}
                            />
                            <div style={{ flex: '1 1 340px' }}>
                                <LinkPicker
                                    valueType={child.type}
                                    valueUrl={child.url || ''}
                                    valueLabel={child.label || ''}
                                    sources={sources}
                                    onPick={({ type, url, label }) => onUpdateChild(idx, cIdx, { type, url, label })}
                                />
                            </div>
                            <button type="button" onClick={() => onRemoveChild(idx, cIdx)} style={styles.btnDanger}>×</button>
                        </div>
                    ))}
                </div>
            ))}
        </section>
    );
}

export default function SiteSettings({ settings = {}, menuSources = {} }) {
    const pageProps = usePage().props || {};
    const errors = pageProps.errors || {};
    const flashStatus = pageProps.flash?.status || pageProps.status || '';
    const [submitError, setSubmitError] = useState('');
    const [savedNotice, setSavedNotice] = useState('');

    const form = useForm({
        header_logo: settings.header_logo || '',
        header_cta_text: settings.header_cta_text || '',
        header_cta_url: settings.header_cta_url || '',
        header_search_placeholder: settings.header_search_placeholder || '',
        header_menu: normalizeHeaderMenuForForm(settings.header_menu),
        footer_logo: settings.footer_logo || '',
        footer_phone: settings.footer_phone || '',
        footer_contact_title: settings.footer_contact_title || '',
        footer_contact_text: settings.footer_contact_text || '',
        footer_contact_button_text: settings.footer_contact_button_text || '',
        footer_contact_button_url: settings.footer_contact_button_url || '',
        footer_menu: ensureTwoFooterColumns(settings.footer_menu),
        pages_registry: Array.isArray(settings.pages_registry) ? settings.pages_registry : [],
        socials: Array.isArray(settings.socials) ? settings.socials : [],
    });

    const sources = buildSources(menuSources, form.data.pages_registry);

    const addHeaderItem = () => {
        form.setData('header_menu', [...form.data.header_menu, { label: '', url: '', type: 'pages', children: [] }]);
    };

    const removeHeaderItem = (idx) => {
        form.setData('header_menu', form.data.header_menu.filter((_, i) => i !== idx));
    };

    const updateHeaderItem = (idx, patch) => {
        form.setData(
            'header_menu',
            form.data.header_menu.map((item, i) => (i === idx ? { ...item, ...patch } : item))
        );
    };

    const addHeaderChild = (idx) => {
        form.setData(
            'header_menu',
            form.data.header_menu.map((item, i) => {
                if (i !== idx) return item;
                const children = Array.isArray(item.children) ? item.children : [];
                return { ...item, children: [...children, { label: '', url: '', type: 'pages' }] };
            })
        );
    };

    const updateHeaderChild = (parentIdx, childIdx, patch) => {
        form.setData(
            'header_menu',
            form.data.header_menu.map((item, i) => {
                if (i !== parentIdx) return item;
                const children = (item.children || []).map((child, ci) =>
                    ci === childIdx ? { ...child, ...patch } : child
                );
                return { ...item, children };
            })
        );
    };

    const removeHeaderChild = (parentIdx, childIdx) => {
        form.setData(
            'header_menu',
            form.data.header_menu.map((item, i) => {
                if (i !== parentIdx) return item;
                return { ...item, children: (item.children || []).filter((_, ci) => ci !== childIdx) };
            })
        );
    };

    const footerColumns = ensureTwoFooterColumns(form.data.footer_menu);

    const updateFooterColumnTitle = (colIdx, title) => {
        form.setData(
            'footer_menu',
            ensureTwoFooterColumns(form.data.footer_menu).map((col, i) =>
                i === colIdx ? { ...col, title } : col
            )
        );
    };

    const addFooterLink = (colIdx) => {
        form.setData(
            'footer_menu',
            ensureTwoFooterColumns(form.data.footer_menu).map((col, i) =>
                i === colIdx ? { ...col, items: [...(col.items || []), { label: '', url: '', type: 'pages' }] } : col
            )
        );
    };

    const updateFooterLink = (colIdx, linkIdx, patch) => {
        form.setData(
            'footer_menu',
            ensureTwoFooterColumns(form.data.footer_menu).map((col, i) => {
                if (i !== colIdx) return col;
                const items = (col.items || []).map((link, li) =>
                    li === linkIdx ? { ...link, ...patch } : link
                );
                return { ...col, items };
            })
        );
    };

    const removeFooterLink = (colIdx, linkIdx) => {
        form.setData(
            'footer_menu',
            ensureTwoFooterColumns(form.data.footer_menu).map((col, i) => {
                if (i !== colIdx) return col;
                return { ...col, items: (col.items || []).filter((_, li) => li !== linkIdx) };
            })
        );
    };

    const addSocial = () => {
        form.setData('socials', [...form.data.socials, { label: '', url: '', icon: 'custom' }]);
    };

    const updateSocial = (idx, patch) => {
        form.setData(
            'socials',
            form.data.socials.map((s, i) => (i === idx ? { ...s, ...patch } : s))
        );
    };

    const removeSocial = (idx) => {
        form.setData('socials', form.data.socials.filter((_, i) => i !== idx));
    };

    const submit = (e) => {
        e.preventDefault();
        setSubmitError('');
        setSavedNotice('');

        const url = resolveUpdateUrl();

        form.put(url, {
            preserveScroll: true,
            onSuccess: () => {
                setSavedNotice('Збережено.');
            },
            onError: (errs) => {
                const firstMsg = errs && typeof errs === 'object' ? Object.values(errs)[0] : '';
                setSubmitError(firstMsg || 'Помилка збереження. Перевірте DevTools -> Network / Console.');
            },
        });
    };

    return (
        <AdminLayout title="Налаштування сайту">
            <form onSubmit={submit} style={styles.wrap}>
                <section style={styles.card}>
                    <h2 style={styles.h2}>Хедер</h2>
                    <div style={styles.grid2}>
                        <label style={styles.field}>
                            Логотип хедера
                            <input type="text" value={form.data.header_logo} onChange={(e) => form.setData('header_logo', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            Плейсхолдер пошуку
                            <input type="text" value={form.data.header_search_placeholder} onChange={(e) => form.setData('header_search_placeholder', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            Текст кнопки
                            <input type="text" value={form.data.header_cta_text} onChange={(e) => form.setData('header_cta_text', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            URL кнопки
                            <input type="text" value={form.data.header_cta_url} onChange={(e) => form.setData('header_cta_url', e.target.value)} style={styles.input} />
                        </label>
                    </div>
                </section>

                <MenuBuilder
                    title="Меню хедера"
                    menu={form.data.header_menu}
                    sources={sources}
                    onAdd={addHeaderItem}
                    onRemove={removeHeaderItem}
                    onUpdate={updateHeaderItem}
                    onAddChild={addHeaderChild}
                    onUpdateChild={updateHeaderChild}
                    onRemoveChild={removeHeaderChild}
                    supportChildren={true}
                />

                <section style={styles.card}>
                    <h2 style={styles.h2}>Футер та контакти</h2>
                    <div style={styles.grid2}>
                        <label style={styles.field}>
                            Логотип футера
                            <input type="text" value={form.data.footer_logo} onChange={(e) => form.setData('footer_logo', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            Телефон
                            <input type="text" value={form.data.footer_phone} onChange={(e) => form.setData('footer_phone', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            Заголовок блоку контактів
                            <input type="text" value={form.data.footer_contact_title} onChange={(e) => form.setData('footer_contact_title', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            Текст кнопки
                            <input type="text" value={form.data.footer_contact_button_text} onChange={(e) => form.setData('footer_contact_button_text', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            URL кнопки
                            <input type="text" value={form.data.footer_contact_button_url} onChange={(e) => form.setData('footer_contact_button_url', e.target.value)} style={styles.input} />
                        </label>
                        <label style={styles.field}>
                            Текст блоку контактів
                            <textarea value={form.data.footer_contact_text} onChange={(e) => form.setData('footer_contact_text', e.target.value)} style={styles.textarea} />
                        </label>
                    </div>
                </section>

                <section style={styles.card}>
                    <h2 style={styles.h2}>Меню футера (2 меню)</h2>
                    <div style={styles.grid2}>
                        {footerColumns.map((col, colIdx) => (
                            <div key={`fm-${colIdx}`} style={styles.box}>
                                <div style={styles.row}>
                                    <label style={{ ...styles.field, flex: 1 }}>
                                        Меню {colIdx + 1} — заголовок
                                        <input
                                            type="text"
                                            value={col.title || ''}
                                            onChange={(e) => updateFooterColumnTitle(colIdx, e.target.value)}
                                            style={styles.input}
                                        />
                                    </label>
                                    <button type="button" onClick={() => addFooterLink(colIdx)} style={{ ...styles.btn, marginTop: 20 }}>
                                        + Додати пункт
                                    </button>
                                </div>

                                {(col.items || []).map((link, linkIdx) => (
                                    <div key={`fml-${colIdx}-${linkIdx}`} style={{ ...styles.box, background: '#fff' }}>
                                        <div style={styles.row}>
                                            <input
                                                type="text"
                                                value={link.label || ''}
                                                onChange={(e) => updateFooterLink(colIdx, linkIdx, { label: e.target.value })}
                                                placeholder="Назва пункту"
                                                style={{ ...styles.input, flex: 1 }}
                                            />
                                            <button type="button" onClick={() => removeFooterLink(colIdx, linkIdx)} style={styles.btnDanger}>×</button>
                                        </div>
                                        <LinkPicker
                                            valueType={link.type}
                                            valueUrl={link.url || ''}
                                            valueLabel={link.label || ''}
                                            sources={sources}
                                            onPick={({ type, url, label }) => updateFooterLink(colIdx, linkIdx, { type, url, label })}
                                        />
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </section>

                <section style={styles.card}>
                    <div style={styles.headRow}>
                        <h2 style={styles.h2}>Соцмережі (повторювач)</h2>
                        <button type="button" onClick={addSocial} style={styles.btn}>+ Додати соцмережу</button>
                    </div>

                    {form.data.socials.length === 0 && (
                        <div style={styles.hint}>Додайте соцмережі — можна вказати текст/назву, іконку та посилання.</div>
                    )}

                    {form.data.socials.map((soc, idx) => (
                        <div key={`soc-${idx}`} style={styles.box}>
                            <div style={styles.row}>
                                <select
                                    value={soc.icon || 'custom'}
                                    onChange={(e) => updateSocial(idx, { icon: e.target.value })}
                                    style={{ ...styles.input, width: 150, flex: '0 0 auto' }}
                                >
                                    <option value="facebook">Facebook</option>
                                    <option value="instagram">Instagram</option>
                                    <option value="pinterest">Pinterest</option>
                                    <option value="tiktok">TikTok</option>
                                    <option value="custom">Своя / текст</option>
                                </select>
                                <input
                                    type="text"
                                    value={soc.label || ''}
                                    onChange={(e) => updateSocial(idx, { label: e.target.value })}
                                    placeholder="Текст / назва (напр. Telegram)"
                                    style={{ ...styles.input, flex: '1 1 200px' }}
                                />
                                <input
                                    type="text"
                                    value={soc.url || ''}
                                    onChange={(e) => updateSocial(idx, { url: e.target.value })}
                                    placeholder="Посилання (https://...)"
                                    style={{ ...styles.input, flex: '1 1 260px' }}
                                />
                                <button type="button" onClick={() => removeSocial(idx)} style={styles.btnDanger}>Видалити</button>
                            </div>
                        </div>
                    ))}
                </section>

                {(savedNotice || flashStatus) && (
                    <div style={styles.okBox}>{savedNotice || flashStatus}</div>
                )}

                {(submitError || Object.keys(errors).length > 0) && (
                    <div style={styles.errorBox}>
                        {submitError && <div>{submitError}</div>}
                        {Object.values(errors).map((msg, i) => (
                            <div key={i}>{msg}</div>
                        ))}
                    </div>
                )}

                <div>
                    <button type="submit" disabled={form.processing} style={styles.btnPrimary}>
                        {form.processing ? 'Збереження...' : 'Зберегти налаштування'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}