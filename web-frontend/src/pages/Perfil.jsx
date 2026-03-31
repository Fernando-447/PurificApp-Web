import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Perfil = () => {
    // ESTADOS: MI CUENTA UNIVERSAL
    const [userForm, setUserForm] = useState({ nombre: '', email: '', password: '' });
    const [userLoader, setUserLoader] = useState(false);
    
    // ESTADOS: LIBRETA LOGÍSTICA (Solo Clientes)
    const [direcciones, setDirecciones] = useState([]);
    const [loadingDir, setLoadingDir] = useState(true);
    const [formDir, setFormDir] = useState({ alias: '', calle_numero: '', referencias: '' });
    const [editandoDirId, setEditandoDirId] = useState(null);
    
    // JWT Decoder Inteligente (Para saber mi rol dinámicamente)
    const tokenPayload = JSON.parse(atob(localStorage.getItem('token').split('.')[1]));
    const miRol = tokenPayload.rol;
    const navigate = useNavigate();

    const fetchDirecciones = async () => {
        try {
            const res = await api.get('/direcciones');
            setDirecciones(res.data);
        } catch (error) { console.error(error); } 
        finally { setLoadingDir(false); }
    };

    const fetchMisDatosPersonales = async () => {
        try {
            setUserLoader(true);
            const res = await api.get(`/users/${tokenPayload.id}`); // Endpoint base read
            setUserForm({ nombre: res.data.nombre, email: res.data.email, password: '' });
        } catch(e) { console.error("Error Obteniendo mi firma visual.", e); }
        finally { setUserLoader(false); }
    };

    useEffect(() => { 
        fetchMisDatosPersonales();
        if (miRol === 'CLIENTE') fetchDirecciones(); 
    }, [miRol]);

    // MANEJADOR UNIVERSAL (Nombres / Contraseña)
    const handleActualizarDatos = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/users/me', userForm);
            alert('✅ Éxito Cibernético\n\n' + res.data.message);
            // Destruye token para forzar login renovado si se cambió su email/contraseña
            localStorage.removeItem('token');
            navigate('/login');
        } catch (error) {
            alert(error.response?.data?.message || 'Hubo un choque al reestructurar tu perfil.');
        }
    };

    // MÉTODOS EXCLUSIVOS CLIENTE (Domicilios)
    const handleDirSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editandoDirId) {
                await api.put(`/direcciones/${editandoDirId}`, formDir);
                setEditandoDirId(null);
            } else {
                await api.post('/direcciones', formDir);
            }
            setFormDir({ alias: '', calle_numero: '', referencias: '' });
            fetchDirecciones();
        } catch (error) { alert('Fallo al guardar la dirección.'); }
    };

    const iniciarEdicionDir = (d) => {
        setEditandoDirId(d.id);
        setFormDir({ alias: d.alias, calle_numero: d.calle_numero, referencias: d.referencias });
    };

    const handleSetPrincipal = async (id) => {
        try {
            await api.put(`/direcciones/${id}/principal`);
            fetchDirecciones();
        } catch (error) { alert('No se pudo establecer como principal.'); }
    };

    const handleDirDelete = async (id) => {
        try {
            await api.delete(`/direcciones/${id}`);
            fetchDirecciones();
        } catch (error) { alert('Protección interna: No se borró de la DB.'); }
    };

    // Estilos UI Privados
    const bgBanner = miRol === 'SUPERADMIN' ? '#fbbf24' : (miRol === 'PROVEEDOR' ? '#3b82f6' : (miRol === 'REPARTIDOR' ? '#8b5cf6' : '#10b981'));

    return (
        <div className="app-container animate-fade-in" style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '2rem' }}>Mi Perfil</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 2fr', gap: '2rem' }}>
                
                {/* ======== PANEL 1: MIS DATOS UNIVERSALES (PARA TODOS LOS ROLES) ======== */}
                <div className="glass-panel" style={{ padding: '0', height: 'fit-content', overflow: 'hidden' }}>
                    
                    <div style={{ background: bgBanner, padding: '1rem 2rem', color: '#0f172a', fontWeight: 'bold' }}>
                        Datos Personales ({miRol})
                    </div>
                    
                    <div style={{ padding: '2rem' }}>
                        <form onSubmit={handleActualizarDatos} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="input-group">
                                <label>Nombre Completo</label>
                                <input className="input-field" value={userForm.nombre} onChange={e=>setUserForm({...userForm, nombre: e.target.value})} required />
                            </div>
                            <div className="input-group">
                                <label>Correo Electrónico</label>
                                <input className="input-field" type="email" value={userForm.email} onChange={e=>setUserForm({...userForm, email: e.target.value})} required />
                            </div>
                            <div className="input-group">
                                <label style={{ color: '#fbbf24' }}>Nueva Contraseña (Opcional)</label>
                                <input className="input-field" type="password" style={{ borderColor: '#fbbf24' }} value={userForm.password} onChange={e=>setUserForm({...userForm, password: e.target.value})} placeholder="Escribe tu nueva clave solo si deseas cambiarla" />
                            </div>
                            
                            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', background: '#e2e8f0', color: '#0f172a' }}>
                                Guardar Cambios
                            </button>
                        </form>
                    </div>
                </div>


                {/* ======== PANEL 2: LIBRETA LOGÍSTICA (SOLO CONSUMIDORES B2C) ======== */}
                {miRol === 'CLIENTE' && (
                    <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
                        <h3 style={{ color: 'var(--color-primary)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Mis Direcciones de Entrega</h3>
                        
                        <form onSubmit={handleDirSubmit} style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap', background: editandoDirId ? 'rgba(59, 130, 246, 0.1)' : 'transparent', padding: editandoDirId ? '1rem' : '0', borderRadius: '8px', border: editandoDirId ? '1px solid #3b82f6' : 'none' }}>
                            {editandoDirId && <div style={{ width: '100%', color: '#3b82f6', fontWeight: 'bold', marginBottom: '-0.5rem' }}>Editando Dirección...</div>}
                            <input className="input-field" style={{ flex: '1 1 100%' }} name="alias" value={formDir.alias} onChange={e=>setFormDir({...formDir, alias:e.target.value})} placeholder="Ej: Mi Casa, Oficina..." required />
                            <input className="input-field" style={{ flex: '2 1 200px' }} name="calle_numero" value={formDir.calle_numero} onChange={e=>setFormDir({...formDir, calle_numero:e.target.value})} placeholder="Calle, número exterior/interior y colonia" required />
                            <input className="input-field" style={{ flex: '3 1 100%' }} name="referencias" value={formDir.referencias} onChange={e=>setFormDir({...formDir, referencias:e.target.value})} placeholder="Instrucciones para el repartidor (Ej: Puerta blanca, tocar timbre)." required />
                            
                            <button type="submit" className="btn btn-outline" style={{ flex: '1 1 100%', background: editandoDirId ? '#3b82f6' : 'transparent', color: editandoDirId ? 'white' : 'inherit' }}>
                                {editandoDirId ? 'Actualizar Dirección' : 'Guardar Nueva Dirección'}
                            </button>
                            {editandoDirId && (
                                <button type="button" className="btn" style={{ flex: '1 1 100%', background: 'transparent', color: 'var(--color-text-muted)' }} onClick={() => { setEditandoDirId(null); setFormDir({ alias: '', calle_numero: '', referencias: '' }); }}>
                                    Cancelar Edición
                                </button>
                            )}
                        </form>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', marginTop: '2rem' }}>
                            {loadingDir ? <p>Cargando direcciones...</p> : direcciones.map(d => (
                                <div key={d.id} style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: d.es_principal ? '1px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', position: 'relative' }}>
                                    
                                    <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        {d.es_principal ? <span title="Dirección Principal">🌟</span> : <span style={{ cursor: 'pointer', opacity: 0.3 }} onClick={() => handleSetPrincipal(d.id)} title="Marcar como Principal">☆</span>}
                                        {d.alias}
                                    </h4>
                                    
                                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.3rem', fontSize: '0.95rem' }}>📍 {d.calle_numero}</p>
                                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>ℹ️ {d.referencias}</p>
                                    
                                    <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn" style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '0.2rem 0.6rem', fontSize: '0.8rem' }} onClick={() => iniciarEdicionDir(d)}>Editar</button>
                                        <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '0.2rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleDirDelete(d.id)}>Eliminar</button>
                                    </div>
                                </div>
                            ))}
                            {!loadingDir && direcciones.length === 0 && <p style={{ opacity: 0.6, marginTop: '1rem' }}>Aún no tienes direcciones guardadas.</p>}
                        </div>
                    </div>
                )}
                
                {miRol !== 'CLIENTE' && (
                    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5, textAlign: 'center' }}>
                        <div>
                            <span style={{ fontSize: '4rem' }}>🏢</span>
                            <h3 style={{ marginTop: '1rem', color: '#94a3b8' }}>Usuario Corporativo</h3>
                            <p style={{ color: 'var(--color-text-muted)', maxWidth: '400px', marginTop: '1rem' }}>Como usuario corporativo, no requieres administrar direcciones de entrega para uso personal.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
export default Perfil;
