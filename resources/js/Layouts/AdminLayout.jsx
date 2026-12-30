import { Head, Link, usePage } from '@inertiajs/react';

const navGroups = [
    {
        key: 'settings',
        label: 'Налаштування сайту',
        href: '/admin/site-settings',
        match: ['/admin/site-settings'],
        items: [],
    },
    {
        key: 'products',
        label: 'Товари',
        href: '/admin/products',
        match: ['/admin/products', '/admin/categories', '/admin/tags', '/admin/attributes'],
        items: [
            { href: '/admin/products', label: 'Товари' },
            { href: '/admin/categories', label: 'Категорії' },
            { href: '/admin/tags', label: 'Теги' },
            { href: '/admin/attributes', label: 'Атрибути' },
        ],
    },
    {
        key: 'blog',
        label: 'Блог',
        href: '/admin/blog',
        match: ['/admin/blog', '/admin/blog-categories', '/admin/blog-tags'],
        items: [
            { href: '/admin/blog', label: 'Блог' },
            { href: '/admin/blog-categories', label: 'Категорії блогу' },
            { href: '/admin/blog-tags', label: 'Теги блогу' },
        ],
    },
    {
        key: 'pages',
        label: 'Сторінки',
        href: '/admin/home-page',
        match: ['/admin/home-page', '/admin/about-page', '/admin/contacts', '/admin/error-page'],
        items: [
            { href: '/admin/home-page', label: 'Головна сторінка' },
            { href: '/admin/about-page', label: 'Про нас' },
            { href: '/admin/contacts', label: 'Контакти' },
            { href: '/admin/error-page', label: '404' },
        ],
    },
    {
        key: 'users',
        label: 'Користувачі',
        href: '/admin/users',
        match: ['/admin/users'],
        items: [],
    },
];

function isPathMatch(url, prefixes) {
    const path = (url || '').split('?')[0].replace(/\/+$/, '') || '/';
    return prefixes.some((prefix) => {
        const clean = prefix.replace(/\/+$/, '') || '/';
        return path === clean || path.startsWith(clean + '/');
    });
}

