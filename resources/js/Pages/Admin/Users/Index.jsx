import { useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function UsersIndex({ users = [], roles = ['admin', 'user'] }) {
    const { props } = usePage();
    const currentUserId = props.auth?.user?.id;

    const createForm = useForm({
        name: '',
        email: '',
        phone: '',
        role: 'user',
        password: '',
    });

    const deleteForm = useForm({});

    function submitCreate(e) {
        e.preventDefault();
        createForm.post('/admin/users', {
            onSuccess: () => createForm.reset('name', 'email', 'phone', 'password'),
        });
    }

    function changeRole(userId, role) {
        createForm.transform(() => ({ role })).put(`/admin/users/${userId}`, {
            preserveScroll: true,
        });
    }

    function removeUser(user) {
        if (!window.confirm(`Видалити користувача ${user.email}?`)) {
            return;
        }
        deleteForm.delete(`/admin/users/${user.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <AdminLayout title="Користувачі">
            <form onSubmit={submitCreate} className="adm-card">
                <h2 className="adm-card-title">Додати користувача</h2>

                <div className="adm-grid-2">
                    <label className="adm-field">
                        Ім'я
                        <input
                            type="text"
                            className="adm-input"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            required
                        />
                        {createForm.errors.name && <span className="adm-error">{createForm.errors.name}</span>}
                    </label>

                    <label className="adm-field">
                        Email
                        <input
                            type="email"
                            className="adm-input"
                            value={createForm.data.email}
                            onChange={(e) => createForm.setData('email', e.target.value)}
                            required
                        />
                        {createForm.errors.email && <span className="adm-error">{createForm.errors.email}</span>}
                    </label>

                    <label className="adm-field">
                        Телефон
                        <input
                            type="text"
                            className="adm-input"
                            value={createForm.data.phone}
                            onChange={(e) => createForm.setData('phone', e.target.value)}
                        />
                        {createForm.errors.phone && <span className="adm-error">{createForm.errors.phone}</span>}
                    </label>

                    <label className="adm-field">
                        Роль
                        <select
                            className="adm-select"
                            value={createForm.data.role}
                            onChange={(e) => createForm.setData('role', e.target.value)}
                        >
                            {roles.map((role) => (
                                <option key={role} value={role}>
                                    {role}
                                </option>
                            ))}
                        </select>
                        {createForm.errors.role && <span className="adm-error">{createForm.errors.role}</span>}
                    </label>

                    <label className="adm-field">
                        Пароль (мін. 8 символів)
                        <input
                            type="password"
                            className="adm-input"
                            value={createForm.data.password}
                            onChange={(e) => createForm.setData('password', e.target.value)}
                            required
                        />
                        {createForm.errors.password && <span className="adm-error">{createForm.errors.password}</span>}
                    </label>
                </div>

                {props.errors?.user && (
                    <div className="adm-error" style={{ marginTop: 10 }}>
                        {props.errors.user}
                    </div>
                )}

                <div className="adm-actions">
                    <button type="submit" className="adm-btn adm-btn--primary" disabled={createForm.processing}>
                        Створити
                    </button>
                </div>
            </form>

            <div className="adm-table-wrap">
                <table className="adm-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Ім'я</th>
                            <th>Email</th>
                            <th>Телефон</th>
                            <th>Роль</th>
                            <th>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => {
                            const isSelf = user.id === currentUserId;
                            return (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.phone || '—'}</td>
                                    <td>
                                        <select
                                            className="adm-select"
                                            style={{ width: 'auto', padding: '5px 8px' }}
                                            value={user.role}
                                            disabled={isSelf}
                                            onChange={(e) => changeRole(user.id, e.target.value)}
                                        >
                                            {roles.map((role) => (
                                                <option key={role} value={role}>
                                                    {role}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn--danger adm-btn--sm"
                                            disabled={isSelf || deleteForm.processing}
                                            onClick={() => removeUser(user)}
                                        >
                                            Видалити
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}