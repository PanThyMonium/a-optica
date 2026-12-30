import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

function getInitialSearchQuery() {
    if (typeof window === 'undefined') return '';

    const match = window.location.pathname.match(/^\/search\/(.+)$/);
    if (match && match[1]) {
        try {
            return decodeURIComponent(match[1]);
        } catch {
            return match[1];
        }
    }

    return new URLSearchParams(window.location.search).get('q') || '';
}

export default function Header({ settings, onOpenCart }) {
    const { props } = usePage();
    const currentSettings = settings ?? props.siteSettings ?? {};
    const ui = props.uiText ?? {};
    const wishlistCount = Number(props.wishlistCount ?? 0);
    const cartCount = Number(props.cart?.count ?? 0);

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openDropdownIndex, setOpenDropdownIndex] = useState(null);
    const [searchQuery, setSearchQuery] = useState(getInitialSearchQuery);

    const headerMenu = Array.isArray(currentSettings.header_menu)
        ? currentSettings.header_menu
        : [];

    const logoSrc = currentSettings.header_logo || '';
    const searchPlaceholder =
        currentSettings.header_search_placeholder ??
        ui.header_search_placeholder ??
        '';
    const ctaText = currentSettings.header_cta_text || '';
    const ctaUrl = currentSettings.header_cta_url || '';

    const submitSearch = (e) => {
        if (e) e.preventDefault();
        const trimmed = searchQuery.trim();
        const targetUrl = trimmed
            ? `/search/${encodeURIComponent(trimmed)}`
            : '/search';
        router.get(targetUrl);
    };

    const openWishlist = () => {
        router.get('/wishlist');
    };

    const openCart = () => {
        if (typeof onOpenCart === 'function') {
            onOpenCart();
        }
    };

    const openAccount = () => {
        router.get('/account');
    };

    return (
        <>
            <div className="fake-header" />
            <div
                className={`close-bg ${mobileMenuOpen ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
            />

            <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
                <div className="mobile-menu__inside">
                    {headerMenu.length > 0 && (
                        <div className="mobile-menu-nav">
                            {headerMenu.map((item, index) => {
                                const children = Array.isArray(item.children) ? item.children : [];
                                const isOpen = openDropdownIndex === index;

                                if (children.length > 0) {
                                    return (
                                        <div key={`mob-menu-${index}`} className="mobile-menu-nav__item">
                                            <div
                                                className="mobile-menu-nav__item-header"
                                                onClick={() => setOpenDropdownIndex(isOpen ? null : index)}
                                            >
                                                {item.label}
                                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" clipRule="evenodd"
                                                        d="M5 3.93935L8.46967 0.469684C8.76256 0.176791 9.23744 0.176791 9.53033 0.469684C9.82322 0.762578 9.82322 1.23745 9.53033 1.53034L5.88388 5.17679C5.39573 5.66495 4.60427 5.66495 4.11612 5.17679L0.46967 1.53034C0.176777 1.23745 0.176777 0.762578 0.46967 0.469684C0.762563 0.176791 1.23744 0.176791 1.53033 0.469684L5 3.93935Z"
                                                        fill="#153155" />
                                                </svg>
                                            </div>
                                            {isOpen && (
                                                <div className="mobile-menu-nav__item-drop">
                                                    {children.map((child, childIdx) => (
                                                        <Link
                                                            key={`mob-child-${index}-${childIdx}`}
                                                            href={child.url || '#'}
                                                            className="mobile-menu-nav__item"
                                                            onClick={() => setMobileMenuOpen(false)}
                                                        >
                                                            {child.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <Link
                                        key={`mob-menu-${index}`}
                                        href={item.url || '#'}
                                        className="mobile-menu-nav__item"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    )}

                    <div className="soc">
                        {currentSettings.social_facebook && (
                            <a href={currentSettings.social_facebook} className="soc__item" target="_blank" rel="noreferrer">Facebook</a>
                        )}
                        {currentSettings.social_instagram && (
                            <a href={currentSettings.social_instagram} className="soc__item" target="_blank" rel="noreferrer">Instagram</a>
                        )}
                        {currentSettings.social_pinterest && (
                            <a href={currentSettings.social_pinterest} className="soc__item" target="_blank" rel="noreferrer">Pinterest</a>
                        )}
                        {currentSettings.social_tiktok && (
                            <a href={currentSettings.social_tiktok} className="soc__item" target="_blank" rel="noreferrer">TikTok</a>
                        )}
                    </div>
                </div>
            </div>

            <header>
                <div className="container">
                    <div className="header">
                        <div className="header-left">
                            <a href="/" className="logo">
                                {logoSrc && <img src={logoSrc} alt="" />}
                            </a>
                        </div>

                        <div className="header-right">
                            <div className="header-top">
                                <form className="header-search" onSubmit={submitSearch}>
                                    <input
                                        className="header-search__item"
                                        type="text"
                                        placeholder={searchPlaceholder}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <div
                                        className="header-search__icon"
                                        onClick={submitSearch}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <svg width="15" height="17" viewBox="0 0 15 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M14 14.5L11.1 11.6M12.6667 7.83333C12.6667 10.7789 10.2789 13.1667 7.33333 13.1667C4.38781 13.1667 2 10.7789 2 7.83333C2 4.88781 4.38781 2.5 7.33333 2.5C10.2789 2.5 12.6667 4.88781 12.6667 7.83333Z"
                                                stroke="#B3B3B3" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                </form>

                                {ctaText && (
                                    <a href={ctaUrl || '#'} className="header-button">
                                        {ctaText}
                                    </a>
                                )}

                                <div className="header-actions">
                                    <div
                                        className="header-actions__item"
                                        onClick={openWishlist}
                                        style={{ cursor: 'pointer', position: 'relative' }}
                                    >
                                        {wishlistCount > 0 && (
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    top: '-6px',
                                                    right: '-8px',
                                                    minWidth: '17px',
                                                    height: '17px',
                                                    padding: '0 4px',
                                                    borderRadius: '999px',
                                                    backgroundColor: '#3D81B3',
                                                    color: '#FFFFFF',
                                                    fontSize: '10px',
                                                    fontWeight: 600,
                                                    lineHeight: '17px',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {wishlistCount}
                                            </span>
                                        )}
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M15.9205 5.06089C15.5784 4.72455 15.1722 4.45775 14.7252 4.27572C14.2782 4.09369 13.799 4 13.3151 4C12.8312 4 12.3521 4.09369 11.905 4.27572C11.458 4.45775 11.0518 4.72455 10.7098 5.06089L9.99982 5.75857L9.28988 5.06089C8.5989 4.38184 7.66172 4.00035 6.68453 4.00035C5.70733 4.00035 4.77016 4.38184 4.07917 5.06089C3.38819 5.73994 3 6.66092 3 7.62124C3 8.58157 3.38819 9.50255 4.07917 10.1816L9.99982 16L15.9205 10.1816C16.2627 9.84543 16.5342 9.44628 16.7194 9.00697C16.9047 8.56765 17 8.09678 17 7.62124C17 7.14571 16.9047 6.67484 16.7194 6.23552C16.5342 5.79621 16.2627 5.39706 15.9205 5.06089Z"
                                                stroke="#5A5A6A" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                    <div
                                        className="header-actions__item header-actions__item--open-modal-cart"
                                        onClick={openCart}
                                        style={{ cursor: 'pointer', position: 'relative' }}
                                    >
                                        {cartCount > 0 && (
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    top: '-6px',
                                                    right: '-8px',
                                                    minWidth: '17px',
                                                    height: '17px',
                                                    padding: '0 4px',
                                                    borderRadius: '999px',
                                                    backgroundColor: '#153155',
                                                    color: '#FFFFFF',
                                                    fontSize: '10px',
                                                    fontWeight: 600,
                                                    lineHeight: '17px',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {cartCount}
                                            </span>
                                        )}
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M1 2H3.90909L5.85818 11.5643C5.92469 11.8931 6.10684 12.1885 6.37276 12.3988C6.63868 12.609 6.97142 12.7207 7.31273 12.7143H14.3818C14.7231 12.7207 15.0559 12.609 15.3218 12.3988C15.5877 12.1885 15.7699 11.8931 15.8364 11.5643L17 5.57143H4.63636M7.54546 16.2857C7.54546 16.6802 7.21984 17 6.81818 17C6.41652 17 6.09091 16.6802 6.09091 16.2857C6.09091 15.8912 6.41652 15.5714 6.81818 15.5714C7.21984 15.5714 7.54546 15.8912 7.54546 16.2857ZM15.5455 16.2857C15.5455 16.6802 15.2198 17 14.8182 17C14.4165 17 14.0909 16.6802 14.0909 16.2857C14.0909 15.8912 14.4165 15.5714 14.8182 15.5714C15.2198 15.5714 15.5455 15.8912 15.5455 16.2857Z"
                                                stroke="#5A5A6A" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                    <div
                                        className="header-actions__item"
                                        onClick={openAccount}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M16.6666 17.5V15.8333C16.6666 14.9493 16.3154 14.1014 15.6903 13.4763C15.0651 12.8512 14.2173 12.5 13.3332 12.5H6.66659C5.78253 12.5 4.93469 12.8512 4.30956 13.4763C3.68444 14.1014 3.33325 14.9493 3.33325 15.8333V17.5M13.3332 5.83333C13.3332 7.67428 11.8409 9.16667 9.99991 9.16667C8.15897 9.16667 6.66659 7.67428 6.66659 5.83333C6.66659 3.99238 8.15897 2.5 9.99991 2.5C11.8409 2.5 13.3332 3.99238 13.3332 5.83333Z"
                                                stroke="#5A5A6A" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                    <div
                                        className="header-actions__item mobile-menu-toggler"
                                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                                    >
                                        <div className="mobile-menu-toggler__inside">
                                            <span />
                                            <span />
                                            <span />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {headerMenu.length > 0 && (
                                <div className="nav">
                                    {headerMenu.map((item, index) => {
                                        const children = Array.isArray(item.children) ? item.children : [];

                                        if (children.length > 0) {
                                            return (
                                                <div key={`nav-${index}`} className="nav__item">
                                                    <div className="nav__item-header">
                                                        {item.label}
                                                        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <path fillRule="evenodd" clipRule="evenodd"
                                                                d="M4.29289 5C4.68342 5.39052 5.31658 5.39052 5.70711 5L9.35355 1.35355C9.54882 1.15829 9.54882 0.841708 9.35355 0.646446C9.15829 0.451183 8.84171 0.451183 8.64645 0.646446L5 4.29289L1.35355 0.646446C1.15829 0.451183 0.841709 0.451183 0.646447 0.646446C0.451184 0.841708 0.451184 1.15829 0.646447 1.35355L4.29289 5Z"
                                                                fill="#153155" />
                                                        </svg>
                                                    </div>
                                                    <div className="nav__item-drop">
                                                        {children.map((child, childIdx) => (
                                                            <Link key={`nav-child-${index}-${childIdx}`} href={child.url || '#'} className="nav__item">
                                                                {child.label}
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        }

                                        return (
                                            <Link key={`nav-${index}`} href={item.url || '#'} className="nav__item">
                                                {item.label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    <form className="header-search mob" onSubmit={submitSearch}>
                        <input
                            className="header-search__item"
                            type="text"
                            placeholder={searchPlaceholder}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <div
                            className="header-search__icon"
                            onClick={submitSearch}
                            style={{ cursor: 'pointer' }}
                        >
                            <svg width="15" height="17" viewBox="0 0 15 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M14 14.5L11.1 11.6M12.6667 7.83333C12.6667 10.7789 10.2789 13.1667 7.33333 13.1667C4.38781 13.1667 2 10.7789 2 7.83333C2 4.88781 4.38781 2.5 7.33333 2.5C10.2789 2.5 12.6667 4.88781 12.6667 7.83333Z"
                                    stroke="#B3B3B3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </form>
                </div>
            </header>
        </>
    );
}