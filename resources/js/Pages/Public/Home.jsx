import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import PublicLayout from '@/Layouts/PublicLayout';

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

function ProductCard({
    product,
    isWishlisted,
    isInCart,
    isBusy,
    onAddToCart,
    onToggleWishlist,
}) {
    return (
        <div className="product-card" data-product-id={product.id}>
            <div className="product-card__header">
                <button
                    type="button"
                    className={`product-card__favorit ${isWishlisted ? 'is-active active' : ''}`}
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onToggleWishlist(product);
                    }}
                    aria-label={isWishlisted ? 'Прибрати з обраного' : 'В обране'}
                    aria-pressed={isWishlisted}
                >
                    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect
                            x="0.5"
                            y="0.5"
                            width="37"
                            height="37"
                            rx="18.5"
                            fill={isWishlisted ? '#3D81B3' : 'none'}
                            stroke="#3D81B3"
                        />
                        <path
                            d="M23.813 9.76147C21.8253 9.76147 20.0849 10.6162 19.0001 12.0611C17.9153 10.6162 16.1749 9.76147 14.1872 9.76147C12.605 9.76326 11.088 10.3926 9.96919 11.5114C8.85036 12.6303 8.22102 14.1472 8.21924 15.7295C8.21924 22.4675 18.2098 27.9215 18.6353 28.1467C18.7474 28.207 18.8728 28.2386 19.0001 28.2386C19.1274 28.2386 19.2528 28.207 19.3649 28.1467C19.7904 27.9215 29.781 22.4675 29.781 15.7295C29.7792 14.1472 29.1498 12.6303 28.031 11.5114C26.9122 10.3926 25.3952 9.76326 23.813 9.76147ZM19.0001 26.5873C17.2424 25.5631 9.75936 20.8975 9.75936 15.7295C9.76089 14.5556 10.2279 13.4302 11.0579 12.6002C11.888 11.7701 13.0133 11.3031 14.1872 11.3016C16.0594 11.3016 17.6313 12.2988 18.2878 13.9006C18.3458 14.0418 18.4445 14.1626 18.5713 14.2476C18.6982 14.3326 18.8474 14.378 19.0001 14.378C19.1528 14.378 19.302 14.3326 19.4289 14.2476C19.5557 14.1626 19.6544 14.0418 19.7124 13.9006C20.3689 12.2959 21.9408 11.3016 23.813 11.3016C24.9869 11.3031 26.1122 11.7701 26.9423 12.6002C27.7723 13.4302 28.2393 14.5556 28.2408 15.7295C28.2408 20.8898 20.7558 25.5622 19.0001 26.5873Z"
                            fill={isWishlisted ? '#FFFFFF' : '#3D81B3'}
                        />
                    </svg>
                </button>
            </div>

            <Link href={`/product/${product.slug}`} className="product-card__photo">
                <img src={product.image} alt={product.title} />
            </Link>

            <div className="product-card__footer">
                <Link href={`/product/${product.slug}`} className="product-card__title">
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
                        onAddToCart(product);
                    }}
                >
                    {isInCart ? 'В корзині' : 'В корзину'}
                </button>
            </div>
        </div>
    );
}

function initProductSwiper(containerEl, count) {
    if (!containerEl || count === 0) return null;

    const paginationEl = containerEl.querySelector('.product-pagination');
    const enableLoop = count > 4;

    return new Swiper(containerEl, {
        modules: [Pagination],
        slidesPerView: 1.25,
        spaceBetween: 16,
        loop: enableLoop,
        observer: true,
        observeParents: true,
        pagination: paginationEl
            ? {
                  el: paginationEl,
                  clickable: true,
              }
            : undefined,
        breakpoints: {
            576: { slidesPerView: 2, spaceBetween: 20 },
            992: { slidesPerView: 3, spaceBetween: 24 },
            1200: { slidesPerView: 4, spaceBetween: 24 },
        },
    });
}

function unlockPageScroll() {
    document.documentElement.style.overflow = '';
    document.documentElement.style.paddingRight = '';
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.paddingRight = '';
    document.body.classList.remove('is-cart-open', 'modal-open', 'no-scroll', 'overflow-hidden');
}

