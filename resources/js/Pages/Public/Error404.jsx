import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Error404({ page = null }) {
    const code = page?.code ?? null;
    const title = page?.title ?? null;
    const description = page?.description ?? null;
    const buttonText = page?.button_text ?? null;
    const buttonUrl = page?.button_url ?? null;

    const handleBack = (e) => {
        if (!buttonUrl && window.history.length > 1) {
            e.preventDefault();
            window.history.back();
        }
    };

    const pageTitle = title || code || '404';

    return (
        <PublicLayout title={pageTitle}>
            <section className="error-page-section">
                <div className="container">
                    <div className="error-page">
                        {code && (
                            <div className="error-page__code">
                                {code}
                            </div>
                        )}

                        {title && (
                            <div className="error-page__title">
                                {title}
                            </div>
                        )}

                        {description && (
                            <div className="error-page__text">
                                {description}
                            </div>
                        )}

                        {buttonText && (
                            <div className="error-page__button">
                                {buttonUrl ? (
                                    <Link href={buttonUrl} className="button">
                                        {buttonText}
                                    </Link>
                                ) : (
                                    <a
                                        href="#back"
                                        className="button"
                                        onClick={handleBack}
                                    >
                                        {buttonText}
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}