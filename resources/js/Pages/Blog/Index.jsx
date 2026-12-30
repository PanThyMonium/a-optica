import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

function ChevronIcon() {
    return (
        <svg width="5" height="9" viewBox="0 0 5 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M0.146447 0.146447C0.341709 -0.0488155 0.658291 -0.0488155 0.853553 0.146447L4.14645 3.43934C4.73223 4.02513 4.73223 4.97487 4.14645 5.56066L0.853553 8.85355C0.658291 9.04882 0.341709 9.04882 0.146447 8.85355C-0.0488155 8.65829 -0.0488155 8.34171 0.146447 8.14645L3.43934 4.85355C3.6346 4.65829 3.6346 4.34171 3.43934 4.14645L0.146447 0.853553C-0.0488155 0.658291 -0.0488155 0.341709 0.146447 0.146447Z"
                fill="#6F6F75"
            />
        </svg>
    );
}

export default function BlogIndex({ posts = [] }) {
    return (
        <PublicLayout>
            <Head title="Блог" />

            <section className="section section--type2">
                <div className="container">
                    <nav className="breadcrumbs" aria-label="Breadcrumb">
                        <ol>
                            <li>
                                <Link href="/">Головна</Link>
                            </li>
                            <li>
                                <ChevronIcon />
                            </li>
                            <li>Блог</li>
                        </ol>
                    </nav>

                    <div className="title">Корисні статті та новини</div>

                    <div className="blog-list">
                        {posts.length === 0 ? (
                            <p>Статей поки немає.</p>
                        ) : (
                            posts.map((post) => (
                                <div key={post.id} className="blog-item">
                                    <Link href={`/blog/${post.slug}`} className="blog-item__photo">
                                        <img src={post.image} alt={post.title} />
                                    </Link>
                                    <Link href={`/blog/${post.slug}`} className="blog-item__title">
                                        {post.title}
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}