import { useEffect, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Checkout({
    items = [],
    subtotal = 0,
    totalCount = 0,
    deliveryMethods = {},
    paymentMethods = {},
    lastOrder = null,
}) {
    const { props } = usePage();
    const cartError = props.flash?.cart_error;
    const authUser = props.auth?.user ?? null;

    const [deliveryMethod, setDeliveryMethod] = useState('courier');
    const [paymentMethod, setPaymentMethod] = useState('cod');

    const { data, setData, post, processing, errors, reset } = useForm({
        customer_name: authUser?.name ?? '',
        customer_email: authUser?.email ?? '',
        customer_phone: authUser?.phone ?? '',
        delivery_method: 'courier',
        delivery_branch: 'Львів 1',
        payment_method: 'cod',
        coupon_code: '',
    });

    useEffect(() => {
        if (!authUser) {
            return;
        }

        setData((prev) => ({
            ...prev,
            customer_name: prev.customer_name || authUser.name || '',
            customer_email: prev.customer_email || authUser.email || '',
            customer_phone: prev.customer_phone || authUser.phone || '',
        }));
    }, [authUser]);

    useEffect(() => {
        document.body.style.overflow = '';
        document.body.style.overflowY = 'auto';
        document.documentElement.style.overflow = '';
        document.documentElement.style.overflowY = 'auto';
        document.body.classList.remove(
            'no-scroll',
            'lock',
            'overflow-hidden',
            'cart-open',
            'modal-open'
        );
        document.documentElement.classList.remove(
            'no-scroll',
            'lock',
            'overflow-hidden',
            'cart-open',
            'modal-open'
        );
    }, []);

    useEffect(() => {
        if (lastOrder) {
            reset();
            setDeliveryMethod('courier');
            setPaymentMethod('cod');
        }
    }, [lastOrder, reset]);

    useEffect(() => {
        if (!lastOrder && items.length === 0) {
            router.visit('/catalog', { replace: true });
        }
    }, [items.length, lastOrder]);

    const deliveryPrice = Number(deliveryMethods[deliveryMethod]?.price ?? 0);
    const grandTotal = Number(subtotal) + deliveryPrice;

    const handleDeliveryChange = (key) => {
        setDeliveryMethod(key);
        setData('delivery_method', key);
    };

    const handlePaymentChange = (key) => {
        setPaymentMethod(key);
        setData('payment_method', key);
    };

    const updateQty = (productId, nextQty, maxStock) => {
        const clamped = Math.max(0, Math.min(nextQty, maxStock));
        router.post(
            `/cart/update/${productId}`,
            { quantity: clamped },
            { preserveScroll: true }
        );
    };

    const removeItem = (productId) => {
        router.post(`/cart/remove/${productId}`, {}, { preserveScroll: true });
    };

    const submitOrder = (e) => {
        e.preventDefault();
        post('/checkout', { preserveScroll: true });
    };

    return (
        <PublicLayout title="Оформлення замовлення">
            <main>
                <section>
                    <div className="container">
                        <nav className="breadcrumbs" aria-label="Breadcrumb">
                            <ol>
                                <li><Link href="/">Головна</Link></li>
                                <li><Link href="/catalog">Каталог</Link></li>
                                <li>Оформлення замовлення</li>
                            </ol>
                        </nav>

                        {cartError && (
                            <div className="alert alert--error" style={{ marginBottom: 16 }}>
                                {cartError}
                            </div>
                        )}

                        {lastOrder ? (
                            <div className="checkout-success" style={{
                                maxWidth: 640,
                                margin: '24px auto',
                                padding: 32,
                                border: '1px solid #e5e7eb',
                                borderRadius: 12,
                                background: '#fff',
                                textAlign: 'center',
                            }}>
                                <div className="title" style={{ marginBottom: 12 }}>
                                    Замовлення #{lastOrder.id} прийнято
                                </div>
                                <p style={{ marginBottom: 20, color: '#4b5563' }}>
                                    Дякуємо, {lastOrder.customer_name}. Ми зв’яжемося з вами за номером{' '}
                                    <strong>{lastOrder.customer_phone}</strong>.
                                </p>
                                <div style={{ textAlign: 'left', marginBottom: 24, lineHeight: 1.7 }}>
                                    <div><strong>Доставка:</strong> {lastOrder.delivery_label}</div>
                                    {lastOrder.delivery_branch && (
                                        <div><strong>Відділення:</strong> {lastOrder.delivery_branch}</div>
                                    )}
                                    <div><strong>Оплата:</strong> {lastOrder.payment_label}</div>
                                    <div><strong>До сплати:</strong> {lastOrder.total}₴</div>
                                </div>
                                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                                    <Link href="/catalog" className="button">
                                        До каталогу
                                    </Link>
                                    <Link href="/" className="button button--type2">
                                        На головну
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={submitOrder} className="checkout-wrap">
                                <div className="checkout">
                                    <div className="title">Оформлення замовлення</div>

                                    <div className="checkout-block">
                                        <div className="checkout-block__title">Ваші контактні дані</div>
                                        <div className="form">
                                            <div className="input-list">
                                                <label className="input-wrap">
                                                    <span className="input">
                                                        <input
                                                            className="input__item"
                                                            type="text"
                                                            placeholder="Ваше ім’я та прізвище"
                                                            value={data.customer_name}
                                                            onChange={(e) => setData('customer_name', e.target.value)}
                                                            required
                                                        />
                                                    </span>
                                                    {errors.customer_name && (
                                                        <span className="input-notification">{errors.customer_name}</span>
                                                    )}
                                                </label>

                                                <label className="input-wrap">
                                                    <span className="input">
                                                        <input
                                                            className="input__item"
                                                            type="email"
                                                            placeholder="Ваш email"
                                                            value={data.customer_email}
                                                            onChange={(e) => setData('customer_email', e.target.value)}
                                                            required
                                                        />
                                                    </span>
                                                    {errors.customer_email && (
                                                        <span className="input-notification">{errors.customer_email}</span>
                                                    )}
                                                </label>

                                                <label className="input-wrap">
                                                    <span className="input">
                                                        <input
                                                            className="input__item"
                                                            type="text"
                                                            placeholder="Ваш номер телефону"
                                                            value={data.customer_phone}
                                                            onChange={(e) => setData('customer_phone', e.target.value)}
                                                            required
                                                        />
                                                    </span>
                                                    {errors.customer_phone && (
                                                        <span className="input-notification">{errors.customer_phone}</span>
                                                    )}
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="checkout-block">
                                        <div className="checkout-block__title">Доставка</div>
                                        <div className="form">
                                            <div className="input-list">
                                                {Object.entries(deliveryMethods).map(([key, meta]) => (
                                                    <label key={key} className="checkbox checkbox--radio">
                                                        <input
                                                            type="radio"
                                                            className="hidden-element"
                                                            name="delivery_method"
                                                            checked={deliveryMethod === key}
                                                            onChange={() => handleDeliveryChange(key)}
                                                        />
                                                        <span className="checkbox__box">
                                                            <span className="checkbox__box-icon">
                                                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                                                    <circle cx="7" cy="7" r="6.5" fill="#153155" stroke="#153155" />
                                                                </svg>
                                                            </span>
                                                        </span>
                                                        <span className="checkbox__title">
                                                            <span>{meta.label}</span>
                                                            <span className={meta.price === 0 ? 'green' : ''}>
                                                                {meta.price === 0 ? 'Безкоштовно' : `${meta.price}₴`}
                                                            </span>
                                                        </span>
                                                    </label>
                                                ))}

                                                {deliveryMethod === 'nova_poshta' && (
                                                    <div className="delivery-line">
                                                        <div className="select-wrap">
                                                            <div className="select">
                                                                <select
                                                                    name="delivery_branch"
                                                                    value={data.delivery_branch}
                                                                    onChange={(e) => setData('delivery_branch', e.target.value)}
                                                                >
                                                                    <option value="Львів 1">Львів 1</option>
                                                                    <option value="Львів 2">Львів 2</option>
                                                                    <option value="Львів 3">Львів 3</option>
                                                                    <option value="Львів 4">Львів 4</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="checkout-block">
                                        <div className="checkout-block__title">Оплата</div>
                                        <div className="form">
                                            <div className="input-list">
                                                {Object.entries(paymentMethods).map(([key, label]) => (
                                                    <label key={key} className="checkbox checkbox--radio">
                                                        <input
                                                            type="radio"
                                                            className="hidden-element"
                                                            name="payment_method"
                                                            checked={paymentMethod === key}
                                                            onChange={() => handlePaymentChange(key)}
                                                        />
                                                        <span className="checkbox__box">
                                                            <span className="checkbox__box-icon">
                                                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                                                    <circle cx="7" cy="7" r="6.5" fill="#153155" stroke="#153155" />
                                                                </svg>
                                                            </span>
                                                        </span>
                                                        <span className="checkbox__title">
                                                            <span>{label}</span>
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="checkout-cart">
                                    <div className="title">Загальний кошик</div>

                                    <div className="checkout-product-list">
                                        {items.map((item) => (
                                            <div key={item.id} className="checkout-product">
                                                <button
                                                    type="button"
                                                    className="checkout-product__delete"
                                                    onClick={() => removeItem(item.id)}
                                                    aria-label="Видалити товар"
                                                >
                                                    ×
                                                </button>

                                                <Link href={`/product/${item.slug}`} className="checkout-product__photo">
                                                    <img src={item.image} alt={item.title} />
                                                </Link>

                                                <div className="checkout-product__info">
                                                    <Link href={`/product/${item.slug}`} className="checkout-product__title">
                                                        {item.title}
                                                    </Link>

                                                    <div className="checkout-product__line">
                                                        <div className="quantity">
                                                            <button
                                                                type="button"
                                                                className="quantity__button quantity__button--minus"
                                                                disabled={item.quantity <= 1}
                                                                onClick={() => updateQty(item.id, item.quantity - 1, item.stock)}
                                                            >
                                                                −
                                                            </button>

                                                            <input
                                                                type="text"
                                                                className="quantity__input"
                                                                value={item.quantity}
                                                                readOnly
                                                            />

                                                            <button
                                                                type="button"
                                                                className="quantity__button quantity__button--plus"
                                                                disabled={item.quantity >= item.stock}
                                                                onClick={() => updateQty(item.id, item.quantity + 1, item.stock)}
                                                            >
                                                                +
                                                            </button>
                                                        </div>

                                                        <div className="checkout-product__price">
                                                            {item.line_total}₴
                                                        </div>
                                                    </div>

                                                    <small style={{ color: '#6b7280' }}>
                                                        На складі: {item.stock} шт.
                                                    </small>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="checkout-code">
                                        <label className="input-wrap">
                                            <span className="input-title">Є купон на знижку?</span>
                                            <span className="input">
                                                <input
                                                    className="input__item"
                                                    type="text"
                                                    placeholder="Введіть код купона"
                                                    value={data.coupon_code}
                                                    onChange={(e) => setData('coupon_code', e.target.value)}
                                                />
                                            </span>
                                        </label>
                                    </div>

                                    <div className="checkout-price-wrap">
                                        <div className="checkout-price-info">
                                            <div className="checkout-price-title">До сплати</div>
                                            <div className="checkout-price">
                                                <span>{totalCount} товари на суму </span>
                                                {grandTotal}₴
                                            </div>
                                        </div>
                                        <div className="checkout-price-text">
                                            Податки включено, доставка: {deliveryPrice === 0 ? 'безкоштовно' : `${deliveryPrice}₴`}
                                        </div>
                                        <button
                                            type="submit"
                                            className="button"
                                            disabled={processing || items.length === 0}
                                        >
                                            {processing ? 'Оформлення...' : 'Замовити'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}