import { Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function SearchResults({ query = '', sort = '1', products }) {
    const { props } = usePage();
    const ui = props.uiText ?? {};

    const items = Array.isArray(products) ? products : (products?.data ?? []);
    const links = Array.isArray(products) ? [] : (products?.links ?? []);

    const labels = {
        home: ui.breadcrumbs_home || 'Головна',
        searchPrefix: ui.search_prefix || 'Пошук',
        resultsTitle: ui.search_results_title || 'Результати пошуку',
        resultsForPrefix: ui.search_results_for || 'Результат пошуку',
        sortBy: ui.sort_by || 'Сортувати за:',
        sortNewest: ui.sort_newest || 'Найновіші',
        sortOldest: ui.sort_oldest || 'Найстаріші',
        sortCheapest: ui.sort_cheapest || 'Найдишевші',
        sortExpensive: ui.sort_expensive || 'Найдорощі',
        addToCart: ui.add_to_cart || 'В корзину',
        notFoundText: ui.search_not_found || 'нічого не знайдено спробуйде знайти в',
        catalogLinkText: ui.search_catalog_link || 'каталозі',
    };

    const pageTitle = query
        ? `${labels.searchPrefix}: ${query}`
        : labels.resultsTitle;

    const headingTitle = query
        ? `${labels.resultsForPrefix}: «${query}»`
        : labels.resultsTitle;

    const handleSortChange = (e) => {
        const baseUrl = query
            ? `/search/${encodeURIComponent(query)}`
            : '/search';

        router.get(
            baseUrl,
            { sort: e.target.value },
            { preserveState: true }
        );
    };

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '';
        return `${Number(price).toLocaleString('uk-UA')} ₴`;
    };

    return (
        <PublicLayout title={pageTitle}>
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
                            <li>{pageTitle}</li>
                        </ol>
                    </nav>

                    <div className="catalog-title">{headingTitle}</div>

                    {items.length > 0 ? (
                        <>
                            <div className="catalog-header">
                                <div className="catalog-header__item">
                                    <div className="catalog-header__title">
                                        {labels.sortBy}
                                    </div>
                                    <div className="select-wrap">
                                        <div className="select select--type2">
                                            <select
                                                name="select"
                                                className="nice-select"
                                                value={sort}
                                                onChange={handleSortChange}
                                            >
                                                <option value="1">{labels.sortNewest}</option>
                                                <option value="2">{labels.sortOldest}</option>
                                                <option value="3">{labels.sortCheapest}</option>
                                                <option value="4">{labels.sortExpensive}</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="catalog-wrap">
                                <div className="catalog">
                                    <div className="catalog-list">
                                        {items.map((product) => (
                                            <div className="product-card" key={product.id}>
                                                <Link href={`/product/${product.slug}`} className="product-card__photo">
                                                    <img src="/img/product-card-photo.webp" alt={product.title} />
                                                </Link>
                                                <div className="product-card__footer">
                                                    <Link href={`/product/${product.slug}`} className="product-card__title">
                                                        {product.title}
                                                    </Link>
                                                    <div className="product-card__price">
                                                        {formatPrice(product.price)}
                                                    </div>
                                                    <button type="button" className="button">
                                                        {labels.addToCart}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {links.length > 3 && (
                                        <div className="pagination">
                                            {links.map((link, index) => {
                                                const isPrev = index === 0;
                                                const isNext = index === links.length - 1;

                                                if (!link.url) {
                                                    return (
                                                        <span
                                                            key={index}
                                                            className={`pagination-item ${!isPrev && !isNext ? 'pagination-item--disable' : ''}`}
                                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                                        />
                                                    );
                                                }

                                                return (
                                                    <Link
                                                        key={index}
                                                        href={link.url}
                                                        className={`pagination-item ${link.active ? 'active' : ''}`}
                                                        preserveScroll
                                                    >
                                                        {isPrev ? '‹' : isNext ? '›' : link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="catalog-text">
                            {labels.notFoundText} <Link href="/catalog">{labels.catalogLinkText}</Link>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}