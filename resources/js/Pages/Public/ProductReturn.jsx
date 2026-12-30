import { Link, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function ProductReturn({ page = {} }) {
    const { props } = usePage();
    const ui = props.uiText ?? {};

    const homeLabel = ui.breadcrumbs_home || '';
    const pageTitle = page?.title || ui.product_return_title || '';
    const pageContent = page?.content || '';

    return (
        <PublicLayout title={pageTitle}>
            <section className="">
                <div className="container">
                    <nav className="breadcrumbs" aria-label="Breadcrumb">
                        <ol>
                            <li>
                                <Link href="/">{homeLabel}</Link>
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
                            <li>{pageTitle}</li>
                        </ol>
                    </nav>

                    <div className="text-page-title">{pageTitle}</div>

                    <div className="text-page">
                        <div
                            className="text-block"
                            dangerouslySetInnerHTML={{ __html: pageContent }}
                        />
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}