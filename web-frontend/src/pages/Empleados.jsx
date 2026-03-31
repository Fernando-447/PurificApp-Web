import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Empleados = () => {
    const [repartidores, setRepartidores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ nombre: '', email: '', password: '' });
    const [successMsg, setSuccessMsg] = useState('');
    
    // Motor Modal de Edición
    const [editingRep, setEditingRep] = useState(null);

    const fetchEmpleados = async () => {
        try {
            const res = await api.get('/users/repartidores');
            setRepartidores(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchEmpleados(); }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    // CREAR CHOFER
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/users/repartidor', form);
            setSuccessMsg(res.data.message);
            setForm({ nombre: '', email: '', password: '' });
            fetchEmpleados();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (error) {
            alert(error.response?.data?.message || 'Error Criptográfico al crear personal.');
        }
    };

    // EDITAR CHOFER
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put(`/users/repartidor/${editingRep.id}`, editingRep);
            alert(res.data.message);
            setEditingRep(null);
            fetchEmpleados();
        } catch (error) {
            alert(error.response?.data?.message || 'Fallo interno de edición.');
        }
    };

    // ELIMINAR CHOFER
    const handleDelete = async (id, nombre) => {
        if(!window.confirm(`⚠️ ESTÁS A PUNTO DE DESPEDIR A [ ${nombre} ]\n\n¿Estás completamente seguro? Esta operación destruirá sus credenciales de manera irreversible y se quedará sin acceso a la App.`)) return;
        try {
            const res = await api.delete(`/users/repartidor/${id}`);
            alert(res.data.message);
            fetchEmpleados();
        } catch (error) {
            alert(error.response?.data?.message || 'Fallo al borrar.');
        }
    };

    return (
        <div className="app-container animate-fade-in" style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '2rem' }}>Recursos Humanos y Logística Local</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 2fr', gap: '2rem' }}>
                <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
                    <h3 style={{ color: 'var(--color-primary)' }}>Integrar Motorista</h3>
                    
                    {successMsg && (
                        <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--color-success)', color: '#6ee7b7', borderRadius: '8px', margin: '1rem 0', fontSize: '0.9rem' }}>
                            ✅ {successMsg}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                        <div className="input-group">
                            <label>Nombre del Colaborador</label>
                            <input className="input-field" name="nombre" value={form.nombre} onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <label>Identidad Digital (Correo Electrónico)</label>
                            <input type="email" className="input-field" name="email" value={form.email} onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <label>Generar Código Automotriz Fijo (Password)</label>
                            <input type="password" className="input-field" name="password" minLength="6" value={form.password} onChange={handleChange} placeholder="Mín. 6 Letras o Números" required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Dar Alta Laboral en Tu Franquicia</button>
                    </form>
                </div>

                <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
                    <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Flotilla Activa (Personal Vinculado)</h3>
                    {loading ? <p>Recuperando nómina cifrada de MySQL...</p> : (
                        <table style={{ width: '100%', marginTop: '1.5rem', borderCollapse: 'collapse', textAlign: 'left', color: '#e2e8f0' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>Identificador Único</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-primary)' }}>Asignación de Unidad Logística</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>Email (Username)</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-primary)', textAlign: 'right' }}>Panel Jerárquico</th>
                                </tr>
                            </thead>
                            <tbody>
                                {repartidores.map(r => (
                                    <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1.2rem 0', opacity: 0.6 }}>#{r.id}</td>
                                        <td style={{ padding: '1.2rem 0', fontWeight: 'bold' }}>🚚 {r.nombre}</td>
                                        <td style={{ padding: '1.2rem 0' }}>{r.email}</td>
                                        <td style={{ padding: '1.2rem 0', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={() => setEditingRep(r)}>
                                                ✏️ Editar Perfil
                                            </button>
                                            <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={() => handleDelete(r.id, r.nombre)}>
                                                🩸 Despedir
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {repartidores.length === 0 && (
                                    <tr><td colSpan="4" style={{ padding: '3rem 0', textAlign: 'center', opacity: 0.5 }}>Flotilla en ceros. Contrata tu primer repartidor de Agua a la izquierda.</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* MODAL DE EDICIÓN FLOTANTE */}
            {editingRep && (
                <div style={{ position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'backdrop-filter: blur(10px) rgba(0,0,0,0.85)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <div className="glass-panel animate-fade-in" style={{ padding:'2rem', width:'100%', maxWidth:'400px' }}>
                        <h3 style={{ color: 'var(--color-primary)', marginBottom:'1.5rem' }}>Escribir en Expediente Laboral</h3>
                        <form onSubmit={handleUpdate} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Corrección de Apellido/Nombre</label>
                            <input className="input-field" value={editingRep.nombre} onChange={e=>setEditingRep({...editingRep, nombre: e.target.value})} placeholder="Nombre Oficial" required/>
                            
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Mover de cuenta ligada</label>
                            <input type="email" className="input-field" value={editingRep.email} onChange={e=>setEditingRep({...editingRep, email: e.target.value})} placeholder="E-mail" required/>
                            
                            <label style={{ fontSize: '0.85rem', color: '#fbbf24' }}>Dictar un Nuevo Eslabón (Contraseña)</label>
                            <input type="password" style={{ borderColor: '#fbbf24' }} className="input-field" value={editingRep.password || ''} onChange={e=>setEditingRep({...editingRep, password: e.target.value})} placeholder="Déjalo en blanco para NO alterarla" />
                            
                            <div style={{ display:'flex', gap:'1rem', marginTop:'1rem' }}>
                                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={()=>setEditingRep(null)}>Retirarse</button>
                                <button type="submit" className="btn btn-primary" style={{flex:1}}>Aplicar en Backend</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default Empleados;
