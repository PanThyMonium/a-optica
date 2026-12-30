import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

function RangeIcon({ src, alt }) {
    const cleanSrc = String(src || '').trim();
    if (!cleanSrc) return null;

    return (
        <div
            className="range-products__icon"
            style={{
                width: '80px',
                height: '80px',
                margin: '0 auto 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            }}
        >
            <img
                src={cleanSrc}
                alt={alt || ''}
                style={{
                    maxWidth: '80px',
                    maxHeight: '80px',
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                }}
            />
        </div>
    );
}

export default function About({ page = {} }) {
    const title = String(page.title || '').trim();
    const description = String(page.description || '').trim();
    const photo = String(page.photo || '').trim();
    const rangeTitle = String(page.range_title || '').trim();
    const rangeItems = Array.isArray(page.range_items) ? page.range_items : [];
    const servicesTitle = String(page.services_title || '').trim();
    const servicesItems = Array.isArray(page.services_items) ? page.services_items : [];

    return (
        <PublicLayout title={title || 'Про нас'}>
            <Head title={title || 'Про нас'} />

            <section className="">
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
                            <li>Про нас</li>
                        </ol>
                    </nav>

                    {(photo || title || description) && (
                        <div className="about-us">
                            {photo && (
                                <div className="about-us__photo">
                                    <img src={photo} alt={title || 'Про нас'} />
                                </div>
                            )}
                            {title && <div className="about-us__title">{title}</div>}
                            {description && (
                                <div className="about-us__text">{description}</div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {(rangeTitle || rangeItems.length > 0) && (
                <section className="section">
                    <div className="container">
                        {rangeTitle && <div className="title">{rangeTitle}</div>}
                        {rangeItems.length > 0 && (
                            <div className="range-products-list">
                                {rangeItems.map((item, idx) => (
                                    <div key={idx} className="range-products">
                                        <RangeIcon src={item.image} alt={item.title} />
                                        {item.title && (
                                            <div className="range-products__title">{item.title}</div>
                                        )}
                                        {item.text && (
                                            <div className="range-products__text">{item.text}</div>
                                        )}
                                        {item.url && (
                                            <Link href={item.url} className="button button--type2">
                                                {item.button_text || 'Дізнатися більше'}
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {(servicesTitle || servicesItems.length > 0) && (
                <section className="section">
                    <div className="container">
                        {servicesTitle && <div className="title">{servicesTitle}</div>}
                        {servicesItems.length > 0 && (
                            <div className="complex-services-list">
                                {servicesItems.map((item, idx) => (
                                    <div key={idx} className="complex-services-item">
                                        {item.title && (
                                            <div className="complex-services-item__title">{item.title}</div>
                                        )}
                                        {item.text && (
                                            <div className="complex-services-item__text">{item.text}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}