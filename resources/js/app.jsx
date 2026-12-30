import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
const searchComponents = import.meta.glob('./Components/Public/SearchResults.jsx', { eager: true });

createInertiaApp({
    resolve: (name) => {
        if (name === 'Public/SearchResults') {
            const searchPage = searchComponents['./Components/Public/SearchResults.jsx'];
            if (!searchPage) {
                throw new Error('Inertia page not found: ./Components/Public/SearchResults.jsx');
            }
            return searchPage;
        }

        const pagePath = `./Pages/${name}.jsx`;
        const page = pages[pagePath];

        if (!page) {
            console.error('Inertia page not found:', pagePath, 'Available:', Object.keys(pages));
            throw new Error(`Inertia page not found: ${pagePath}`);
        }

        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});