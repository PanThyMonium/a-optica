import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

const SORT_OPTIONS = [
    { value: '1', key: 'latest', label: 'Найновіші' },
    { value: '2', key: 'oldest', label: 'Найстаріші' },
    { value: '3', key: 'price_asc', label: 'Найдишевші' },
    { value: '4', key: 'price_desc', label: 'Найдорощі' },
    { value: '5', key: 'popular', label: 'Популярністю' },
];

const CART_STORAGE_KEY = 'shop_cart_ids_v1';

function normalizeFilters(raw) {
    if (!raw || typeof raw !== 'object') return {};
    const out = {};
    Object.entries(raw).forEach(([slug, ids]) => {
        const list = Array.isArray(ids) ? ids.map(String) : [];
        if (list.length) out[slug] = list;
    });
    return out;
}

function normalizeIdList(raw) {
    if (!Array.isArray(raw)) return [];
    return Array.from(
        new Set(
            raw
                .map((id) => Number(id))
                .filter((id) => Number.isFinite(id) && id > 0)
        )
    );
}

function readStoredCartIds() {
    try {
        const parsed = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
        return normalizeIdList(parsed);
    } catch {
        return [];
    }
}

function writeStoredCartIds(ids) {
    try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalizeIdList(ids)));
    } catch {
        // ignore storage errors
    }
}

function extractCartIds(rawCart) {
    const ids = [];

    if (Array.isArray(rawCart)) {
        rawCart.forEach((entry) => {
            if (entry && typeof entry === 'object') {
                const id = Number(entry.product_id ?? entry.id);
                if (Number.isFinite(id) && id > 0) ids.push(id);
            } else {
                const id = Number(entry);
                if (Number.isFinite(id) && id > 0) ids.push(id);
            }
        });
        return normalizeIdList(ids);
    }

    if (rawCart && typeof rawCart === 'object') {
        Object.entries(rawCart).forEach(([key, val]) => {
            if (val && typeof val === 'object') {
                const id = Number(val.product_id ?? val.id ?? key);
                const qty = Number(val.quantity ?? val.qty ?? 1);
                if (Number.isFinite(id) && id > 0 && qty > 0) ids.push(id);
            } else {
                const id = Number(key);
                if (Number.isFinite(id) && id > 0 && Number(val) > 0) ids.push(id);
            }
        });
    }

    return normalizeIdList(ids);
}

function resolveProductImage(product) {
    if (Array.isArray(product?.images) && product.images.length) {
        const first = product.images[0];
        if (typeof first === 'string') return first;
        if (first?.url) return first.url;
    }
    if (typeof product?.image === 'string' && product.image) return product.image;
    return '/img/product-card-photo.webp';
}

