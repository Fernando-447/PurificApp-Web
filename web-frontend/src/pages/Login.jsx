import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRecuperar = async (e) => {
        e.preventDefault();
        if(!email) return alert('Por favor, escribe tu correo arriba en el campo de "Correo Electrónico".');
        try {
            const res = await api.post('/auth/recuperar', { email });
            alert('¡Alerta de Servidor!\n\n' + res.data.message);
        } catch(err) {
            alert(err.response?.data?.message || 'Error del motor SMTP de NodeMailer.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Conexión a nuestra API hecha en la FASE 3
            const response = await api.post('/auth/login', { email, password });
            
            // Si el backend da luz verde, interceptamos el JWT "Token"
            localStorage.setItem('token', response.data.token);
            
            // Routing Inteligente (Nivel de Producción B2B y B2C)
            const rolUser = response.data.user.rol;
            if (rolUser === 'CLIENTE') { 
                navigate('/sucursales'); // Compra Directa
            } else if (rolUser === 'SUPERADMIN') {
                navigate('/franquicias'); // Dashboard Maestro de Inversores
            } else { 
                navigate('/panel'); // Proveedores y Choferes van a Trabajar sus pedidos
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error de conexión al servidor MySQL/Node.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container animate-fade-in">
            {/* LADO IZQUIERDO: DECORATIVO */}
            <div className="auth-banner">
                <div className="glass-panel" style={{ padding: '3.5rem', border: 'none', background: 'rgba(0, 210, 255, 0.05)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-10px', right: '-10px', fontSize: '10rem', opacity: '0.1' }}>💧</div>
                    
                    <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1' }}>Agua pura,<br/>vida sana.</h1>
                    <p style={{ fontSize: '1.1rem', marginTop: '1.5rem', color: '#e2e8f0', maxWidth: '400px' }}>
                        Gestiona todos los pedidos, rutas y recargas de tus clientes desde una plataforma fluida y centralizada.
                    </p>
                    
                    {/* Tarjetas informativas de relleno visual */}
                    <div style={{ marginTop: '3rem', display: 'flex', gap: '1.5rem' }}>
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', flex: 1, border: '1px solid rgba(255,255,255,0.1)' }}>
                            <span style={{ fontSize: '2rem' }}>🚚</span>
                            <h4 style={{ marginTop: '0.5rem' }}>Rutas Ágiles</h4>
                            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', margin: 0 }}>Monitoreo GPS.</p>
                        </div>
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', flex: 1, border: '1px solid rgba(255,255,255,0.1)' }}>
                            <span style={{ fontSize: '2rem' }}>📦</span>
                            <h4 style={{ marginTop: '0.5rem' }}>Stock Real</h4>
                            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', margin: 0 }}>Inventario al segundo.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* LADO DERECHO: FORMULARIO */}
            <div className="auth-form-wrapper">
                <div className="glass-panel auth-card">
                    <h2 style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>Bienvenido de nuevo</h2>
                    <p style={{ marginBottom: '2.5rem' }}>Ingresa tus credenciales de empleado o cliente.</p>
                    
                    {error && (
                        <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--color-danger)', color: '#fee2e2', marginBottom: '1.5rem' }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Correo Electrónico</label>
                            <input 
                                type="email" 
                                className="input-field" 
                                placeholder="tu@correo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        
                        <div className="input-group">
                            <label>Contraseña</label>
                            <input 
                                type="password" 
                                className="input-field" 
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                            <a href="#!" onClick={handleRecuperar} style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>¿Olvidaste tu contraseña?</a>
                        </div>
                        
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
                            {loading ? 'Validando servidor...' : 'Iniciar Sesión'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.9rem' }}>
                        ¿Aún no eres cliente? &nbsp;
                        <Link to="/registro" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 'bold' }}>Crea tu cuenta aquí.</Link>
                    </p>
                    
                    <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', opacity: 0.7 }}>
                        ¿Eres dueño de purificadora? Solicita acceso al administrador global.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
