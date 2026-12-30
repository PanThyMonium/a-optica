import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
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

function EyeIcons() {
    return (
        <>
            <svg className="icon-eye-open" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M10 4.03906C6.17879 4.03906 2.71351 6.12968 0.15649 9.52541C-0.0521632 9.80361 -0.0521632 10.1923 0.15649 10.4705C2.71351 13.8703 6.17879 15.9609 10 15.9609C13.8212 15.9609 17.2865 13.8703 19.8435 10.4746C20.0522 10.1964 20.0522 9.8077 19.8435 9.5295C17.2865 6.12968 13.8212 4.03906 10 4.03906ZM10.2741 14.1976C7.73755 14.3572 5.64284 12.2665 5.80239 9.72588C5.93331 7.63117 7.63118 5.9333 9.72589 5.80238C12.2625 5.64283 14.3572 7.73345 14.1976 10.2741C14.0626 12.3647 12.3647 14.0626 10.2741 14.1976ZM10.1473 12.2584C8.78081 12.3443 7.65163 11.2192 7.74164 9.85271C7.81119 8.72353 8.72763 7.81118 9.85681 7.73754C11.2233 7.65162 12.3525 8.77671 12.2625 10.1432C12.1888 11.2765 11.2724 12.1888 10.1473 12.2584Z"
                    fill="black"
                />
            </svg>
            <svg className="icon-eye-closed" width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M16.3952 15.0095L3.60379 2.21853L3.60106 2.2154C3.53181 2.14671 3.4497 2.09234 3.35944 2.05538C3.26917 2.01842 3.17251 1.99961 3.07497 2.00001C2.97744 2.00041 2.88093 2.02001 2.79097 2.05771C2.70101 2.0954 2.61936 2.15045 2.55067 2.2197C2.48198 2.28895 2.42761 2.37105 2.39065 2.46132C2.35369 2.55158 2.33488 2.64825 2.33527 2.74578C2.33608 2.94277 2.41511 3.13137 2.55497 3.27009L3.67489 4.39001C2.31673 5.32019 1.14769 6.49996 0.229965 7.86657C0.0801019 8.08784 0 8.34894 0 8.61618C0 8.88342 0.0801019 9.14453 0.229965 9.36579C2.57254 12.833 6.28622 14.8642 9.99989 14.8388C11.2028 14.8432 12.3977 14.6429 13.5335 14.2466L15.3464 16.0595C15.4861 16.1947 15.6732 16.2697 15.8675 16.2684C16.0619 16.267 16.248 16.1895 16.3858 16.0525C16.5237 15.9154 16.6022 15.7297 16.6046 15.5354C16.607 15.341 16.5331 15.1535 16.3987 15.0131L16.3952 15.0095ZM9.99989 12.8228C9.29629 12.8226 8.60398 12.646 7.98622 12.3092C7.36846 11.9724 6.84496 11.4862 6.46355 10.8949C6.08214 10.3037 5.85499 9.62627 5.80286 8.92461C5.75073 8.22295 5.87528 7.51941 6.16512 6.87829L7.33504 8.04821C7.24081 8.49227 7.25902 8.95284 7.38802 9.38808C7.51702 9.82331 7.75272 10.2194 8.07371 10.5404C8.3947 10.8614 8.79081 11.0971 9.22604 11.2261C9.66127 11.3551 10.1218 11.3733 10.5659 11.2791L11.7358 12.449C11.1905 12.6962 10.5986 12.8237 9.99989 12.8228ZM19.7698 7.86462C17.4272 4.39548 13.7136 2.36423 9.99989 2.38962C8.79697 2.38526 7.60207 2.58551 6.46629 2.98181L8.26317 4.77868C9.04289 4.42582 9.91163 4.31898 10.7536 4.47238C11.5956 4.62578 12.3708 5.03215 12.976 5.63732C13.5812 6.2425 13.9876 7.01773 14.141 7.85972C14.2944 8.7017 14.1875 9.57045 13.8347 10.3502L16.3245 12.84C17.6829 11.91 18.8521 10.7302 19.7698 9.36345C19.9196 9.14222 19.9996 8.88119 19.9996 8.61403C19.9996 8.34687 19.9196 8.08584 19.7698 7.86462Z"
                    fill="black"
                />
                <path
                    d="M9.99985 5.89062C9.80963 5.89065 9.61993 5.91055 9.43384 5.95L12.6647 9.18047C12.7489 8.78356 12.7435 8.37284 12.6487 7.97831C12.5538 7.58379 12.3721 7.21543 12.1167 6.90013C11.8613 6.58484 11.5387 6.33058 11.1725 6.15592C10.8062 5.98127 10.4056 5.89063 9.99985 5.89062Z"
                    fill="black"
                />
            </svg>
        </>
    );
}

function CopyIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M6.57637 0.75C5.77133 0.75 5.06692 1.21913 4.72393 1.89661C4.62432 2.06878 4.59717 2.27346 4.64847 2.46563C4.69977 2.6578 4.82531 2.82173 4.99747 2.92134C5.16963 3.02095 5.37431 3.04809 5.56649 2.99679C5.75866 2.94549 5.92258 2.81996 6.0222 2.6478C6.09306 2.40685 6.30566 2.24669 6.57495 2.24669H15.1738C15.5055 2.24669 15.7493 2.49047 15.7493 2.82354V11.4224C15.7532 11.5409 15.7189 11.6574 15.6516 11.7549C15.5842 11.8524 15.4873 11.9256 15.3751 11.9639C15.2855 12.0109 15.2064 12.0756 15.1425 12.154C15.0785 12.2324 15.0311 12.323 15.003 12.4202C14.9749 12.5174 14.9667 12.6193 14.9789 12.7197C14.9912 12.8201 15.0236 12.9171 15.0742 13.0047C15.1249 13.0923 15.1927 13.1688 15.2736 13.2295C15.3545 13.2903 15.4469 13.334 15.5451 13.3582C15.6434 13.3824 15.7455 13.3865 15.8454 13.3702C15.9452 13.3539 16.0408 13.3177 16.1263 13.2635C16.791 12.9163 17.2502 12.2176 17.2502 11.4224V2.82354C17.2502 1.68543 16.3105 0.75 15.1738 0.75H6.57637ZM2.82613 4.50165C1.68944 4.50165 0.749756 5.43709 0.749756 6.57378V15.1741C0.749756 16.3122 1.68944 17.2476 2.82613 17.2476H11.4236C12.5617 17.2476 13.5014 16.3122 13.5014 15.1741V6.5752C13.5014 5.4385 12.5617 4.50307 11.4236 4.50307L2.82613 4.50165ZM2.82613 5.99835H11.4236C11.7567 5.99835 12.0005 6.24213 12.0005 6.57378V15.1741C12.0028 15.2505 11.9895 15.3266 11.9614 15.3976C11.9332 15.4687 11.8908 15.5332 11.8368 15.5872C11.7827 15.6413 11.7182 15.6837 11.6471 15.7118C11.5761 15.74 11.5 15.7533 11.4236 15.7509H2.82613C2.74986 15.7531 2.67395 15.7397 2.60306 15.7114C2.53218 15.6832 2.46781 15.6407 2.41392 15.5867C2.36003 15.5327 2.31776 15.4682 2.28969 15.3973C2.26162 15.3263 2.24835 15.2504 2.2507 15.1741V6.5752C2.2507 6.24354 2.49448 5.99976 2.82613 5.99976V5.99835Z"
                fill="white"
            />
        </svg>
    );
}

function WaveLine() {
    return (
        <div className="promocodes-item__percent-line">
            <svg width="13" height="9" viewBox="0 0 13 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6.5 9C5.61041 5.34927 4.25267 3.51773 -9.53674e-07 0L13 0C8.57759 3.39732 7.18456 4.97816 6.5 9Z" fill="white" />
            </svg>
            <svg width="13" height="9" viewBox="0 0 13 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6.5 0C7.38959 3.65073 8.74733 5.48227 13 9H0C4.42241 5.60268 5.81544 4.02184 6.5 0Z" fill="white" />
            </svg>
        </div>
    );
}

function ArrowDownIcon() {
    return (
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M0.214286 1.21428L4.5 5.5C4.64286 5.64286 4.78571 5.71429 5 5.71429C5.21429 5.71429 5.35714 5.64286 5.5 5.5L9.78571 1.21429C10.0714 0.928571 10.0714 0.5 9.78571 0.214286C9.5 -0.0714286 9.07143 -0.0714287 8.78571 0.214286L5 4L1.21429 0.214285C0.928572 -0.0714294 0.5 -0.0714294 0.214286 0.214285C-0.0714283 0.499999 -0.0714284 0.928571 0.214286 1.21428Z"
                fill="black"
            />
        </svg>
    );
}