export default function AdminLayout({ title = 'Адмінка', children }) {
    const { url, props } = usePage();
    const flashSuccess = props.flash?.success;

    const activeGroup =
        navGroups.find((group) => isPathMatch(url, group.match)) || navGroups[0];

    return (
        <>
            <Head title={`${title} — Адмінка`} />

            <style>{`
                .adm-wrap {
                    min-height: 100vh;
                    background: #f4f6f9;
                    color: #1f2937;
                    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                }
                .adm-header {
                    position: sticky;
                    top: 0;
                    z-index: 20;
                    background: #ffffff;
                    border-bottom: 1px solid #e5e7eb;
                    padding: 12px 24px;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                }
                .adm-nav {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 8px;
                }
                .adm-brand {
                    font-weight: 700;
                    font-size: 16px;
                    margin-right: 10px;
                    color: #111827;
                }
                .adm-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 7px 14px;
                    border-radius: 6px;
                    text-decoration: none;
                    font-size: 14px;
                    font-weight: 500;
                    color: #374151;
                    background: #f3f4f6;
                    border: 1px solid transparent;
                    cursor: pointer;
                    font-family: inherit;
                    transition: background 0.15s ease, color 0.15s ease;
                }
                .adm-link:hover {
                    background: #e5e7eb;
                    color: #111827;
                }
                .adm-link--active {
                    background: #2563eb;
                    color: #ffffff;
                }
                .adm-link--active:hover {
                    background: #1d4ed8;
                    color: #ffffff;
                }
                .adm-subnav {
                    background: #ffffff;
                    border-bottom: 1px solid #e5e7eb;
                    padding: 8px 24px;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 8px;
                }
                .adm-subnav-label {
                    font-size: 13px;
                    font-weight: 600;
                    color: #6b7280;
                    margin-right: 4px;
                }
                .adm-sublink {
                    padding: 5px 12px;
                    border-radius: 6px;
                    text-decoration: none;
                    font-size: 13px;
                    font-weight: 500;
                    color: #374151;
                    background: #f9fafb;
                    border: 1px solid #e5e7eb;
                }
                .adm-sublink:hover {
                    background: #f3f4f6;
                    color: #111827;
                }
                .adm-sublink--active {
                    background: #eff6ff;
                    color: #1d4ed8;
                    border-color: #bfdbfe;
                    font-weight: 600;
                }
                .adm-side-links {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    font-size: 14px;
                }
                .adm-side-links a {
                    color: #4b5563;
                    text-decoration: none;
                }
                .adm-side-links a:hover {
                    color: #111827;
                    text-decoration: underline;
                }
                .adm-main {
                    max-width: 1180px;
                    margin: 0 auto;
                    padding: 24px;
                }
                .adm-top-bar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    margin-bottom: 20px;
                }
                .adm-title {
                    margin: 0;
                    font-size: 24px;
                    font-weight: 700;
                    color: #111827;
                }
                .adm-alert-success {
                    padding: 12px 16px;
                    margin-bottom: 18px;
                    background: #ecfdf5;
                    border: 1px solid #6ee7b7;
                    color: #065f46;
                    border-radius: 6px;
                    font-size: 14px;
                }
                .adm-card {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 8px;
                    padding: 20px;
                    margin-bottom: 24px;
                    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
                }
                .adm-card-title {
                    margin: 0 0 16px;
                    font-size: 18px;
                    font-weight: 600;
                    color: #111827;
                }
                .adm-grid-2 {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 16px;
                }
                @media (max-width: 768px) {
                    .adm-grid-2 {
                        grid-template-columns: 1fr;
                    }
                }
                .adm-field {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    font-size: 14px;
                    font-weight: 500;
                    color: #374151;
                }
                .adm-input,
                .adm-select,
                .adm-textarea {
                    width: 100%;
                    box-sizing: border-box;
                    padding: 9px 12px;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    font-size: 14px;
                    font-family: inherit;
                    color: #111827;
                    background: #ffffff;
                }
                .adm-input:focus,
                .adm-select:focus,
                .adm-textarea:focus {
                    outline: none;
                    border-color: #2563eb;
                    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
                }
                .adm-error {
                    color: #dc2626;
                    font-size: 12px;
                    font-weight: 400;
                }
                .adm-checkbox-row {
                    margin-top: 16px;
                }
                .adm-checkbox-label {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 14px;
                    color: #374151;
                    cursor: pointer;
                }
                .adm-actions {
                    margin-top: 18px;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                }
                .adm-btn {
                    padding: 8px 16px;
                    border-radius: 6px;
                    border: 1px solid transparent;
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    background: #f3f4f6;
                    color: #1f2937;
                }
                .adm-btn:hover:not(:disabled) {
                    background: #e5e7eb;
                }
                .adm-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                .adm-btn--primary {
                    background: #2563eb;
                    color: #ffffff;
                }
                .adm-btn--primary:hover:not(:disabled) {
                    background: #1d4ed8;
                }
                .adm-btn--danger {
                    background: #fef2f2;
                    color: #dc2626;
                    border-color: #fecaca;
                }
                .adm-btn--danger:hover:not(:disabled) {
                    background: #fee2e2;
                }
                .adm-btn--sm {
                    padding: 5px 10px;
                    font-size: 13px;
                }
                .adm-table-wrap {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 8px;
                    overflow-x: auto;
                    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
                }
                .adm-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 14px;
                }
                .adm-table th,
                .adm-table td {
                    padding: 11px 14px;
                    border-bottom: 1px solid #e5e7eb;
                    text-align: left;
                    vertical-align: middle;
                }
                .adm-table th {
                    background: #f9fafb;
                    font-weight: 600;
                    color: #4b5563;
                    white-space: nowrap;
                }
                .adm-table tr:last-child td {
                    border-bottom: none;
                }
                .adm-badge {
                    display: inline-block;
                    padding: 2px 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    font-weight: 500;
                }
                .adm-badge--active {
                    background: #dcfce7;
                    color: #166534;
                }
                .adm-badge--inactive {
                    background: #f3f4f6;
                    color: #4b5563;
                }
                .adm-thumbs {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin-top: 14px;
                }
                .adm-thumb-item {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    padding: 6px;
                    border: 1px solid #e5e7eb;
                    border-radius: 6px;
                    background: #f9fafb;
                }
                .adm-thumb-item img {
                    width: 84px;
                    height: 84px;
                    object-fit: cover;
                    border-radius: 4px;
                }
            `}</style>

            <div className="adm-wrap">
                <header className="adm-header">
                    <nav className="adm-nav" aria-label="Навігація адмінки">
                        <span className="adm-brand">Адмінка</span>

                        {navGroups.map((group) => {
                            const isActive = group.key === activeGroup.key;
                            return (
                                <Link
                                    key={group.key}
                                    href={group.href}
                                    className={`adm-link ${isActive ? 'adm-link--active' : ''}`}
                                >
                                    {group.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="adm-side-links">
                        <Link href="/catalog">Каталог</Link>
                        <Link href="/about">Про нас</Link>
                        <Link href="/contacts">Контакти</Link>
                        <a href="/">На сайт</a>
                        <Link href="/logout" method="post" as="button" className="adm-btn adm-btn--sm">
                            Вийти
                        </Link>
                    </div>
                </header>

                {activeGroup.items.length > 0 && (
                    <div className="adm-subnav" aria-label={`Підменю ${activeGroup.label}`}>
                        <span className="adm-subnav-label">{activeGroup.label}:</span>
                        {activeGroup.items.map((sub) => {
                            const isSubActive = isPathMatch(url, [sub.href]);
                            return (
                                <Link
                                    key={sub.href}
                                    href={sub.href}
                                    className={`adm-sublink ${isSubActive ? 'adm-sublink--active' : ''}`}
                                >
                                    {sub.label}
                                </Link>
                            );
                        })}
                    </div>
                )}

                <main className="adm-main">
                    <div className="adm-top-bar">
                        <h1 className="adm-title">{title}</h1>
                    </div>

                    {flashSuccess && (
                        <div className="adm-alert-success">{flashSuccess}</div>
                    )}

                    {children}
                </main>
            </div>
        </>
    );
}