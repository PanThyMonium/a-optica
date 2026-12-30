import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function Wishlist({ products = [], cartIds = [] }) {
    const { props } = usePage();
    const ui = props.uiText ?? {};
    const sharedCartIds = Array.isArray(props.cart?.ids) ? props.cart.ids : cartIds;
    const cartIdSet = new Set(sharedCartIds.map(Number));

    const [busyProductId, setBusyProductId] = useState(null);
    const items = Array.isArray(products) ? products : [];

    const labels = {
        home: ui.breadcrumbs_home || 'Головна',
        title: ui.wishlist_title || 'Список бажань',
        emptyText: ui.wishlist_empty || 'У списку бажань поки немає товарів.',
        catalogLink: ui.search_catalog_link || 'Перейти до каталогу',
        removeText: ui.wishlist_remove || 'Прибрати',
        addToCart: ui.add_to_cart || 'В корзину',
        inCart: ui.in_cart || 'В корзині',
    };

    const handleRemove = (productId) => {
        router.post(`/wishlist/toggle/${productId}`, {}, { preserveScroll: true });
    };

    const handleAddToCart = (productId) => {
        if (busyProductId === productId) return;
        setBusyProductId(productId);
        router.post(
            `/cart/add/${productId}`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyProductId(null),
            }
        );
    };

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '';
        return `${Number(price).toLocaleString('uk-UA')} ₴`;
    };

    return (
        <PublicLayout title={labels.title}>
            <section className="catalog-section">
                <div className="container">
                    <nav className="breadcrumbs" aria-label="Breadcrumb">
                        <ol>
                            <li><Link href="/">{labels.home}</Link></li>
                            <li>
                                <svg width="5" height="9" viewBox="0 0 5 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" clipRule="evenodd"
                                        d="M0.146447 0.146447C0.341709 -0.0488155 0.658291 -0.0488155 0.853553 0.146447L4.14645 3.43934C4.73223 4.02513 4.73223 4.97487 4.14645 5.56066L0.853553 8.85355C0.658291 9.04882 0.341709 9.04882 0.146447 8.85355C-0.0488155 8.65829 -0.0488155 8.34171 0.146447 8.14645L3.43934 4.85355C3.6346 4.65829 3.6346 4.34171 3.43934 4.14645L0.146447 0.853553C-0.0488155 0.658291 -0.0488155 0.341709 0.146447 0.146447Z"
                                        fill="#6F6F75" />
                                </svg>
                            </li>
                            <li>{labels.title}</li>
                        </ol>
                    </nav>

                    {items.length > 0 ? (
                        <div className="text-block">
                            <div className="container wishlist-page">
                                <div className="product-list">
                                    {items.map((product) => {
                                        const isInCart = cartIdSet.has(Number(product.id));
                                        return (
                                            <div className="product-card" key={product.id}>
                                                <Link href={`/product/${product.slug}`} className="product-card__photo">
                                                    <img
                                                        src={product.image || '/img/product-card-photo.webp'}
                                                        alt={product.title}
                                                    />
                                                </Link>
                                                <div className="product-card__footer">
                                                    <Link href={`/product/${product.slug}`} className="product-card__title">
                                                        {product.title}
                                                    </Link>
                                                    <div className="product-card__price">
                                                        {formatPrice(product.price)}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`button ${isInCart ? 'button--type2 is-in-cart active' : ''}`}
                                                        disabled={busyProductId === product.id}
                                                        onClick={() => handleAddToCart(product.id)}
                                                        style={
                                                            isInCart
                                                                ? {
                                                                      backgroundColor: '#153155',
                                                                      borderColor: '#153155',
                                                                      color: '#FFFFFF',
                                                                  }
                                                                : undefined
                                                        }
                                                    >
                                                        {isInCart ? labels.inCart : labels.addToCart}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="button button--secondary"
                                                        onClick={() => handleRemove(product.id)}
                                                    >
                                                        {labels.removeText}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="catalog-text">
                            {labels.emptyText} <Link href="/catalog">{labels.catalogLink}</Link>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}