export default function Home({
    homePage = {},
    favoriteTags = [],
    favoriteProducts = [],
    promoProducts = [],
    latestPosts = [],
    cartIds = [],
    wishlistIds = [],
}) {
    const [activeTagId, setActiveTagId] = useState(
        Array.isArray(favoriteTags) && favoriteTags.length > 0 ? favoriteTags[0].id : null
    );
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [toast, setToast] = useState(null);
    const [busyProductId, setBusyProductId] = useState(null);

    const [localCartIds, setLocalCartIds] = useState(() => normalizeIdList(cartIds));
    const [localWishlistIds, setLocalWishlistIds] = useState(() => normalizeIdList(wishlistIds));

    const cartIdSet = useMemo(() => new Set(localCartIds), [localCartIds]);
    const wishlistIdSet = useMemo(() => new Set(localWishlistIds), [localWishlistIds]);

    const toastTimerRef = useRef(null);
    const heroSwiperRef = useRef(null);
    const favoritesSwiperRef = useRef(null);
    const servicesSwiperRef = useRef(null);
    const promoSwiperRef = useRef(null);

    const heroSlides = Array.isArray(homePage.hero_slides) ? homePage.hero_slides : [];
    const servicesSlides = Array.isArray(homePage.services_slides) ? homePage.services_slides : [];
    const safePromoProducts = Array.isArray(promoProducts) ? promoProducts : [];
    const safeLatestPosts = Array.isArray(latestPosts) ? latestPosts : [];

    const visibleFavorites = useMemo(() => {
        if (!Array.isArray(favoriteProducts)) {
            return [];
        }
        if (!activeTagId) {
            return favoriteProducts;
        }
        const filtered = favoriteProducts.filter(
            (p) => Array.isArray(p.tag_ids) && p.tag_ids.includes(activeTagId)
        );
        return filtered.length > 0 ? filtered : favoriteProducts;
    }, [favoriteProducts, activeTagId]);

    const showToast = (message, type = 'success') => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }
        setToast({ message, type });
        toastTimerRef.current = setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    // Гарантовано знімаємо блокування скролу при завантаженні головної та після переходів
    useEffect(() => {
        unlockPageScroll();

        const offFinish = router.on('finish', unlockPageScroll);
        return () => {
            offFinish();
            unlockPageScroll();
            if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const el = heroSwiperRef.current;
        if (!el || heroSlides.length === 0) return;

        const paginationEl = el.querySelector('.hero-main-pagination');
        const instance = new Swiper(el, {
            modules: [Pagination],
            slidesPerView: 1,
            loop: heroSlides.length > 1,
            observer: true,
            observeParents: true,
            pagination: paginationEl ? { el: paginationEl, clickable: true } : undefined,
        });

        return () => instance.destroy(true, true);
    }, [heroSlides.length]);

    useEffect(() => {
        const el = favoritesSwiperRef.current;
        const instance = initProductSwiper(el, visibleFavorites.length);
        return () => instance?.destroy(true, true);
    }, [activeTagId, visibleFavorites.length]);

    useEffect(() => {
        const el = servicesSwiperRef.current;
        if (!el || servicesSlides.length === 0) return;

        const paginationEl = el.querySelector('.services-pagination');
        const instance = new Swiper(el, {
            modules: [Pagination],
            slidesPerView: 1,
            loop: servicesSlides.length > 1,
            observer: true,
            observeParents: true,
            pagination: paginationEl ? { el: paginationEl, clickable: true } : undefined,
        });

        return () => instance.destroy(true, true);
    }, [servicesSlides.length]);

    useEffect(() => {
        const el = promoSwiperRef.current;
        const instance = initProductSwiper(el, safePromoProducts.length);
        return () => instance?.destroy(true, true);
    }, [safePromoProducts.length]);

    const handleAddToCart = (product) => {
        const id = Number(product.id);
        if (!id || busyProductId === id) return;
        setBusyProductId(id);

        setLocalCartIds((prev) => (prev.includes(id) ? prev : [...prev, id]));

        router.post(
            `/cart/add/${id}`,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    showToast(`«${product.title}» додано в кошик`);
                },
                onError: () => {
                    showToast('Не вдалося додати товар у кошик', 'error');
                },
                onFinish: () => {
                    setBusyProductId(null);
                },
            }
        );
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

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (!email.trim()) {
            return;
        }
        setSubscribed(true);
        setEmail('');
        showToast('Дякуємо за підписку');
    };

    const handleOpenCartFromToast = () => {
        setToast(null);
        const cartBtn = document.querySelector('[data-cart-toggle], .js-cart-open, .header-cart, button[aria-label*="Кошик"]');
        if (cartBtn) {
            cartBtn.click();
            return;
        }
        router.visit('/checkout');
    };

    return (
        <PublicLayout title="Головна">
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

            <section className="hero-section">
                <div className="hero-wrap">
                    <div ref={heroSwiperRef} className="swiper hero-main-slider">
                        <div className="swiper-wrapper">
                            {heroSlides.map((slide, idx) => (
                                <div key={idx} className="swiper-slide">
                                    <div className="hero-main-slide">
                                        <div className="hero-main-slide__photo">
                                            <img src={slide.photo || '/img/hero-main-slider-photo.webp'} alt="" />
                                        </div>
                                        <div className="hero-main-slide__info">
                                            <div className="container">
                                                {slide.text && (
                                                    <div className="hero-main-slide__text">{slide.text}</div>
                                                )}
                                                {slide.title && (
                                                    <div className="hero-main-slide__title">{slide.title}</div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="slider-pagination hero-main-pagination"></div>
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="title">{homePage.favorites_title || 'Наші фаворити'}</div>

                    {Array.isArray(favoriteTags) && favoriteTags.length > 0 && (
                        <div className="our-favorites-tabs">
                            {favoriteTags.map((tag) => (
                                <button
                                    key={tag.id}
                                    type="button"
                                    className={`our-favorites-tabs__item ${
                                        activeTagId === tag.id ? 'active' : ''
                                    }`}
                                    onClick={() => setActiveTagId(tag.id)}
                                >
                                    {tag.name}
                                </button>
                            ))}
                        </div>
                    )}

                    <div
                        key={`fav-${activeTagId ?? 'all'}`}
                        ref={favoritesSwiperRef}
                        className="swiper product-slider"
                    >
                        <div className="swiper-wrapper">
                            {visibleFavorites.map((product) => {
                                const id = Number(product.id);
                                return (
                                    <div key={`fav-slide-${id}`} className="swiper-slide">
                                        <ProductCard
                                            product={product}
                                            isWishlisted={wishlistIdSet.has(id)}
                                            isInCart={cartIdSet.has(id)}
                                            isBusy={busyProductId === id}
                                            onAddToCart={handleAddToCart}
                                            onToggleWishlist={handleToggleWishlist}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                        <div className="product-pagination slider-pagination slider-pagination--static"></div>
                    </div>

                    {homePage.favorites_button_text && (
                        <div className="button-center">
                            <Link
                                href={homePage.favorites_button_url || '/catalog'}
                                className="button button--type2"
                            >
                                {homePage.favorites_button_text}
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            <section className="photo-section">
                <picture>
                    <source
                        srcSet={homePage.subscribe_image_mobile || '/img/section-photo-mobile.webp'}
                        media="(max-width: 760px)"
                    />
                    <img
                        src={homePage.subscribe_image_desktop || '/img/section-photo.webp'}
                        alt={homePage.subscribe_title || ''}
                    />
                </picture>
                <div className="subscribe-block-wrap">
                    <div className="container">
                        <div className="subscribe-block">
                            {homePage.subscribe_title && (
                                <div className="title">{homePage.subscribe_title}</div>
                            )}
                            {homePage.subscribe_text && (
                                <div className="title-text">{homePage.subscribe_text}</div>
                            )}
                            <form className="subscribe" onSubmit={handleSubscribe}>
                                <input
                                    className="subscribe__input"
                                    type="email"
                                    placeholder="Ваш email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                <button type="submit" className="button button--type2">
                                    {homePage.subscribe_button_text || 'Підписатися'}
                                </button>
                            </form>
                            {subscribed && <p>Дякуємо за підписку.</p>}
                        </div>
                    </div>
                </div>
            </section>

            <section className="services-slider-section section">
                <div className="container">
                    <div ref={servicesSwiperRef} className="swiper services-slider">
                        <div className="swiper-wrapper">
                            {servicesSlides.map((slide, idx) => (
                                <div key={idx} className="swiper-slide">
                                    <div className="services-slide">
                                        <div className="services-slide__photo">
                                            <img src={slide.photo || '/img/services-photo.webp'} alt="" />
                                            <div className="services-pagination slider-pagination"></div>
                                        </div>
                                        <div className="services-slide__info">
                                            {slide.title && <div className="title">{slide.title}</div>}
                                            {slide.text && <div className="title-text">{slide.text}</div>}
                                            {slide.button_text && (
                                                <a
                                                    href={slide.button_url || '#'}
                                                    className="button button--type2"
                                                >
                                                    {slide.button_text}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="title">
                        {homePage.promo_title || 'Акції та спеціальні пропозиції'}
                    </div>
                    <div ref={promoSwiperRef} className="swiper product-slider">
                        <div className="swiper-wrapper">
                            {safePromoProducts.map((product) => {
                                const id = Number(product.id);
                                return (
                                    <div key={`promo-slide-${id}`} className="swiper-slide">
                                        <ProductCard
                                            product={product}
                                            isWishlisted={wishlistIdSet.has(id)}
                                            isInCart={cartIdSet.has(id)}
                                            isBusy={busyProductId === id}
                                            onAddToCart={handleAddToCart}
                                            onToggleWishlist={handleToggleWishlist}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                        <div className="product-pagination slider-pagination slider-pagination--static"></div>
                    </div>
                </div>
            </section>

            <section className="section section--type2">
                <div className="container">
                    <div className="title">{homePage.blog_title || 'Корисні статті та новини'}</div>
                    <div className="blog-list">
                        {safeLatestPosts.map((post) => (
                            <div key={post.id} className="blog-item">
                                <Link href={`/blog/${post.slug}`} className="blog-item__photo">
                                    <img src={post.image} alt={post.title} />
                                </Link>
                                <Link href={`/blog/${post.slug}`} className="blog-item__title">
                                    {post.title}
                                </Link>
                            </div>
                        ))}
                    </div>
                    {homePage.blog_button_text && (
                        <div className="button-center">
                            <Link
                                href={homePage.blog_button_url || '/blog'}
                                className="button button--type2"
                            >
                                {homePage.blog_button_text}
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}