import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const PurificadorasList = () => {
    const [purificadoras, setPurificadoras] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTiendas = async () => {
             try {
                 const res = await api.get('/purificadoras');
                 setPurificadoras(res.data);
             } catch (error) {
                 console.error('Inicia sesión para ver las sucursales:', error);
                 setPurificadoras([]);
             } finally {
                 setLoading(false);
             }
        }
        fetchTiendas();
    }, []);

    return (
        <div className="app-container animate-fade-in">
             <h2 style={{ fontSize: '3rem', marginBottom: '0.5rem', background: 'linear-gradient(to right, #fff, var(--color-primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Sucursales Afiliadas
            </h2>
            <p style={{ marginBottom: '3rem', fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>Elige tu purificadora de confianza más cercana y descubre su menú.</p>
            
            {loading ? <p style={{ color: 'var(--color-primary)' }}>Buscando sucursales activas en tu zona...</p> : (
                <div className="grid-auto">
                    {purificadoras.length === 0 && <p>Inicia sesión primero, o no hay tiendas registradas.</p>}
                    
                    {purificadoras.map(p => (
                        <div key={p.id} className="glass-panel" style={{ padding: '2rem', cursor: 'pointer', display: 'flex', flexDirection: 'column' }} 
                             onClick={() => navigate(`/catalogo/${p.id}`, { state: { nombreTienda: p.nombre } })}>
                             
                             {/* Icono de Franquicia */}
                             <div style={{ height: '140px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
                                 🏪
                             </div>
                             
                             <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem', color: 'white' }}>{p.nombre}</h3>
                             <p style={{ fontSize: '0.95rem', marginBottom: '1rem', flexGrow: 1 }}>{p.descripcion}</p>
                             
                             <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', marginBottom: '0.3rem' }}>📍 {p.direccion}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>📞 {p.telefono}</div>
                                <div style={{ fontSize: '0.8MB', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>👤 Dueño: {p.dueno}</div>
                             </div>

                             <button className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem', background: 'transparent', border: '1px solid var(--color-primary)', color: 'white' }}>
                                Ver Productos
                             </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PurificadorasList;