const TAB_LABELS = {
    profile: 'Акаунт',
    orders: 'Замовлення',
    codes: 'Купони',
};

export default function Account({ user, tab = 'profile', orders = [], codes = [] }) {
    const { flash } = usePage().props;

    const [showPass, setShowPass] = useState({
        current: false,
        next: false,
        confirm: false,
    });
    const [copiedCodeId, setCopiedCodeId] = useState(null);
    const [openOrderIds, setOpenOrderIds] = useState([]);

    const profileForm = useForm({
        name: user?.name ?? '',
        phone: user?.phone ?? '',
        email: user?.email ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const logoutForm = useForm({});

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.put('/account/profile', { preserveScroll: true });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put('/account/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handleLogout = (e) => {
        e.preventDefault();
        logoutForm.post('/logout');
    };

    const handleCopyCode = async (item) => {
        try {
            await navigator.clipboard.writeText(item.code);
            setCopiedCodeId(item.id);
            setTimeout(() => setCopiedCodeId((prev) => (prev === item.id ? null : prev)), 2000);
        } catch {
            // ігноруємо, якщо буфер обміну недоступний
        }
    };

    const toggleOrder = (orderId) => {
        setOpenOrderIds((prev) =>
            prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
        );
    };

    const currentLabel = TAB_LABELS[tab] ?? 'Акаунт';

    return (
        <PublicLayout>
            <Head title={`${currentLabel} — Особистий кабінет`} />

            <section>
                <div className="container">
                    <nav className="breadcrumbs" aria-label="Breadcrumb">
                        <ol>
                            <li><Link href="/">Головна</Link></li>
                            <li><ChevronIcon /></li>
                            <li><Link href="/account">Особистий кабінет</Link></li>
                            <li><ChevronIcon /></li>
                            <li>{currentLabel}</li>
                        </ol>
                    </nav>

                    <div className="personal-account-wrap">
                        <div className="personal-account-nav">
                            <Link
                                href="/account"
                                className={`personal-account-nav__item ${tab === 'profile' ? 'active' : ''}`}
                            >
                                Акаунт
                            </Link>
                            <Link
                                href="/account/orders"
                                className={`personal-account-nav__item ${tab === 'orders' ? 'active' : ''}`}
                            >
                                Замовлення
                            </Link>
                            <Link
                                href="/account/codes"
                                className={`personal-account-nav__item ${tab === 'codes' ? 'active' : ''}`}
                            >
                                Купони
                            </Link>
                            <button
                                type="button"
                                className="personal-account-nav__item personal-account-nav__item--log-out"
                                onClick={handleLogout}
                                disabled={logoutForm.processing}
                            >
                                Вийти
                            </button>
                        </div>

                        <div className="personal-account">
                            {tab === 'profile' && (
                                <div className="personal-account-form-list">
                                    <form className="form personal-account-form" onSubmit={submitProfile} noValidate>
                                        <div className="input-list">
                                            <div className="form-title">Особисті дані</div>

                                            {flash?.status === 'profile-updated' && (
                                                <div className="input-notification input-notification--success">
                                                    Зміни збережено.
                                                </div>
                                            )}

                                            <label className="input-wrap">
                                                <span className="input">
                                                    <input
                                                        className="input__item"
                                                        type="text"
                                                        placeholder="Ваше ім’я та прізвище"
                                                        value={profileForm.data.name}
                                                        onChange={(e) => profileForm.setData('name', e.target.value)}
                                                    />
                                                </span>
                                                {profileForm.errors.name && (
                                                    <span className="input-notification">{profileForm.errors.name}</span>
                                                )}
                                            </label>

                                            <label className="input-wrap">
                                                <span className="input">
                                                    <input
                                                        className="input__item"
                                                        type="text"
                                                        placeholder="Ваш номер телефону"
                                                        value={profileForm.data.phone}
                                                        onChange={(e) => profileForm.setData('phone', e.target.value)}
                                                    />
                                                </span>
                                                {profileForm.errors.phone && (
                                                    <span className="input-notification">{profileForm.errors.phone}</span>
                                                )}
                                            </label>

                                            <label className="input-wrap">
                                                <span className="input">
                                                    <input
                                                        className="input__item"
                                                        type="email"
                                                        placeholder="Ваш email"
                                                        value={profileForm.data.email}
                                                        onChange={(e) => profileForm.setData('email', e.target.value)}
                                                    />
                                                </span>
                                                {profileForm.errors.email && (
                                                    <span className="input-notification">{profileForm.errors.email}</span>
                                                )}
                                            </label>

                                            <div className="form-button form-button--left">
                                                <button
                                                    type="submit"
                                                    className="button button--type2"
                                                    disabled={profileForm.processing}
                                                >
                                                    {profileForm.processing ? 'Збереження...' : 'Зберегти зміни'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>

                                    <form className="form personal-account-form" onSubmit={submitPassword} noValidate>
                                        <div className="input-list">
                                            <div className="form-title">Зміна пароля</div>

                                            {flash?.status === 'password-updated' && (
                                                <div className="input-notification input-notification--success">
                                                    Пароль оновлено.
                                                </div>
                                            )}

                                            <label className="input-wrap">
                                                <span className="input">
                                                    <input
                                                        className="input__item"
                                                        type={showPass.current ? 'text' : 'password'}
                                                        placeholder="Введіть поточний пароль"
                                                        value={passwordForm.data.current_password}
                                                        onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                                    />
                                                    <button
                                                        type="button"
                                                        className={`input__icon input__icon--right input__icon--password ${showPass.current ? 'is-visible' : ''}`}
                                                        onClick={() => setShowPass((p) => ({ ...p, current: !p.current }))}
                                                        aria-label="Показати поточний пароль"
                                                    >
                                                        <EyeIcons />
                                                    </button>
                                                </span>
                                                {passwordForm.errors.current_password && (
                                                    <span className="input-notification">
                                                        {passwordForm.errors.current_password}
                                                    </span>
                                                )}
                                            </label>

                                            <label className="input-wrap">
                                                <span className="input">
                                                    <input
                                                        className="input__item"
                                                        type={showPass.next ? 'text' : 'password'}
                                                        placeholder="Введіть новий пароль"
                                                        value={passwordForm.data.password}
                                                        onChange={(e) => passwordForm.setData('password', e.target.value)}
                                                    />
                                                    <button
                                                        type="button"
                                                        className={`input__icon input__icon--right input__icon--password ${showPass.next ? 'is-visible' : ''}`}
                                                        onClick={() => setShowPass((p) => ({ ...p, next: !p.next }))}
                                                        aria-label="Показати новий пароль"
                                                    >
                                                        <EyeIcons />
                                                    </button>
                                                </span>
                                                {passwordForm.errors.password && (
                                                    <span className="input-notification">{passwordForm.errors.password}</span>
                                                )}
                                            </label>

                                            <label className="input-wrap">
                                                <span className="input">
                                                    <input
                                                        className="input__item"
                                                        type={showPass.confirm ? 'text' : 'password'}
                                                        placeholder="Повторіть новий пароль"
                                                        value={passwordForm.data.password_confirmation}
                                                        onChange={(e) =>
                                                            passwordForm.setData('password_confirmation', e.target.value)
                                                        }
                                                    />
                                                    <button
                                                        type="button"
                                                        className={`input__icon input__icon--right input__icon--password ${showPass.confirm ? 'is-visible' : ''}`}
                                                        onClick={() => setShowPass((p) => ({ ...p, confirm: !p.confirm }))}
                                                        aria-label="Показати повторення пароля"
                                                    >
                                                        <EyeIcons />
                                                    </button>
                                                </span>
                                                {passwordForm.errors.password_confirmation && (
                                                    <span className="input-notification">
                                                        {passwordForm.errors.password_confirmation}
                                                    </span>
                                                )}
                                            </label>

                                            <div className="form-button form-button--left">
                                                <button
                                                    type="submit"
                                                    className="button button--type2"
                                                    disabled={passwordForm.processing}
                                                >
                                                    {passwordForm.processing ? 'Збереження...' : 'Зберегти зміни'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {tab === 'codes' && (
                                <>
                                    <div className="personal-account-title">Ваші купони</div>

                                    {codes.length === 0 ? (
                                        <p>У вас поки немає доступних купонів.</p>
                                    ) : (
                                        <div className="promocodes-list">
                                            {codes.map((item) => (
                                                <div key={item.id} className="promocodes-item">
                                                    <div className="promocodes-item__percent">
                                                        <span>{item.discount_label ?? '-20%'}</span>
                                                        Знижка
                                                        <WaveLine />
                                                    </div>
                                                    <div className="promocodes-item__body">
                                                        <div className="promocodes-item__info">
                                                            <p>{item.title ?? 'Знижка до -20% при'}</p>
                                                            <p>{item.subtitle ?? 'мінімальні покупці 500грн'}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className={`promocodes-item__code ${copiedCodeId === item.id ? 'is-copied' : ''}`}
                                                            onClick={() => handleCopyCode(item)}
                                                        >
                                                            <span>{item.code}</span>
                                                            <CopyIcon />
                                                            <div className="promocodes-item__code-info">Код скопійовано</div>
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}

                            {tab === 'orders' && (
                                <>
                                    <div className="personal-account-title">Мої замовлення</div>

                                    {orders.length === 0 ? (
                                        <p>Замовлень ще немає.</p>
                                    ) : (
                                        <div className="order-history">
                                            <div className="order-history-header">
                                                <div className="order-history-header__item">Номер</div>
                                                <div className="order-history-header__item">Кількість</div>
                                                <div className="order-history-header__item">Сума</div>
                                                <div className="order-history-header__item">Статус</div>
                                                <div className="order-history-header__item">Доставка</div>
                                            </div>

                                            <div className="order-history-list">
                                                {orders.map((order) => {
                                                    const isOpen = openOrderIds.includes(order.id);
                                                    const statusClass = order.status_color ?? 'blue';
                                                    const orderItems = Array.isArray(order.items) ? order.items : [];

                                                    return (
                                                        <div
                                                            key={order.id}
                                                            className={`order-history-block ${isOpen ? 'is-open active' : ''}`}
                                                        >
                                                            <div className="order-history-item">
                                                                <div className="order-history-item__item">
                                                                    <strong>№{order.number ?? order.id}</strong>
                                                                    {order.date}
                                                                </div>
                                                                <div className="order-history-item__item">
                                                                    {order.items_count} шт
                                                                </div>
                                                                <div className="order-history-item__item">
                                                                    {order.total}
                                                                </div>
                                                                <div className="order-history-item__item">
                                                                    <strong className={statusClass}>{order.status_label}</strong>
                                                                </div>
                                                                <div className="order-history-item__item order-history-item__item--type2">
                                                                    <div className="order-history-item__delivery">
                                                                        {order.delivery ?? 'Нова пошта'}
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        className="order-history-item__more"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            toggleOrder(order.id);
                                                                        }}
                                                                    >
                                                                        <span>{isOpen ? 'Згорнути' : 'Детальніше'}</span>
                                                                        <ArrowDownIcon />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div
                                                                className={`order-history-product-list ${isOpen ? 'is-open active' : ''}`}
                                                                style={{ display: isOpen ? 'flex' : 'none' }}
                                                            >
                                                                <div className="order-history-product-header">
                                                                    <div className="order-history-product-header__item">
                                                                        <strong>Товари в замовленні</strong>
                                                                    </div>
                                                                    <div className="order-history-product-header__item">Ціна</div>
                                                                    <div className="order-history-product-header__item">Кількість</div>
                                                                    <div className="order-history-product-header__item">Всього</div>
                                                                </div>

                                                                {orderItems.length === 0 ? (
                                                                    <div className="order-history-product">
                                                                        <div className="order-history-product__item">
                                                                            Деталі позицій замовлення відсутні.
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    orderItems.map((item, idx) => (
                                                                        <div key={item.id ?? idx} className="order-history-product">
                                                                            <div className="order-history-product__info">
                                                                                <Link
                                                                                    href={item.url ?? '#'}
                                                                                    className="order-history-product__photo"
                                                                                >
                                                                                    {item.image && <img src={item.image} alt={item.title ?? ''} />}
                                                                                </Link>
                                                                                <Link
                                                                                    href={item.url ?? '#'}
                                                                                    className="order-history-product__title"
                                                                                >
                                                                                    {item.title}
                                                                                </Link>
                                                                            </div>
                                                                            <div className="order-history-product__item">
                                                                                <div className="order-history-product__item-title">Ціна:</div>
                                                                                {item.price}
                                                                            </div>
                                                                            <div className="order-history-product__item">
                                                                                <div className="order-history-product__item-title">Кількість:</div>
                                                                                {item.qty}
                                                                            </div>
                                                                            <div className="order-history-product__item">
                                                                                <div className="order-history-product__item-title">Всього:</div>
                                                                                {item.total}
                                                                            </div>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}