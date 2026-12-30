import { useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminErrorPageIndex({ page = {} }) {
    const { data, setData, put, processing, errors } = useForm({
        code: page.code ?? '404',
        title: page.title ?? '',
        description: page.description ?? '',
        button_text: page.button_text ?? '',
        button_url: page.button_url ?? '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put('/admin/error-page', {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Сторінка 404">
            <form onSubmit={handleSubmit}>
                <div className="adm-card">
                    <h2 className="adm-card-title">Налаштування сторінки 404</h2>

                    <div className="adm-grid-2">
                        <label className="adm-field">
                            <span>Код помилки</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.code}
                                onChange={(e) => setData('code', e.target.value)}
                            />
                            {errors.code && <span className="adm-error">{errors.code}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Заголовок</span>
                            <input
                                type="text"
                                className="adm-input"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                            />
                            {errors.title && <span className="adm-error">{errors.title}</span>}
                        </label>

                        <label className="adm-field" style={{ gridColumn: '1 / -1' }}>
                            <span>Текст</span>
                            <textarea
                                rows="5"
                                className="adm-textarea"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                            />
                            {errors.description && <span className="adm-error">{errors.description}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Текст кнопки</span>
                            <input
                                type="text"
                                className="adm-input"
                                placeholder="Повернутися назад"
                                value={data.button_text}
                                onChange={(e) => setData('button_text', e.target.value)}
                            />
                            {errors.button_text && <span className="adm-error">{errors.button_text}</span>}
                        </label>

                        <label className="adm-field">
                            <span>Посилання кнопки (порожньо = назад в історії)</span>
                            <input
                                type="text"
                                className="adm-input"
                                placeholder="/ або /catalog"
                                value={data.button_url}
                                onChange={(e) => setData('button_url', e.target.value)}
                            />
                            {errors.button_url && <span className="adm-error">{errors.button_url}</span>}
                        </label>
                    </div>
                </div>

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={processing}>
                        Зберегти сторінку 404
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}