export default function Catalog({
    products = [],
    filters = [],
    activeFilters = {},
    sort = '1',
    category = null,
    searchQuery = '',
    pagination = null,
    cartIds = [],
}) {
    const { props } = usePage();

    const serverWishlistIds = useMemo(
        () => normalizeIdList(props.wishlistIds),
        [props.wishlistIds]
    );

    const serverCartIds = useMemo(() => {
        const rawCart =
            Array.isArray(cartIds) && cartIds.length
                ? cartIds
                : props.cartIds ?? props.cart ?? props.cartItems ?? [];
        return extractCartIds(rawCart);
    }, [cartIds, props.cartIds, props.cart, props.cartItems]);

    const [localCartIds, setLocalCartIds] = useState(() =>
        serverCartIds.length ? serverCartIds : readStoredCartIds()
    );
    const [localWishlistIds, setLocalWishlistIds] = useState(serverWishlistIds);
    const [busyProductId, setBusyProductId] = useState(null);
    const [toast, setToast] = useState(null);

    const [sortValue, setSortValue] = useState(String(sort || '1'));
    const [selectedFilters, setSelectedFilters] = useState(() => normalizeFilters(activeFilters));
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const selectRef = useRef(null);
    const toastTimerRef = useRef(null);
    const sortValueRef = useRef(sortValue);
    const selectedFiltersRef = useRef(selectedFilters);
    sortValueRef.current = sortValue;
    selectedFiltersRef.current = selectedFilters;

    const cartIdSet = useMemo(() => new Set(localCartIds), [localCartIds]);
    const wishlistIdSet = useMemo(() => new Set(localWishlistIds), [localWishlistIds]);

    useEffect(() => {
        if (serverCartIds.length) {
            setLocalCartIds(serverCartIds);
            writeStoredCartIds(serverCartIds);
        }
    }, [serverCartIds]);

    useEffect(() => {
        setLocalWishlistIds(serverWishlistIds);
    }, [serverWishlistIds]);

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    const showToast = (message, type = 'success') => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, type });
        toastTimerRef.current = setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    const applyQuery = (nextSort, nextFilters, page = 1) => {
        const params = { sort: nextSort };
        if (searchQuery) params.q = searchQuery;
        if (page > 1) params.page = page;

        Object.entries(nextFilters).forEach(([slug, ids]) => {
            if (ids.length) params[`filter[${slug}]`] = ids;
        });

        const targetUrl = category?.slug
            ? `/catalog/${encodeURIComponent(category.slug)}`
            : '/catalog';

        router.get(targetUrl, params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    useEffect(() => {
        const $ = window.jQuery;
        const el = selectRef.current;
        if (!$ || !el || typeof $.fn?.niceSelect !== 'function') return;

        const $el = $(el);
        if (!$el.next('.nice-select').length) {
            $el.niceSelect();
        } else {
            $el.niceSelect('update');
        }

        const handleChange = () => {
            const val = String($el.val() || '1');
            setSortValue(val);
            applyQuery(val, selectedFiltersRef.current, 1);
        };

        $el.off('change.catalogSort').on('change.catalogSort', handleChange);
        return () => {
            $el.off('change.catalogSort');
        };
    }, [category?.slug]);

    useEffect(() => {
        const next = String(sort || '1');
        setSortValue(next);
        const $ = window.jQuery;
        if ($ && selectRef.current && typeof $.fn?.niceSelect === 'function') {
            $(selectRef.current).val(next).niceSelect('update');
        }
    }, [sort]);

    useEffect(() => {
        setSelectedFilters(normalizeFilters(activeFilters));
    }, [activeFilters]);

    const toggleFilterValue = (groupSlug, optionId) => {
        const idStr = String(optionId);
        setSelectedFilters((prev) => {
            const current = prev[groupSlug] ?? [];
            const exists = current.includes(idStr);
            const nextGroup = exists ? current.filter((x) => x !== idStr) : [...current, idStr];
            const next = { ...prev };
            if (nextGroup.length) next[groupSlug] = nextGroup;
            else delete next[groupSlug];
            return next;
        });
    };

    const handleResetFilters = () => {
        setSelectedFilters({});
        applyQuery(sortValueRef.current, {}, 1);
    };

    const handleApplyFilters = () => {
        applyQuery(sortValueRef.current, selectedFiltersRef.current, 1);
        setMobileFilterOpen(false);
    };

    const handleToggleWishlist = (product) => {
        const id = Number(product.id);
        if (!id) return;
        const wasWishlisted = wishlistIdSet.has(id);

        setLocalWishlistIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );

        router.post(
            `/wishlist/toggle/${id}`,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    showToast(
                        wasWishlisted
                            ? `«${product.title}» прибрано з улюбленого`
                            : `«${product.title}» додано в улюблене`
                    );
                },
                onError: () => {
                    setLocalWishlistIds((prev) =>
                        wasWishlisted ? [...prev, id] : prev.filter((item) => item !== id)
                    );
                    showToast('Не вдалося оновити улюблене', 'error');
                },
            }
        );
    };

    const handleAddToCart = (product) => {
        const id = Number(product.id);
        if (!id || busyProductId === id) return;
        setBusyProductId(id);

        const prevCartIds = localCartIds;
        const nextCartIds = prevCartIds.includes(id) ? prevCartIds : [...prevCartIds, id];
        setLocalCartIds(nextCartIds);
        writeStoredCartIds(nextCartIds);

        router.post(
            `/cart/add/${id}`,
            { quantity: 1 },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    showToast(`«${product.title}» додано в кошик`);
                },
                onError: () => {
                    setLocalCartIds(prevCartIds);
                    writeStoredCartIds(prevCartIds);
                    showToast('Не вдалося додати товар у кошик', 'error');
                },
                onFinish: () => {
                    setBusyProductId(null);
                },
            }
        );
    };

    const handleOpenCartFromToast = () => {
        setToast(null);
        const cartBtn = document.querySelector(
            '[data-cart-toggle], .js-cart-open, .header-cart, button[aria-label*="Кошик"]'
        );
        if (cartBtn) {
            cartBtn.click();
            return;
        }
        router.visit('/checkout');
    };

    const listItems = Array.isArray(products) ? products : products?.data ?? [];
    const categoryName = category?.title || category?.name || '';
    const pageTitle = categoryName || (searchQuery ? `Результат пошуку: ${searchQuery}` : 'Каталог');

    const paginationPages = useMemo(() => {
        if (!pagination || pagination.last_page <= 1) return [];
        const current = pagination.current_page;
        const last = pagination.last_page;
        const pages = [];
        for (let i = 1; i <= last; i += 1) {
            if (i === 1 || i === last || (i >= current - 1 && i <= current + 1)) {
                pages.push(i);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }
        return pages;
    }, [pagination]);

    return (
        <PublicLayout title={pageTitle}>
            <Head title={pageTitle} />

            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    style={{
                        position: 'fixed',
                        right: '20px',
                        bottom: '20px',
                        zIndex: 9999,
                        padding: '12px 18px',
                        borderRadius: '10px',
                        background: toast.type === 'error' ? '#b91c1c' : '#153155',
                        color: '#fff',
                        fontSize: '14px',
                        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.18)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                    }}
                >
                    <span>{toast.message}</span>
                    <button
                        type="button"
                        onClick={handleOpenCartFromToast}
                        style={{
                            background: 'none',
                            border: 0,
                            padding: 0,
                            color: '#bfe4ff',
                            textDecoration: 'underline',
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Кошик
                    </button>
                </div>
            )}

            <section className="catalog-section">
                <div className="container">
                    <nav className="breadcrumbs" aria-label="Breadcrumb">
                        <ol>
                            <li><Link href="/">Головна</Link></li>
                            <li>
                                <svg width="5" height="9" viewBox="0 0 5 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M0.146447 0.146447C0.341709 -0.0488155 0.658291 -0.0488155 0.853553 0.146447L4.14645 3.43934C4.73223 4.02513 4.73223 4.97487 4.14645 5.56066L0.853553 8.85355C0.658291 9.04882 0.341709 9.04882 0.146447 8.85355C-0.0488155 8.65829 -0.0488155 8.34171 0.146447 8.14645L3.43934 4.85355C3.6346 4.65829 3.6346 4.34171 3.43934 4.14645L0.146447 0.853553C-0.0488155 0.658291 -0.0488155 0.341709 0.146447 0.146447Z"
                                        fill="#6F6F75"
                                    />
                                </svg>
                            </li>
                            {categoryName ? (
                                <>
                                    <li><Link href="/catalog">Каталог</Link></li>
                                    <li>
                                        <svg width="5" height="9" viewBox="0 0 5 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                fillRule="evenodd"
                                                clipRule="evenodd"
                                                d="M0.146447 0.146447C0.341709 -0.0488155 0.658291 -0.0488155 0.853553 0.146447L4.14645 3.43934C4.73223 4.02513 4.73223 4.97487 4.14645 5.56066L0.853553 8.85355C0.658291 9.04882 0.341709 9.04882 0.146447 8.85355C-0.0488155 8.65829 -0.0488155 8.34171 0.146447 8.14645L3.43934 4.85355C3.6346 4.65829 3.6346 4.34171 3.43934 4.14645L0.146447 0.853553C-0.0488155 0.658291 -0.0488155 0.341709 0.146447 0.146447Z"
                                                fill="#6F6F75"
                                            />
                                        </svg>
                                    </li>
                                    <li>{categoryName}</li>
                                </>
                            ) : (
                                <li>{pageTitle}</li>
                            )}
                        </ol>
                    </nav>

                    <div className="catalog-title">{pageTitle}</div>

                    <div className="catalog-header">
                        <div className="catalog-header__item">
                            <div className="catalog-header__title">Сортувати за:</div>
                            <div className="select-wrap">
                                <div className="select select--type2">
                                    <select
                                        ref={selectRef}
                                        name="select"
                                        className="nice-select"
                                        value={sortValue}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSortValue(val);
                                            applyQuery(val, selectedFiltersRef.current, 1);
                                        }}
                                    >
                                        {SORT_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="catalog-wrap">
                        <button
                            type="button"
                            className="filter-toggle"
                            onClick={() => setMobileFilterOpen((v) => !v)}
                        >
                            <div className="filter-toggle__icon">
                                <svg width="20" height="17" viewBox="0 0 20 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M0.625 3.22766H10.8013C11.082 4.3618 12.1079 5.20527 13.3276 5.20527C14.5472 5.20527 15.5732 4.3618 15.8539 3.22766H19.375C19.7202 3.22766 20 2.94781 20 2.60266C20 2.2575 19.7202 1.97766 19.375 1.97766H15.8538C15.5732 0.843516 14.5472 0 13.3275 0C12.1079 0 11.0819 0.843516 10.8012 1.97766H0.625C0.279844 1.97766 0 2.2575 0 2.60266C0 2.94781 0.279844 3.22766 0.625 3.22766ZM13.3276 1.25C14.0734 1.25 14.6802 1.8568 14.6802 2.60262C14.6802 3.34848 14.0734 3.95527 13.3276 3.95527C12.5817 3.95527 11.9749 3.34848 11.9749 2.60262C11.9749 1.8568 12.5817 1.25 13.3276 1.25ZM0.625 8.63344H4.14617C4.42688 9.76758 5.45277 10.6111 6.67246 10.6111C7.89215 10.6111 8.91805 9.76758 9.19875 8.63344H19.375C19.7202 8.63344 20 8.35359 20 8.00844C20 7.66328 19.7202 7.38344 19.375 7.38344H9.19871C8.91801 6.2493 7.89211 5.40578 6.67242 5.40578C5.45273 5.40578 4.42684 6.2493 4.14613 7.38344H0.625C0.279844 7.38344 0 7.66328 0 8.00844C0 8.35359 0.279805 8.63344 0.625 8.63344ZM6.67242 6.65578C7.41828 6.65578 8.02508 7.26258 8.02508 8.00844C8.02508 8.75426 7.41828 9.36106 6.67242 9.36106C5.92656 9.36106 5.31977 8.75426 5.31977 8.00844C5.31977 7.26258 5.92656 6.65578 6.67242 6.65578ZM19.375 12.7892H15.8538C15.5731 11.6551 14.5472 10.8116 13.3275 10.8116C12.1079 10.8116 11.082 11.6551 10.8012 12.7892H0.625C0.279844 12.7892 0 13.0691 0 13.4142C0 13.7594 0.279844 14.0392 0.625 14.0392H10.8013C11.082 15.1734 12.1079 16.0169 13.3276 16.0169C14.5473 16.0169 15.5732 15.1734 15.8539 14.0392H19.375C19.7202 14.0392 20 13.7594 20 13.4142C20 13.0691 19.7202 12.7892 19.375 12.7892ZM13.3276 14.7669C12.5817 14.7669 11.9749 14.1601 11.9749 13.4142C11.9749 12.6684 12.5817 12.0616 13.3276 12.0616C14.0734 12.0616 14.6802 12.6684 14.6802 13.4142C14.6802 14.1601 14.0734 14.7669 13.3276 14.7669Z"
                                        fill="#153155"
                                    />
                                </svg>
                            </div>
                            <div className="filter-toggle__title">Фільтр</div>
                        </button>

                        <div className={`filter ${mobileFilterOpen ? 'is-open active' : ''}`}>
                            <div className="filter-title">
                                Фільтри
                                <button type="button" onClick={handleResetFilters} aria-label="Скинути фільтри">
                                    <svg width="19" height="15" viewBox="0 0 19 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path
                                            d="M18.5 1.27614V5.94404M18.5 5.94404H13.5909M18.5 5.94404L14.7036 2.55203C13.8243 1.71548 12.7364 1.10437 11.5415 0.775723C10.3466 0.447078 9.08363 0.41161 7.87042 0.672628C6.6572 0.933647 5.53329 1.48264 4.60356 2.26839C3.67384 3.05414 2.96859 4.05104 2.55364 5.16605M0.5 13.7239V9.05596M0.5 9.05596H5.40909M0.5 9.05596L4.29636 12.448C5.1757 13.2845 6.26358 13.8956 7.45848 14.2243C8.65338 14.5529 9.91637 14.5884 11.1296 14.3274C12.3428 14.0664 13.4667 13.5174 14.3964 12.7316C15.3262 11.9459 16.0314 10.949 16.4464 9.83395"
                                            stroke="#5A5A6A"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                            </div>

                            {filters.map((group) => {
                                const selectedIds = selectedFilters[group.slug] ?? [];
                                return (
                                    <div key={group.slug} className="filter-item">
                                        <div className="filter-item__title">{group.name}</div>
                                        <div className="filter-item__list">
                                            {(group.options ?? []).map((opt) => {
                                                const optId = String(opt.id);
                                                const checked = selectedIds.includes(optId);
                                                return (
                                                    <div key={optId} className="checkbox-filter">
                                                        <label className="checkbox">
                                                            <input
                                                                type="checkbox"
                                                                className="hidden-element"
                                                                checked={checked}
                                                                onChange={() => toggleFilterValue(group.slug, optId)}
                                                            />
                                                            <span className="checkbox__box">
                                                                <span className="checkbox__box-icon">
                                                                    <svg width="10" height="7" viewBox="0 0 10 7" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                        <path
                                                                            d="M0.75 3.41667L3.41667 5.75L8.75 0.75"
                                                                            stroke="#fff"
                                                                            strokeWidth="1.5"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                </span>
                                                            </span>
                                                            <span className="checkbox__title">{opt.label}</span>
                                                        </label>
                                                        {typeof opt.count === 'number' && (
                                                            <div className="checkbox-filter__number">({opt.count})</div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}

                            <div className="filter-button">
                                <button type="button" className="button" onClick={handleResetFilters}>
                                    Скинути
                                </button>
                                <button type="button" className="button button--type2" onClick={handleApplyFilters}>
                                    Застосувати
                                </button>
                            </div>
                        </div>

                        <div className="catalog">
                            {listItems.length === 0 ? (
                                <p>Товарів поки немає.</p>
                            ) : (
                                <div className="catalog-list">
                                    {listItems.map((product) => {
                                        const id = Number(product.id);
                                        const isFav = wishlistIdSet.has(id);
                                        const isInCart = cartIdSet.has(id);
                                        const isBusy = busyProductId === id;
                                        const imgSrc = resolveProductImage(product);
                                        const productHref = product.slug ? `/product/${product.slug}` : '#';

                                        return (
                                            <div key={product.id} className="product-card" data-product-id={product.id}>
                                                <div className="product-card__header">
                                                    <button
                                                        type="button"
                                                        className={`product-card__favorit ${isFav ? 'is-active active' : ''}`}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleToggleWishlist(product);
                                                        }}
                                                        aria-label={isFav ? 'Прибрати з обраного' : 'В обране'}
                                                        aria-pressed={isFav}
                                                    >
                                                        <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <rect
                                                                x="0.5"
                                                                y="0.5"
                                                                width="37"
                                                                height="37"
                                                                rx="18.5"
                                                                fill={isFav ? '#3D81B3' : 'none'}
                                                                stroke="#3D81B3"
                                                            />
                                                            <path
                                                                d="M23.813 9.76147C21.8253 9.76147 20.0849 10.6162 19.0001 12.0611C17.9153 10.6162 16.1749 9.76147 14.1872 9.76147C12.605 9.76326 11.088 10.3926 9.96919 11.5114C8.85036 12.6303 8.22102 14.1472 8.21924 15.7295C8.21924 22.4675 18.2098 27.9215 18.6353 28.1467C18.7474 28.207 18.8728 28.2386 19.0001 28.2386C19.1274 28.2386 19.2528 28.207 19.3649 28.1467C19.7904 27.9215 29.781 22.4675 29.781 15.7295C29.7792 14.1472 29.1498 12.6303 28.031 11.5114C26.9122 10.3926 25.3952 9.76326 23.813 9.76147ZM19.0001 26.5873C17.2424 25.5631 9.75936 20.8975 9.75936 15.7295C9.76089 14.5556 10.2279 13.4302 11.0579 12.6002C11.888 11.7701 13.0133 11.3031 14.1872 11.3016C16.0594 11.3016 17.6313 12.2988 18.2878 13.9006C18.3458 14.0418 18.4445 14.1626 18.5713 14.2476C18.6982 14.3326 18.8474 14.378 19.0001 14.378C19.1528 14.378 19.302 14.3326 19.4289 14.2476C19.5557 14.1626 19.6544 14.0418 19.7124 13.9006C20.3689 12.2959 21.9408 11.3016 23.813 11.3016C24.9869 11.3031 26.1122 11.7701 26.9423 12.6002C27.7723 13.4302 28.2393 14.5556 28.2408 15.7295C28.2408 20.8898 20.7558 25.5622 19.0001 26.5873Z"
                                                                fill={isFav ? '#FFFFFF' : '#3D81B3'}
                                                            />
                                                        </svg>
                                                    </button>
                                                </div>

                                                <Link href={productHref} className="product-card__photo">
                                                    <img src={imgSrc} alt={product.title ?? ''} />
                                                </Link>

                                                <div className="product-card__footer">
                                                    <Link href={productHref} className="product-card__title">
                                                        {product.title}
                                                    </Link>
                                                    <div className="product-card__price">{product.price} ₴</div>
                                                    <button
                                                        type="button"
                                                        className={`button ${isInCart ? 'button--type2 is-in-cart active' : ''}`}
                                                        disabled={isBusy}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleAddToCart(product);
                                                        }}
                                                    >
                                                        {isInCart ? 'В корзині' : 'В корзину'}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {paginationPages.length > 0 && (
                                <div className="pagination">
                                    <button
                                        type="button"
                                        className={`pagination-item ${pagination.current_page <= 1 ? 'pagination-item--disable' : ''}`}
                                        disabled={pagination.current_page <= 1}
                                        onClick={() => applyQuery(sortValue, selectedFilters, pagination.current_page - 1)}
                                    >
                                        <svg width="7" height="12" viewBox="0 0 7 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M0.22 6.7179C0.0793075 6.57738 0.000175052 6.38674 0 6.1879V5.8079C0.00230401 5.60948 0.081116 5.41962 0.22 5.2779L5.36 0.147899C5.45388 0.0532428 5.58168 0 5.715 0C5.84832 0 5.97612 0.0532428 6.07 0.147899L6.78 0.857899C6.87406 0.950063 6.92707 1.07621 6.92707 1.2079C6.92707 1.33959 6.87406 1.46574 6.78 1.5579L2.33 5.9979L6.78 10.4379C6.87466 10.5318 6.9279 10.6596 6.9279 10.7929C6.9279 10.9262 6.87466 11.054 6.78 11.1479L6.07 11.8479C5.97612 11.9426 5.84832 11.9958 5.715 11.9958C5.58168 11.9958 5.45388 11.9426 5.36 11.8479L0.22 6.7179Z"
                                                fill="#153155"
                                            />
                                        </svg>
                                    </button>

                                    {paginationPages.map((p, idx) =>
                                        p === '...' ? (
                                            <span key={`dots-${idx}`} className="pagination-item pagination-item--disable">
                                                ...
                                            </span>
                                        ) : (
                                            <button
                                                key={p}
                                                type="button"
                                                className={`pagination-item ${p === pagination.current_page ? 'active' : ''}`}
                                                onClick={() => applyQuery(sortValue, selectedFilters, p)}
                                            >
                                                {p}
                                            </button>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        className={`pagination-item ${pagination.current_page >= pagination.last_page ? 'pagination-item--disable' : ''}`}
                                        disabled={pagination.current_page >= pagination.last_page}
                                        onClick={() => applyQuery(sortValue, selectedFilters, pagination.current_page + 1)}
                                    >
                                        <svg width="7" height="12" viewBox="0 0 7 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M6.70786 6.7179C6.84855 6.57738 6.92768 6.38674 6.92786 6.1879V5.8079C6.92555 5.60948 6.84674 5.41962 6.70786 5.2779L1.56786 0.147899C1.47397 0.0532428 1.34618 0 1.21286 0C1.07954 0 0.95174 0.0532428 0.857856 0.147899L0.147856 0.857899C0.053792 0.950063 0.000784874 1.07621 0.000784874 1.2079C0.000784874 1.33959 0.053792 1.46574 0.147856 1.5579L4.59786 5.9979L0.147856 10.4379C0.0531998 10.5318 -4.29153e-05 10.6596 -4.29153e-05 10.7929C-4.29153e-05 10.9262 0.0531998 11.054 0.147856 11.1479L0.857856 11.8479C0.95174 11.9426 1.07954 11.9958 1.21286 11.9958C1.34618 11.9958 1.47397 11.9426 1.56786 11.8479L6.70786 6.7179Z"
                                                fill="#153155"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}