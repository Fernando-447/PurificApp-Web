import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();
    
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!token) {
            setMsg({ type: 'error', text: 'Token inválido o ausente. Vuelve a pedir un nuevo código desde el Login.' });
        }
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) return setMsg({ type: 'error', text: 'Las contraseñas no coinciden. Intenta de nuevo.' });
        
        setLoading(true);
        try {
            const res = await api.post('/auth/completar-recuperacion', { token, newPassword: password });
            setMsg({ type: 'success', text: res.data.message + ' Redirigiendo a Entrar...' });
            setTimeout(() => navigate('/login'), 3000);
        } catch (error) {
            setMsg({ type: 'error', text: error.response?.data?.message || 'Error al restablecer credencial.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', marginTop: '-5vh' }}>
            <div className="glass-panel" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>Nueva Contraseña</h2>
                
                {msg.text && (
                    <div style={{ color: msg.type === 'error' ? '#f87171' : '#34d399', marginBottom: '1rem', textAlign: 'center', background: msg.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', padding: '0.8rem', borderRadius: '8px' }}>
                        {msg.type === 'success' && '✅ '} {msg.text}
                    </div>
                )}
                
                {token && (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <input 
                            className="input-field" 
                            type="password" 
                            placeholder="Mínimo 6 Caracteres" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required 
                            minLength="6"
                        />
                        <input 
                            className="input-field" 
                            type="password" 
                            placeholder="Repite tu nueva contraseña" 
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            required 
                            minLength="6"
                        />
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem', fontSize: '1.1rem' }} disabled={loading}>
                            {loading ? 'Grabando...' : 'Restaurar Cuenta y Entrar'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
