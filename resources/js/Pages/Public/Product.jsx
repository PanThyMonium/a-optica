import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

const DEFAULT_BLOG_POSTS = [
    {
        id: 1,
        title: 'Як вибрати оправу, яка ідеально підійде?',
        image: '/img/blog-item-photo.webp',
        url: '/blog',
    },
    {
        id: 2,
        title: 'Як вибрати оправу, яка ідеально підійде?',
        image: '/img/blog-item-photo.webp',
        url: '/blog',
    },
    {
        id: 3,
        title: 'Як вибрати оправу, яка ідеально підійде?',
        image: '/img/blog-item-photo.webp',
        url: '/blog',
    },
    {
        id: 4,
        title: 'Як вибрати оправу, яка ідеально підійде?',
        image: '/img/blog-item-photo.webp',
        url: '/blog',
    },
];

export default function Product({ product, recommended = [], reviews = [], blogPosts = [] }) {
    const { props } = usePage();
    const ui = props.uiText ?? {};

    const images =
        Array.isArray(product?.images) && product.images.length > 0
            ? product.images
            : ['/img/product-photo.webp'];

    const options = Array.isArray(product?.options) ? product.options : [];
    const recommendedItems = Array.isArray(recommended) ? recommended : [];
    const reviewItems = Array.isArray(reviews) ? reviews : [];
    const articles =
        Array.isArray(blogPosts) && blogPosts.length > 0 ? blogPosts : DEFAULT_BLOG_POSTS;

    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedOption, setSelectedOption] = useState(
        options[0]?.value ?? options[0] ?? ''
    );
    const [activeTab, setActiveTab] = useState('description'); // description | characteristics | reviews
    const [reviewModalOpen, setReviewModalOpen] = useState(false);

    const [reviewerName, setReviewerName] = useState('');
    const [reviewerEmail, setReviewerEmail] = useState('');
    const [reviewerPhone, setReviewerPhone] = useState('');
    const [reviewerText, setReviewerText] = useState('');

    useEffect(() => {
        setActiveImageIndex(0);
        setQuantity(1);
        setSelectedOption(options[0]?.value ?? options[0] ?? '');
        setActiveTab('description');
    }, [product?.id]);

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '0 ₴';
        return `${Number(price).toLocaleString('uk-UA')} ₴`;
    };

    const prevPhoto = () => {
        setActiveImageIndex((prev) => (prev <= 0 ? images.length - 1 : prev - 1));
    };

    const nextPhoto = () => {
        setActiveImageIndex((prev) => (prev >= images.length - 1 ? 0 : prev + 1));
    };

    const changeQuantity = (nextQty) => {
        setQuantity(Math.max(1, Number(nextQty) || 1));
    };

    const handleAddToCart = (targetId = product?.id, qty = quantity, option = selectedOption) => {
        if (!targetId) return;

        router.post(
            `/cart/add/${targetId}`,
            {
                quantity: Math.max(1, Number(qty) || 1),
                option: option || null,
            },
            { preserveScroll: true }
        );
    };

    const handleToggleWishlist = (targetId = product?.id) => {
        if (!targetId) return;

        router.post(`/wishlist/toggle/${targetId}`, {}, { preserveScroll: true });
    };

    const openReviewsTab = (e) => {
        if (e) e.preventDefault();
        setActiveTab('reviews');
        const tabsEl = document.querySelector('.product-tabs');
        if (tabsEl) {
            tabsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        setReviewModalOpen(false);
        setReviewerName('');
        setReviewerEmail('');
        setReviewerPhone('');
        setReviewerText('');
    };

    const labels = {
        home: ui.breadcrumbs_home || 'Головна',
        products: ui.breadcrumbs_products || 'Товари',
        optionLabel: ui.product_option_label || 'Діоптрія',
        addToCart: ui.product_add_to_cart || 'В корзину',
        callback: ui.product_callback || 'Замовити дзвінок',
        addToWishlist: ui.product_add_to_wishlist || 'Додати в обрані товари',
        leaveReview: ui.product_leave_review || 'Залишити відгук',
        tabDescription: ui.product_tab_description || 'Опис',
        tabCharacteristics: ui.product_tab_characteristics || 'Характеристики',
        tabReviews: ui.product_tab_reviews || 'Відгуки',
        recommendedTitle: ui.product_recommended_title || 'Рекомендуємо до цього товару',
        blogTitle: ui.home_blog_title || 'Корисні статті та новини',
        blogButton: ui.home_blog_button || 'Переглянути блог',
    };

    return (
        <PublicLayout title={product?.title || labels.products}>
            <section className="">
                <div className="container">
                    <nav className="breadcrumbs" aria-label="Breadcrumb">
                        <ol>
                            <li>
                                <Link href="/">{labels.home}</Link>
                            </li>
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
                            <li>
                                <Link href="/catalog">{labels.products}</Link>
                            </li>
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
                            <li>{product?.title}</li>
                        </ol>
                    </nav>

                    <div className="product">
                        <div className="product-photo">
                            <div className="product-photo-slider-thumbs-wrap">
                                <div className="swiper product-photo-slider-thumbs">
                                    <div className="swiper-wrapper">
                                        {images.map((imgSrc, idx) => (
                                            <div
                                                className={`swiper-slide ${activeImageIndex === idx ? 'active' : ''}`}
                                                key={`${imgSrc}-${idx}`}
                                                onClick={() => setActiveImageIndex(idx)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <img src={imgSrc} alt={product?.title || ''} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="product-photo-slider-wrap">
                                <div className="swiper product-photo-slider">
                                    <div className="swiper-wrapper">
                                        <div className="swiper-slide">
                                            <img src={images[activeImageIndex] || images[0]} alt={product?.title || ''} />
                                        </div>
                                    </div>

                                    {images.length > 1 && (
                                        <>
                                            <div
                                                className="slider-arrow slider-arrow--prev slider-arrow--absolute product-photo-arrow--prev"
                                                onClick={prevPhoto}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <svg width="8" height="13" viewBox="0 0 8 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        d="M0.499995 6.87866C0.499995 6.61266 0.604995 6.35866 0.792995 6.17166L5.793 1.17166C6.184 0.780656 6.816 0.780656 7.207 1.17166C7.598 1.56266 7.598 2.19466 7.207 2.58566L2.91399 6.87866L7.20699 11.1717C7.59799 11.5627 7.59799 12.1947 7.20699 12.5857C6.81599 12.9767 6.18399 12.9767 5.79299 12.5857L0.792995 7.58566C0.604995 7.39866 0.499995 7.14366 0.499995 6.87866Z"
                                                        fill="white"
                                                    />
                                                </svg>
                                            </div>
                                            <div
                                                className="slider-arrow slider-arrow--next slider-arrow--absolute product-photo-arrow--next"
                                                onClick={nextPhoto}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <svg width="8" height="13" viewBox="0 0 8 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        d="M7.8584 6.87916C7.8584 7.14516 7.7534 7.39916 7.5654 7.58616L2.5654 12.5862C2.1744 12.9772 1.5424 12.9772 1.1514 12.5862C0.760404 12.1952 0.760404 11.5632 1.1514 11.1722L5.4444 6.87916L1.1514 2.58616C0.760404 2.19516 0.760404 1.56316 1.1514 1.17216C1.5424 0.781156 2.1744 0.781156 2.5654 1.17216L7.5654 6.17216C7.7534 6.35916 7.8584 6.61416 7.8584 6.87916Z"
                                                        fill="white"
                                                    />
                                                </svg>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="product-info">
                            <div className="product-info__item">
                                <div className="product-title">{product?.title}</div>
                            </div>

                            <div className="product-info__item">
                                <div className="product-price">
                                    <div className="product-price__price">
                                        {formatPrice(product?.price)}
                                    </div>
                                    <div className="product-price__quantity">
                                        <div className="quantity">
                                            <button
                                                type="button"
                                                className="quantity__button quantity__button--minus"
                                                onClick={() => changeQuantity(quantity - 1)}
                                            >
                                                <svg width="10" height="1" viewBox="0 0 10 1" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <rect width="10" height="1" rx="0.5" fill="#B3B3B3" />
                                                </svg>
                                            </button>
                                            <input
                                                type="text"
                                                className="quantity__input"
                                                value={quantity}
                                                onChange={(e) => changeQuantity(e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                className="quantity__button quantity__button--plus"
                                                onClick={() => changeQuantity(quantity + 1)}
                                            >
                                                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        d="M4.99998 1.45801V4.99967M4.99998 4.99967V8.54134M4.99998 4.99967H1.45831M4.99998 4.99967H8.54165"
                                                        stroke="#B3B3B3"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="product-option-wrap">
                                    {options.length > 0 && (
                                        <div className="product-option">
                                            <div className="select-wrap">
                                                <div className="select-title">{labels.optionLabel}</div>
                                                <div className="select">
                                                    <select
                                                        name="option"
                                                        className="nice-select"
                                                        value={selectedOption}
                                                        onChange={(e) => setSelectedOption(e.target.value)}
                                                    >
                                                        {options.map((opt, idx) => {
                                                            const value = typeof opt === 'object' ? opt.value : opt;
                                                            const label = typeof opt === 'object' ? opt.label : opt;
                                                            return (
                                                                <option value={value} key={`${value}-${idx}`}>
                                                                    {label}
                                                                </option>
                                                            );
                                                        })}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        className="button"
                                        onClick={() => handleAddToCart()}
                                    >
                                        {labels.addToCart}
                                    </button>
                                </div>
                            </div>

                            <div className="product-info__item">
                                <div className="product-action-list">
                                    <a href="/contacts" className="product-action">
                                        <span className="product-action__icon">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path
                                                    d="M19.9995 15.9791V18.3877C20.0004 18.6113 19.9545 18.8327 19.8648 19.0375C19.775 19.2424 19.6434 19.4263 19.4783 19.5775C19.3132 19.7286 19.1183 19.8437 18.906 19.9154C18.6938 19.987 18.4689 20.0136 18.2457 19.9935C15.7702 19.725 13.3923 18.8808 11.3031 17.5286C9.35937 16.2959 7.71141 14.6512 6.47627 12.7113C5.11669 10.6168 4.27059 8.23206 4.00653 5.75036C3.98643 5.52834 4.01286 5.30457 4.08416 5.0933C4.15546 4.88203 4.27005 4.6879 4.42065 4.52325C4.57124 4.35861 4.75454 4.22706 4.95886 4.13699C5.16319 4.04691 5.38407 4.00029 5.60744 4.00008H8.02086C8.41128 3.99624 8.78977 4.13422 9.0858 4.3883C9.38182 4.64237 9.57517 4.99521 9.62981 5.38103C9.73168 6.15185 9.92059 6.9087 10.1929 7.63713C10.3012 7.9245 10.3246 8.23682 10.2604 8.53707C10.1963 8.83732 10.0472 9.11292 9.83093 9.33121L8.80925 10.3509C9.95446 12.3609 11.6221 14.0252 13.6361 15.1682L14.6578 14.1485C14.8765 13.9326 15.1527 13.7839 15.4535 13.7198C15.7544 13.6558 16.0673 13.6792 16.3552 13.7872C17.0851 14.059 17.8435 14.2476 18.6158 14.3492C19.0066 14.4042 19.3635 14.6007 19.6186 14.9012C19.8737 15.2017 20.0093 15.5853 19.9995 15.9791Z"
                                                    stroke="#6F6F75"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </span>
                                        <span className="product-action__text">{labels.callback}</span>
                                    </a>

                                    <button
                                        type="button"
                                        className="product-action"
                                        onClick={() => handleToggleWishlist()}
                                    >
                                        <span className="product-action__icon">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path
                                                    d="M19.1046 6.07287C18.6941 5.66926 18.2066 5.3491 17.6702 5.13067C17.1338 4.91223 16.5588 4.7998 15.9781 4.7998C15.3974 4.7998 14.8225 4.91223 14.286 5.13067C13.7496 5.3491 13.2621 5.66926 12.8517 6.07287L11.9998 6.91009L11.1478 6.07287C10.3187 5.25801 9.19404 4.80022 8.02141 4.80022C6.84877 4.80022 5.72417 5.25801 4.89498 6.07287C4.0658 6.88773 3.59998 7.99291 3.59998 9.14529C3.59998 10.2977 4.0658 11.4029 4.89498 12.2177L11.9998 19.1998L19.1046 12.2177C19.5152 11.8143 19.841 11.3353 20.0633 10.8082C20.2856 10.281 20.4 9.71594 20.4 9.14529C20.4 8.57466 20.2856 8.00961 20.0633 7.48243C19.841 6.95526 19.5152 6.47628 19.1046 6.07287Z"
                                                    stroke="#6F6F75"
                                                    strokeWidth="1.2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </span>
                                        <span className="product-action__text">{labels.addToWishlist}</span>
                                    </button>

                                    <a href="#reviews" className="product-action" onClick={openReviewsTab}>
                                        <span className="product-action__icon">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path
                                                    d="M12 21.5C17.2467 21.5 21.5 17.2467 21.5 12C21.5 6.75329 17.2467 2.5 12 2.5C6.75329 2.5 2.5 6.75329 2.5 12C2.5 13.5703 2.88098 15.0516 3.55556 16.3565L2.5 21.5L7.77778 20.5125C9.04968 21.1446 10.4833 21.5 12 21.5Z"
                                                    stroke="#6F6F75"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </span>
                                        <span className="product-action__text">{labels.leaveReview}</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="product-tabs">
                        <div
                            className={`product-tabs__item ${activeTab === 'description' ? 'active' : ''}`}
                            onClick={() => setActiveTab('description')}
                            style={{ cursor: 'pointer' }}
                        >
                            {labels.tabDescription}
                        </div>
                        <div
                            className={`product-tabs__item ${activeTab === 'characteristics' ? 'active' : ''}`}
                            onClick={() => setActiveTab('characteristics')}
                            style={{ cursor: 'pointer' }}
                        >
                            {labels.tabCharacteristics}
                        </div>
                        <div
                            className={`product-tabs__item ${activeTab === 'reviews' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reviews')}
                            style={{ cursor: 'pointer' }}
                        >
                            {labels.tabReviews} ({reviewItems.length})
                        </div>
                    </div>

                    <div className="product-blocks">
                        <div className={`product-blocks__item ${activeTab === 'description' ? 'active' : ''}`}>
                            <div className="text-block">
                                {product?.description ? (
                                    <div dangerouslySetInnerHTML={{ __html: product.description }} />
                                ) : (
                                    <p>{product?.title}</p>
                                )}
                            </div>
                        </div>

                        <div className={`product-blocks__item ${activeTab === 'characteristics' ? 'active' : ''}`}>
                            <div className="text-block">
                                {product?.characteristics ? (
                                    <div dangerouslySetInnerHTML={{ __html: product.characteristics }} />
                                ) : (
                                    <p>{labels.tabCharacteristics}</p>
                                )}
                            </div>
                        </div>

                        <div className={`product-blocks__item ${activeTab === 'reviews' ? 'active' : ''}`}>
                            {reviewItems.length > 0 && (
                                <div className="review-list">
                                    {reviewItems.map((rev, idx) => (
                                        <div className="review" key={rev.id ?? idx}>
                                            <div className="review__name-wrap">
                                                <div className="review__name">{rev.author || 'Ім’я'}</div>
                                                {rev.date && <div className="review__date">{rev.date}</div>}
                                            </div>
                                            <div className="review__text">{rev.text}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button
                                type="button"
                                className="button button--type2"
                                onClick={() => setReviewModalOpen(true)}
                            >
                                {labels.leaveReview}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {recommendedItems.length > 0 && (
                <section className="section">
                    <div className="container">
                        <div className="title">{labels.recommendedTitle}</div>
                        <div className="swiper product-slider">
                            <div className="swiper-wrapper">
                                {recommendedItems.map((item) => (
                                    <div className="swiper-slide" key={item.id}>
                                        <div className="product-card">
                                            <div className="product-card__header">
                                                <div
                                                    className="product-card__favorit"
                                                    onClick={() => handleToggleWishlist(item.id)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <rect x="0.5" y="0.5" width="37" height="37" rx="18.5" stroke="#BFE4FF" />
                                                        <path
                                                            d="M23.813 9.76147C21.8253 9.76147 20.0849 10.6162 19.0001 12.0611C17.9153 10.6162 16.1749 9.76147 14.1872 9.76147C12.605 9.76326 11.088 10.3926 9.96919 11.5114C8.85036 12.6303 8.22102 14.1472 8.21924 15.7295C8.21924 22.4675 18.2098 27.9215 18.6353 28.1467C18.7474 28.207 18.8728 28.2386 19.0001 28.2386C19.1274 28.2386 19.2528 28.207 19.3649 28.1467C19.7904 27.9215 29.781 22.4675 29.781 15.7295C29.7792 14.1472 29.1498 12.6303 28.031 11.5114C26.9122 10.3926 25.3952 9.76326 23.813 9.76147ZM19.0001 26.5873C17.2424 25.5631 9.75936 20.8975 9.75936 15.7295C9.76089 14.5556 10.2279 13.4302 11.0579 12.6002C11.888 11.7701 13.0133 11.3031 14.1872 11.3016C16.0594 11.3016 17.6313 12.2988 18.2878 13.9006C18.3458 14.0418 18.4445 14.1626 18.5713 14.2476C18.6982 14.3326 18.8474 14.378 19.0001 14.378C19.1528 14.378 19.302 14.3326 19.4289 14.2476C19.5557 14.1626 19.6544 14.0418 19.7124 13.9006C20.3689 12.2959 21.9408 11.3016 23.813 11.3016C24.9869 11.3031 26.1122 11.7701 26.9423 12.6002C27.7723 13.4302 28.2393 14.5556 28.2408 15.7295C28.2408 20.8898 20.7558 25.5622 19.0001 26.5873Z"
                                                            fill="#3D81B3"
                                                        />
                                                    </svg>
                                                </div>
                                            </div>
                                            <Link href={`/product/${item.slug}`} className="product-card__photo">
                                                <img src={item.image || '/img/product-card-photo.webp'} alt={item.title} />
                                            </Link>
                                            <div className="product-card__footer">
                                                <Link href={`/product/${item.slug}`} className="product-card__title">
                                                    {item.title}
                                                </Link>
                                                <div className="product-card__price">
                                                    {formatPrice(item.price)}
                                                </div>
                                                <button
                                                    type="button"
                                                    className="button"
                                                    onClick={() => handleAddToCart(item.id, 1, null)}
                                                >
                                                    {labels.addToCart}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            <section className="section section--type2">
                <div className="container">
                    <div className="title">{labels.blogTitle}</div>
                    <div className="blog-list">
                        {articles.map((post, idx) => (
                            <div className="blog-item" key={post.id ?? idx}>
                                <Link href={post.url || '/blog'} className="blog-item__photo">
                                    <img src={post.image || '/img/blog-item-photo.webp'} alt={post.title} />
                                </Link>
                                <Link href={post.url || '/blog'} className="blog-item__title">
                                    {post.title}
                                </Link>
                            </div>
                        ))}
                    </div>
                    <div className="button-center">
                        <Link href="/blog" className="button button--type2">
                            {labels.blogButton}
                        </Link>
                    </div>
                </div>
            </section>

            <div className={`modal-wrap ${reviewModalOpen ? 'active' : ''}`} id="modal-review">
                <div className="modal-scroll">
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-header__info">
                                <div className="modal-title">{labels.leaveReview}</div>
                            </div>
                            <div
                                className="modal-close modal-close--static"
                                onClick={() => setReviewModalOpen(false)}
                                style={{ cursor: 'pointer' }}
                            >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M15.7624 14.6534C16.0792 14.9703 16.0792 15.4455 15.7624 15.7624C15.6039 15.9208 15.3663 16 15.2079 16C15.0495 16 14.8119 15.9208 14.6534 15.7624L8 9.10888L1.34654 15.7624C1.18812 15.9208 0.950496 16 0.79208 16C0.633664 16 0.39604 15.9208 0.237624 15.7624C-0.079208 15.4455 -0.079208 14.9703 0.237624 14.6534L6.89112 8L0.237624 1.34654C-0.079208 1.0297 -0.079208 0.554456 0.237624 0.237624C0.554456 -0.079208 1.0297 -0.079208 1.34654 0.237624L8 6.89112L14.6534 0.237624C14.9703 -0.079208 15.4455 -0.079208 15.7624 0.237624C16.0792 0.554456 16.0792 1.0297 15.7624 1.34654L9.10888 8L15.7624 14.6534Z"
                                        fill="black"
                                    />
                                </svg>
                            </div>
                        </div>

                        <form className="form review-form" onSubmit={handleReviewSubmit}>
                            <div className="input-list">
                                <label className="input-wrap">
                                    <span className="input-title">Ваше ім’я</span>
                                    <span className="input">
                                        <input
                                            className="input__item"
                                            type="text"
                                            placeholder="Ваше ім’я"
                                            value={reviewerName}
                                            onChange={(e) => setReviewerName(e.target.value)}
                                        />
                                    </span>
                                </label>
                                <label className="input-wrap">
                                    <span className="input-title">Ваша поштова адреса</span>
                                    <span className="input">
                                        <input
                                            className="input__item"
                                            type="email"
                                            placeholder="Ваша поштова адреса"
                                            value={reviewerEmail}
                                            onChange={(e) => setReviewerEmail(e.target.value)}
                                        />
                                    </span>
                                </label>
                                <label className="input-wrap">
                                    <span className="input-title">
                                        Ваш номер телефону <span>(необов’язково)</span>
                                    </span>
                                    <span className="input">
                                        <input
                                            className="input__item"
                                            type="text"
                                            placeholder="Ваш номер телефону"
                                            value={reviewerPhone}
                                            onChange={(e) => setReviewerPhone(e.target.value)}
                                        />
                                    </span>
                                </label>
                                <label className="input-wrap">
                                    <span className="input-title">Відгук</span>
                                    <span className="input">
                                        <textarea
                                            className="input__item input__item--textarea"
                                            placeholder="Зміст вашого повідомлення"
                                            value={reviewerText}
                                            onChange={(e) => setReviewerText(e.target.value)}
                                        />
                                    </span>
                                </label>
                            </div>
                            <div className="form-button">
                                <button type="submit" className="button button--type2">
                                    Надіслати відгук
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}