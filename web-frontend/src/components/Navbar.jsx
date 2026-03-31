import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [rol, setRol] = useState(null);
    const token = localStorage.getItem('token');
    
    useEffect(() => {
        if (token) {
            try {
                // Recuperar metadatos ocultos del JWT para dibujar enlaces
                const user = JSON.parse(atob(token.split('.')[1]));
                setRol(user.rol);
            } catch (e) {
                setRol(null);
            }
        } else {
            setRol(null);
        }
    }, [token, location]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        setRol(null);
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="nav-brand">
                <span style={{ fontSize: '1.8rem' }}>💧</span> PurificApp
            </Link>
            
            <div className="nav-links">
                <Link to="/" className="nav-link">Home</Link>
                
                {token ? (
                    <>
                        {/* Menú Exclusivo del Cliente Final */}
                        {rol === 'CLIENTE' && (
                            <>
                                <Link to="/sucursales" className="nav-link">🏪 Pedir Agua</Link>
                                <Link to="/panel" className="nav-link">🛵 Mis Pedidos</Link>
                                <Link to="/perfil" className="nav-link">👤 Mi Perfil</Link>
                            </>
                        )}
                        
                        {/* Menú Exclusivo del Proveedor (Dueño Local) */}
                        {rol === 'PROVEEDOR' && (
                            <>
                                <Link to="/inventario" className="nav-link">📦 Catálogo de Productos</Link>
                                <Link to="/empleados" className="nav-link">👷 Mi Flotilla</Link>
                                <Link to="/panel" className="nav-link">📊 Puesto de Mando (Ventas)</Link>
                            </>
                        )}

                        {/* Menú Exclusivo del SuperAdmin (Dueño del Software) */}
                        {rol === 'SUPERADMIN' && (
                            <Link to="/franquicias" className="nav-link" style={{ color: '#fbbf24', borderBottom: '2px solid #fbbf24', background: 'rgba(251, 191, 36, 0.1)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                                👑 Consola Maestra SaaS
                            </Link>
                        )}
                        
                        {/* Menú Exclusivo de Chofer */}
                        {rol === 'REPARTIDOR' && (
                            <Link to="/panel" className="nav-link">🚚 Mis Rutas de Hoy</Link>
                        )}
                        
                        <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                            Desconectar Fase
                        </button>
                    </>
                ) : (
                    <>
                    <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.9rem' }}>
                        Acceder al Portal
                    </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
