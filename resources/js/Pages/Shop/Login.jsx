import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <PublicLayout>
            <Head title="Увійти" />

            <section>
                <div className="container container--type2">
                    <div className="autorization">
                        <div className="autorization-photo">
                            <img src="/img/autorization-photo.webp" alt="" />
                        </div>

                        <div className="autorization-form">
                            <div className="autorization-title">Увійти</div>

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
                                </div>

                                <div className="form-button">
                                    <button type="submit" className="button button--type2" disabled={processing}>
                                        {processing ? 'Вхід...' : 'Увійти'}
                                    </button>
                                </div>

                                <div className="form-info">
                                    Немає акаунту? <Link href="/register">Зареєструватися</Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}