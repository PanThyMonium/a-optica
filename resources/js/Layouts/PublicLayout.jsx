import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Header from '../Components/Public/Header';
import Footer from '../Components/Public/Footer';

function unlockBodyScroll() {
    document.documentElement.style.overflow = '';
    document.documentElement.style.paddingRight = '';
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.paddingRight = '';
    document.body.classList.remove('is-cart-open', 'modal-open', 'no-scroll', 'overflow-hidden');
}

export default function PublicLayout({ title = 'Сайт', children }) {
    const { siteSettings, cart = { items: [], count: 0, total: 0 } } = usePage().props;
    const [cartOpen, setCartOpen] = useState(false);

    const cartItems = Array.isArray(cart.items) ? cart.items : [];
    const totalPrice = Number(cart.total ?? 0);

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '0 ₴';
        return `${Number(price).toLocaleString('uk-UA')} ₴`;
    };

    const updateQuantity = (productId, nextQty) => {
        if (nextQty <= 0) {
            router.post(`/cart/remove/${productId}`, {}, { preserveScroll: true, preserveState: true });
            return;
        }

        router.post(
            `/cart/update/${productId}`,
            { quantity: nextQty },
            { preserveScroll: true, preserveState: true }
        );
    };

    const removeItem = (productId) => {
        router.post(`/cart/remove/${productId}`, {}, { preserveScroll: true, preserveState: true });
    };

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setCartOpen(false);
        };

        if (cartOpen) {
            document.addEventListener('keydown', onKeyDown);
            document.body.style.overflow = 'hidden';
        } else {
            unlockBodyScroll();
        }

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            unlockBodyScroll();
        };
    }, [cartOpen]);

    useEffect(() => {
        const offStart = router.on('start', (event) => {
            const url = event?.detail?.visit?.url?.pathname || '';
            const isCartAction = url.startsWith('/cart/');

            if (!isCartAction) {
                setCartOpen(false);
                unlockBodyScroll();
            }
        });

        const offFinish = router.on('finish', (event) => {
            const url = event?.detail?.visit?.url?.pathname || '';
            if (!url.startsWith('/cart/')) {
                unlockBodyScroll();
            }
        });

        return () => {
            offStart();
            offFinish();
            unlockBodyScroll();
        };
    }, []);

    return (
        <div className="wrapper">
            <Head title={title} />

            <Header settings={siteSettings} onOpenCart={() => setCartOpen(true)} />

            <main>{children}</main>

            <Footer settings={siteSettings} />

            <style>{`
                .cart-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 9995;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    background: rgba(15, 23, 42, 0.58);
                    backdrop-filter: blur(3px);
                }
                .cart-dialog {
                    width: 100%;
                    max-width: 620px;
                    max-height: calc(100vh - 40px);
                    display: flex;
                    flex-direction: column;
                    background: #fff;
                    border-radius: 16px;
                    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.3);
                    overflow: hidden;
                }
                .cart-dialog__header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 18px 22px;
                    border-bottom: 1px solid #e5e7eb;
                }
                .cart-dialog__title {
                    margin: 0;
                    font-size: 19px;
                    font-weight: 700;
                    color: #153155;
                }
                .cart-dialog__close {
                    width: 36px;
                    height: 36px;
                    border: 0;
                    border-radius: 10px;
                    background: #f1f5f9;
                    color: #0f172a;
                    font-size: 22px;
                    line-height: 1;
                    cursor: pointer;
                }
                .cart-dialog__close:hover {
                    background: #e2e8f0;
                }
                .cart-dialog__body {
                    padding: 18px 22px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                }
                .cart-item-row {
                    display: grid;
                    grid-template-columns: 84px 1fr auto;
                    gap: 14px;
                    align-items: center;
                    padding-bottom: 14px;
                    border-bottom: 1px solid #eef2f6;
                }
                .cart-item-row__photo {
                    width: 84px;
                    height: 64px;
                    border-radius: 10px;
                    overflow: hidden;
                    background: #f8fafc;
                    display: block;
                }
                .cart-item-row__photo img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .cart-item-row__title {
                    display: block;
                    font-weight: 600;
                    color: #0f172a;
                    text-decoration: none;
                    margin-bottom: 4px;
                }
                .cart-item-row__price {
                    font-size: 14px;
                    color: #475569;
                }
                .cart-qty {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    margin-top: 8px;
                    padding: 3px 10px;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                }
                .cart-qty button {
                    border: 0;
                    background: transparent;
                    font-size: 16px;
                    font-weight: 700;
                    color: #153155;
                    cursor: pointer;
                    padding: 0 4px;
                }
                .cart-item-row__right {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                    gap: 10px;
                }
                .cart-item-row__remove {
                    border: 0;
                    background: transparent;
                    color: #64748b;
                    font-size: 20px;
                    line-height: 1;
                    cursor: pointer;
                }
                .cart-item-row__remove:hover {
                    color: #b91c1c;
                }
                .cart-item-row__subtotal {
                    font-weight: 700;
                    color: #0f172a;
                    white-space: nowrap;
                }
                .cart-dialog__footer {
                    padding: 16px 22px 20px;
                    border-top: 1px solid #e5e7eb;
                    background: #f8fafc;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .cart-dialog__total {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    font-size: 17px;
                    color: #0f172a;
                }
                .cart-dialog__actions {
                    display: flex;
                    justify-content: flex-end;
                }
                .cart-empty {
                    text-align: center;
                    padding: 28px 12px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 14px;
                }
                @media (max-width: 560px) {
                    .cart-item-row {
                        grid-template-columns: 68px 1fr;
                    }
                    .cart-item-row__right {
                        grid-column: 1 / -1;
                        flex-direction: row;
                        justify-content: space-between;
                        align-items: center;
                    }
                }
            `}</style>

            {cartOpen && (
                <div
                    id="modal-cart"
                    className="cart-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Кошик"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setCartOpen(false);
                    }}
                >
                    <div className="cart-dialog">
                        <div className="cart-dialog__header">
                            <h2 className="cart-dialog__title">Кошик</h2>
                            <button
                                type="button"
                                className="cart-dialog__close"
                                onClick={() => setCartOpen(false)}
                                aria-label="Закрити кошик"
                            >
                                ×
                            </button>
                        </div>

                        <div className="cart-dialog__body">
                            {cartItems.length > 0 ? (
                                cartItems.map((item) => (
                                    <div className="cart-item-row" key={item.id}>
                                        <Link
                                            href={`/product/${item.slug}`}
                                            className="cart-item-row__photo"
                                            onClick={() => setCartOpen(false)}
                                        >
                                            <img
                                                src={item.image || '/img/product-card-photo.webp'}
                                                alt={item.title}
                                            />
                                        </Link>

                                        <div>
                                            <Link
                                                href={`/product/${item.slug}`}
                                                className="cart-item-row__title"
                                                onClick={() => setCartOpen(false)}
                                            >
                                                {item.title}
                                            </Link>
                                            <div className="cart-item-row__price">
                                                {formatPrice(item.price)}
                                            </div>
                                            <div className="cart-qty">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    aria-label="Зменшити кількість"
                                                >
                                                    −
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    aria-label="Збільшити кількість"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        <div className="cart-item-row__right">
                                            <button
                                                type="button"
                                                className="cart-item-row__remove"
                                                onClick={() => removeItem(item.id)}
                                                aria-label="Видалити"
                                            >
                                                ×
                                            </button>
                                            <div className="cart-item-row__subtotal">
                                                {formatPrice(item.subtotal ?? item.price * item.quantity)}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="cart-empty">
                                    <p>Ваш кошик порожній.</p>
                                    <Link
                                        href="/catalog"
                                        className="button button--type2"
                                        onClick={() => setCartOpen(false)}
                                    >
                                        Перейти до каталогу
                                    </Link>
                                </div>
                            )}
                        </div>

                        {cartItems.length > 0 && (
                            <div className="cart-dialog__footer">
                                <div className="cart-dialog__total">
                                    <span>Разом:</span>
                                    <strong>{formatPrice(totalPrice)}</strong>
                                </div>
                                <div className="cart-dialog__actions">
                                    <Link
                                        href="/checkout"
                                        className="button button--type2"
                                        onClick={() => setCartOpen(false)}
                                    >
                                        Оформити замовлення
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}