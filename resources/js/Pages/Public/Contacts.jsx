import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

function LocationPinIcon() {
    return (
        <svg width="16" height="19" viewBox="0 0 16 19" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M14.9 7.86362C14.9 13.5909 7.7 18.5 7.7 18.5C7.7 18.5 0.5 13.5909 0.5 7.86362C0.5 5.91068 1.25857 4.03772 2.60882 2.65676C3.95912 1.27581 5.79044 0.5 7.7 0.5C9.60956 0.5 11.4409 1.27581 12.7912 2.65676C14.1414 4.03772 14.9 5.91068 14.9 7.86362Z"
                stroke="#153155"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M7.6998 10.3173C9.02526 10.3173 10.0998 9.21838 10.0998 7.86274C10.0998 6.50716 9.02526 5.4082 7.6998 5.4082C6.37434 5.4082 5.2998 6.50716 5.2998 7.86274C5.2998 9.21838 6.37434 10.3173 7.6998 10.3173Z"
                stroke="#153155"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function ClockIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M8 5.5V10L11 11.5M15.5 10C15.5 14.1422 12.1422 17.5 8 17.5C3.85787 17.5 0.5 14.1422 0.5 10C0.5 5.85787 3.85787 2.5 8 2.5C12.1422 2.5 15.5 5.85787 15.5 10Z"
                stroke="#153155"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function PhoneIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M16.6659 13.3146V15.3218C16.6667 15.5081 16.6284 15.6926 16.5537 15.8633C16.4788 16.034 16.3692 16.1873 16.2316 16.3133C16.094 16.4392 15.9316 16.5351 15.7547 16.5949C15.5778 16.6545 15.3904 16.6767 15.2044 16.6599C13.1415 16.4362 11.1599 15.7327 9.41892 14.6059C7.79915 13.5786 6.42585 12.208 5.39657 10.5914C4.26358 8.84603 3.5585 6.85875 3.33845 4.79066C3.3217 4.60565 3.34372 4.41917 3.40314 4.24311C3.46256 4.06705 3.55805 3.90528 3.68355 3.76807C3.80904 3.63087 3.96179 3.52125 4.13206 3.44619C4.30233 3.37112 4.4864 3.33227 4.67254 3.3321H6.68372C7.00907 3.3289 7.32448 3.44388 7.57117 3.65561C7.81786 3.86734 7.97898 4.16137 8.02452 4.48289C8.10941 5.12524 8.26683 5.75595 8.49376 6.36297C8.58401 6.60245 8.60351 6.86271 8.55001 7.11292C8.49659 7.36313 8.37234 7.5928 8.19212 7.7747L7.34072 8.62445C8.29506 10.2994 9.68476 11.6864 11.3631 12.6389L12.2145 11.7891C12.3968 11.6092 12.6269 11.4853 12.8776 11.4319C13.1283 11.3785 13.3891 11.398 13.629 11.488C14.2373 11.7145 14.8693 11.8717 15.5128 11.9564C15.8385 12.0022 16.1359 12.1659 16.3485 12.4164C16.5611 12.6668 16.6741 12.9864 16.6659 13.3146Z"
                stroke="#153155"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function Contacts({ locations = [] }) {
    const list = Array.isArray(locations) ? locations : [];

    const cities = useMemo(() => {
        const unique = [];
        list.forEach((item) => {
            if (item?.city && !unique.includes(item.city)) {
                unique.push(item.city);
            }
        });
        return unique;
    }, [list]);

    const [selectedCity, setSelectedCity] = useState('all');
    const [activeLocation, setActiveLocation] = useState(list[0] ?? null);
    const [bookingLocation, setBookingLocation] = useState(null);
    const [bookingForm, setBookingForm] = useState({ name: '', phone: '', comment: '' });
    const [bookingSent, setBookingSent] = useState(false);

    const selectRef = useRef(null);

    const filteredLocations = useMemo(() => {
        if (selectedCity === 'all') return list;
        return list.filter((item) => item.city === selectedCity);
    }, [list, selectedCity]);

    useEffect(() => {
        const $ = window.jQuery;
        const el = selectRef.current;
        if (!$ || !el || typeof $.fn?.niceSelect !== 'function') return;

        const $el = $(el);
        if (!$el.next('.nice-select').length) {
            $el.niceSelect();
        } else {
            $el.niceSelect('update');
        }

        const handleChange = () => {
            const val = String($el.val() || 'all');
            setSelectedCity(val);
            if (val !== 'all') {
                const firstInCity = list.find((item) => item.city === val);
                if (firstInCity) setActiveLocation(firstInCity);
            }
        };

        $el.off('change.contactsCity').on('change.contactsCity', handleChange);
        return () => {
            $el.off('change.contactsCity');
        };
    }, [list]);

    useEffect(() => {
        const $ = window.jQuery;
        if ($ && selectRef.current && typeof $.fn?.niceSelect === 'function') {
            $(selectRef.current).val(selectedCity).niceSelect('update');
        }
    }, [selectedCity]);

    const openBooking = (item) => {
        setBookingLocation(item);
        setBookingSent(false);
        setBookingForm({ name: '', phone: '', comment: '' });
    };

    const submitBooking = (e) => {
        e.preventDefault();
        setBookingSent(true);
    };

    const currentMapSrc =
        activeLocation?.map_url ||
        'https://www.google.com/maps?q=%D0%9B%D1%8C%D0%B2%D1%96%D0%B2+%D0%9A%D1%83%D0%BB%D1%96%D1%88%D0%B0+29&output=embed';

    return (
        <PublicLayout title="Контакти">
            <Head title="Контакти" />

            <section className="contacts-section">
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
                            <li>Контакти</li>
                        </ol>
                    </nav>

                    <div className="title title--type2">Адреси наших оптик</div>

                    {list.length === 0 ? (
                        <p>Адреси оптик ще не додано в адмінці.</p>
                    ) : (
                        <>
                            <div className="contacts-select">
                                <div className="select-wrap">
                                    <div className="select-title">Оберіть місто:</div>
                                    <div className="select">
                                        <select
                                            ref={selectRef}
                                            name="select"
                                            className="nice-select"
                                            value={selectedCity}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setSelectedCity(val);
                                                if (val !== 'all') {
                                                    const firstInCity = list.find((item) => item.city === val);
                                                    if (firstInCity) setActiveLocation(firstInCity);
                                                }
                                            }}
                                        >
                                            <option value="all">Усі локації</option>
                                            {cities.map((city) => (
                                                <option key={city} value={city}>
                                                    {city}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {activeLocation && (
                                        <div className="select-notification">
                                            Обрано: {activeLocation.city} — {activeLocation.address}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="contacts-wrap">
                                <div className="contacts-list">
                                    {filteredLocations.map((item) => {
                                        const cleanPhone = String(item.phone || '').replace(/[^+\d]/g, '');
                                        const isSelected = activeLocation?.id === item.id;

                                        return (
                                            <div
                                                key={item.id}
                                                className={`contacts-item ${isSelected ? 'is-active active' : ''}`}
                                                onClick={() => setActiveLocation(item)}
                                            >
                                                <div className="contacts-item__photo">
                                                    <img src={item.photo || '/img/contacts-item-photo.webp'} alt={item.title} />
                                                </div>
                                                <div className="contacts-item__info">
                                                    <div className="contacts-item__title">{item.title}</div>
                                                    <div className="contacts-item__location">
                                                        <LocationPinIcon />
                                                        {item.address}
                                                    </div>
                                                    <div className="contacts-item__list">
                                                        {item.hours && (
                                                            <div className="contacts-item__contact">
                                                                <ClockIcon />
                                                                {item.hours}
                                                            </div>
                                                        )}
                                                        {item.phone && (
                                                            <a
                                                                href={`tel:${cleanPhone}`}
                                                                className="contacts-item__contact"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                <PhoneIcon />
                                                                {item.phone}
                                                            </a>
                                                        )}
                                                    </div>
                                                    <div className="contacts-item__button modal-contacts-open">
                                                        <button
                                                            type="button"
                                                            className="button button--type2"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                openBooking(item);
                                                            }}
                                                        >
                                                            Записатись
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="contacts-map">
                                    <iframe
                                        title={activeLocation ? `${activeLocation.title} — ${activeLocation.address}` : 'Карта оптик'}
                                        src={currentMapSrc}
                                        style={{ border: 0 }}
                                        allowFullScreen=""
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </section>

            {bookingLocation && (
                <div
                    className="modal is-open active"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setBookingLocation(null)}
                >
                    <div className="modal__body" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            className="modal__close"
                            aria-label="Закрити"
                            onClick={() => setBookingLocation(null)}
                        >
                            ×
                        </button>
                        <div className="title title--type2">Записатись на прийом</div>
                        <p style={{ marginBottom: '12px' }}>
                            Оптика: <strong>{bookingLocation.city}</strong>, {bookingLocation.address}
                        </p>

                        {bookingSent ? (
                            <div className="input-notification input-notification--success">
                                Заявку надіслано. Ми зв’яжемось із вами найближчим часом.
                            </div>
                        ) : (
                            <form className="form" onSubmit={submitBooking}>
                                <div className="input-list">
                                    <label className="input-wrap">
                                        <span className="input">
                                            <input
                                                className="input__item"
                                                type="text"
                                                required
                                                placeholder="Ваше ім’я"
                                                value={bookingForm.name}
                                                onChange={(e) => setBookingForm((f) => ({ ...f, name: e.target.value }))}
                                            />
                                        </span>
                                    </label>
                                    <label className="input-wrap">
                                        <span className="input">
                                            <input
                                                className="input__item"
                                                type="tel"
                                                required
                                                placeholder="Ваш телефон"
                                                value={bookingForm.phone}
                                                onChange={(e) => setBookingForm((f) => ({ ...f, phone: e.target.value }))}
                                            />
                                        </span>
                                    </label>
                                    <label className="input-wrap">
                                        <span className="input">
                                            <input
                                                className="input__item"
                                                type="text"
                                                placeholder="Коментар (необов’язково)"
                                                value={bookingForm.comment}
                                                onChange={(e) => setBookingForm((f) => ({ ...f, comment: e.target.value }))}
                                            />
                                        </span>
                                    </label>
                                    <div className="form-button">
                                        <button type="submit" className="button button--type2">
                                            Підтвердити запис
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}