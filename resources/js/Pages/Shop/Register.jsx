import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        password_confirmation: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <PublicLayout>
            <Head title="Створити акаунт" />

            <section>
                <div className="container container--type2">
                    <div className="autorization">
                        <div className="autorization-photo">
                            <img src="/img/autorization-photo.webp" alt="" />
                        </div>

                        <div className="autorization-form">
                            <div className="autorization-title">Створити акаунт</div>

                            <form className="form" onSubmit={submit} noValidate>
                                <div className="input-list">
                                    <label className="input-wrap">
                                        <span className="input">
                                            <input
                                                className="input__item"
                                                type="email"
                                                name="email"
                                                placeholder="Ваш email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                            />
                                        </span>
                                        {errors.email && <span className="input-notification">{errors.email}</span>}
                                    </label>

                                    <label className="input-wrap">
                                        <span className="input">
                                            <input
                                                className="input__item"
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                placeholder="Введіть пароль"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className={`input__icon input__icon--right input__icon--password ${showPassword ? 'is-visible' : ''}`}
                                                onClick={() => setShowPassword((v) => !v)}
                                                aria-label="Показати пароль"
                                            />
                                        </span>
                                        {errors.password && <span className="input-notification">{errors.password}</span>}
                                    </label>

                                    <label className="input-wrap">
                                        <span className="input">
                                            <input
                                                className="input__item"
                                                type={showConfirm ? 'text' : 'password'}
                                                name="password_confirmation"
                                                placeholder="Підтвердіть пароль"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className={`input__icon input__icon--right input__icon--password ${showConfirm ? 'is-visible' : ''}`}
                                                onClick={() => setShowConfirm((v) => !v)}
                                                aria-label="Показати підтвердження пароля"
                                            />
                                        </span>
                                        {errors.password_confirmation && (
                                            <span className="input-notification">{errors.password_confirmation}</span>
                                        )}
                                    </label>
                                </div>

                                <div className="form-button">
                                    <button type="submit" className="button button--type2" disabled={processing}>
                                        {processing ? 'Створення...' : 'Зареєструватися'}
                                    </button>
                                </div>

                                <div className="form-info">
                                    Вже маєте акаунт? <Link href="/login">Увійти</Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}