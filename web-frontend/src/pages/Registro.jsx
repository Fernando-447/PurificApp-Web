import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Registro = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ nombre: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', form);
            setSuccess('Identidad Confirmada en Blockchain Central. Redirigiendo...');
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            setError(err.response?.data?.message || 'Servidor Central Inaccesible.');
        }
    };

    return (
        <div className="app-container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', marginTop: '-5vh' }}>
            <div className="glass-panel" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>Ser Parte de la Red</h2>
                
                {error && <div style={{ color: '#f87171', marginBottom: '1rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>{error}</div>}
                {success && <div style={{ color: '#34d399', marginBottom: '1rem', textAlign: 'center', background: 'rgba(16, 185, 129, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>✅ {success}</div>}
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <input 
                        className="input-field" 
                        type="text" 
                        placeholder="Nombre Completo" 
                        value={form.nombre}
                        onChange={(e) => setForm({...form, nombre: e.target.value})}
                        required
                    />
                    <input 
                        className="input-field" 
                        type="email" 
                        placeholder="Correo Electrónico (Tu ID)" 
                        value={form.email}
                        onChange={(e) => setForm({...form, email: e.target.value})}
                        required
                    />
                    <input 
                        className="input-field" 
                        type="password" 
                        placeholder="Contraseña Maestra (Min 6 Caract.)" 
                        value={form.password}
                        onChange={(e) => setForm({...form, password: e.target.value})}
                        required 
                        minLength="6"
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem', fontSize: '1.1rem' }}>Generar Credencial B2C</button>
                    
                    <div style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                        ¿Ya existes en PurificApp? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>Haz Log-In</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default Registro;
