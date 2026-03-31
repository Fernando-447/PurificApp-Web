import React, { useState, useEffect } from 'react';
import api from '../services/api';

const SuperAdmin = () => {
    // ESTADOS GLOBALES
    const [tab, setTab] = useState('NUEVA'); // 'NUEVA', 'PADRON', 'FRANQUICIAS'
    const [padron, setPadron] = useState([]);
    const [franquicias, setFranquicias] = useState([]);
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    
    // FORMULARIOS Y MODALES
    const [formNueva, setFormNueva] = useState({
        nombre_sucursal: '', direccion: '', latitud: '', longitud: '', nombre_dueno: '', email_dueno: '', password_dueno: ''
    });

    const [modalEditUser, setModalEditUser] = useState(null); 
    const [modalEditFranquicia, setModalEditFranquicia] = useState(null); 
    const [modalDetalle, setModalDetalle] = useState(null); // { franquicia, dueno, repartidores[], productos[] }

    // FETCHERS
    const fetchData = async () => {
        setLoading(true);
        try {
            const [resP, resF] = await Promise.all([ 
                api.get('/admin/padron'), 
                api.get('/admin/franquicias') 
            ]);
            setPadron(resP.data);
            setFranquicias(resF.data);
        } catch (error) { console.error(error); } 
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    // ACCTIONES DE CREACIÓN
    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/admin/franquicia', formNueva);
            setSuccessMsg(res.data.message);
            setFormNueva({nombre_sucursal:'', direccion:'', latitud:'', longitud:'', nombre_dueno:'', email_dueno:'', password_dueno:''});
            fetchData();
            setTimeout(() => setSuccessMsg(''), 5000);
        } catch (e) { alert(e.response?.data?.message || 'Error Creador.'); }
    };

    // ACCIONES DE EDICIÓN - FRANQUICIA
    const handleUpdateFranquicia = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/admin/franquicia/${modalEditFranquicia.id}`, modalEditFranquicia);
            alert('Atributos físicos de la Franquicia sobreescritos exitosamente.');
            setModalEditFranquicia(null);
            fetchData();
        } catch(e) { alert('Error al editar la entidad de la Tienda Física.'); }
    };

    // ACCIONES DE EDICIÓN - USUARIO
    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/admin/usuario/${modalEditUser.id}`, {
                nombre: modalEditUser.nombre, 
                email: modalEditUser.email, 
                rol: modalEditUser.rol,
                password: modalEditUser.password // Solo será válida si el SuperAdmin escribió algo
            });
            alert('Credenciales o perfiles del usuario modificadas forzosamente con autoridad SuperAdmin.');
            setModalEditUser(null);
            fetchData();
        } catch(e) { alert('Error al editar la mente del usuario.'); }
    };

    const handleDeleteUser = async (id, nombre) => {
        if(!window.confirm(`⚠️ ELIMINAR A [ ${nombre} ].\nBajo riesgo de corromper logs históricos. ¿Destruir cuenta?`)) return;
        try {
            const res = await api.delete(`/admin/usuario/${id}`);
            alert(res.data.message);
            fetchData();
        } catch (e) { alert(e.response?.data?.message || 'Fallo de borrado.'); }
    }

    // ACCIONES DE DETALLE - FRANQUICIA (PANÓPTICO)
    const openDetalle = async (id_franquicia) => {
        try {
            const res = await api.get(`/admin/franquicias/${id_franquicia}/detalle`);
            setModalDetalle(res.data);
        } catch (e) {
            alert('No se pudo extraer el historial logístico de esta franquicia.');
        }
    };

    // ESTILO UI ROLES
    const getRoleBadge = (rol) => {
        const rules = {
            'SUPERADMIN': { color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.2)', icon: '👑' },
            'PROVEEDOR': { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.2)', icon: '🏢' },
            'REPARTIDOR': { color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.2)', icon: '🚚' },
            'CLIENTE': { color: '#10b981', bg: 'rgba(16, 185, 129, 0.2)', icon: '👤' }
        };
        const s = rules[rol] || rules['CLIENTE'];
        return <span style={{ padding: '0.3rem 0.6rem', background: s.bg, color: s.color, borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold' }}>{s.icon} {rol}</span>;
    };

    return (
        <div className="app-container animate-fade-in" style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '2rem' }}>Centro de Mando Absoluto (SaaS)</h2>

            {/* TAB SYSTEM NAVIGATION */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '2rem' }}>
                <button className={`btn ${tab==='NUEVA' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setTab('NUEVA')}>➕ Afiliar Franquicia</button>
                <button className={`btn ${tab==='FRANQUICIAS' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setTab('FRANQUICIAS')}>📍 Auditoría de Corporaciones</button>
                <button className={`btn ${tab==='PADRON' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setTab('PADRON')}>🌍 Padrón Humano (Usuarios)</button>
            </div>

            {/* VIEW 1: CREAR NUEVA FRANQUICIA */}
            {tab === 'NUEVA' && (
                <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
                    <h3 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem' }}>Eslabón Doble: Franquicia + Dueño</h3>
                    {successMsg && <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', borderRadius: '8px', marginBottom: '1.5rem' }}>✅ {successMsg}</div>}
                    
                    <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h4 style={{ color:'white', opacity:0.8 }}>Local Físico</h4>
                        <input className="input-field" name="nombre_sucursal" value={formNueva.nombre_sucursal} onChange={e=>setFormNueva({...formNueva, nombre_sucursal: e.target.value})} placeholder="Nombre Comercial (Ej. Agua Sur)" required />
                        <input className="input-field" name="direccion" value={formNueva.direccion} onChange={e=>setFormNueva({...formNueva, direccion: e.target.value})} placeholder="Domicilio Operativo" required />
                        
                        <h4 style={{ color:'white', opacity:0.8, marginTop:'1rem' }}>Identidad del Empresario (Login)</h4>
                        <input className="input-field" name="nombre_dueno" value={formNueva.nombre_dueno} onChange={e=>setFormNueva({...formNueva, nombre_dueno: e.target.value})} placeholder="Nombre completo del inversor" required />
                        <input className="input-field" type="email" name="email_dueno" value={formNueva.email_dueno} onChange={e=>setFormNueva({...formNueva, email_dueno: e.target.value})} placeholder="Email Maestro" required />
                        <input className="input-field" type="text" name="password_dueno" minLength="6" value={formNueva.password_dueno} onChange={e=>setFormNueva({...formNueva, password_dueno: e.target.value})} placeholder="Contraseña Inicial" required />

                        <button className="btn btn-primary" style={{ marginTop: '1rem' }}>Vincular y Dar de Alta</button>
                    </form>
                </div>
            )}

            {/* VIEW 2: AUDITORÍA Y EDICIÓN DE FRANQUICIAS FISICAS */}
            {tab === 'FRANQUICIAS' && (
                <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
                    <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Auditoría Analítica y Reconfiguración Local</h3>
                    <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse', textAlign: 'left', color: '#e2e8f0' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '1rem' }}>ID Master</th>
                                <th style={{ padding: '1rem' }}>Entidad Comercial</th>
                                <th style={{ padding: '1rem' }}>Dirección de Operaciones</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Panel Físico (Poder Admn)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {franquicias.map(f => (
                                <tr key={f.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '1rem', opacity: 0.6 }}>#{f.id}</td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{f.nombre}</td>
                                    <td style={{ padding: '1rem' }}>{f.direccion}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', color: '#fbbf24', borderColor: '#fbbf24' }} onClick={() => setModalEditFranquicia(f)}>
                                            ✏️ Forzar Edición
                                        </button>
                                        <button className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={() => openDetalle(f.id)}>
                                            👁️ Auditar Operativa
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* VIEW 3: CRUD Y EDICIONES BIOLÓGICAS/DIGITALES DE USUARIOS */}
            {tab === 'PADRON' && (
                <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
                    <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Control Maestro de Identidades</h3>
                    {loading ? <p>Adquiriendo padrón total de las bases de datos de zona...</p> : (
                        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse', textAlign: 'left', color: '#e2e8f0' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <th style={{ padding: '1rem' }}>Identidad (Token Biométrico)</th>
                                    <th style={{ padding: '1rem' }}>Escala de Autoridad (Rol)</th>
                                    <th style={{ padding: '1rem' }}>Vinculación Física / Contrato</th>
                                    <th style={{ padding: '1rem', textAlign: 'right' }}>Mandato Administrativo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {padron.map(u => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 'bold', color: 'white' }}>{u.nombre}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{u.email}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>{getRoleBadge(u.rol)}</td>
                                        <td style={{ padding: '1rem', color: u.sucursal ? '#3b82f6' : 'var(--color-text-muted)' }}>{u.sucursal ? u.sucursal : 'Sín ataduras territoriales'}</td>
                                        <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button className="btn btn-outline" style={{ padding:'0.4rem 0.8rem', fontSize:'0.8rem', color:'#fbbf24', borderColor:'#fbbf24'}} onClick={()=>setModalEditUser(u)}>✏️ Penetrar Perfil</button>
                                            <button className="btn" style={{ padding:'0.4rem 0.8rem', fontSize:'0.8rem', background: 'rgba(239,68,68,0.2)', color:'#f87171' }} disabled={u.rol==='SUPERADMIN'} onClick={()=>handleDeleteUser(u.id, u.nombre)}>Erradicar</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* MODAL MÁGICO: REDEFINIR CÓDIGO FUENTE DE USUARIO (Incluye Password Hacking Autorizado) */}
            {modalEditUser && (
                <div style={{ position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'backdrop-filter: blur(10px) rgba(0,0,0,0.8)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <div className="glass-panel animate-fade-in" style={{ padding:'2rem', width:'100%', maxWidth:'400px', boxShadow: '0 0 30px rgba(59, 130, 246, 0.5)' }}>
                        <h3 style={{ color: '#6ee7b7', marginBottom:'1.5rem', borderBottom:'1px solid rgba(16, 185, 129, 0.5)', paddingBottom:'0.5rem' }}>Escribir en Nivel Base de Datos</h3>
                        <form onSubmit={handleUpdateUser} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Nombre y Apellido</label>
                            <input className="input-field" value={modalEditUser.nombre} onChange={e=>setModalEditUser({...modalEditUser, nombre: e.target.value})} placeholder="Nombre Real de Ciudadano" />
                            
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Correo Electrónico (Llave Fuerte)</label>
                            <input className="input-field" value={modalEditUser.email} onChange={e=>setModalEditUser({...modalEditUser, email: e.target.value})} placeholder="E-mail" />
                            
                            <label style={{ fontSize: '0.85rem', color: '#fbbf24' }}>Nueva Contraseña Secreta (Opcional)</label>
                            <input className="input-field" style={{ borderColor: '#fbbf24' }} type="text" value={modalEditUser.password || ''} onChange={e=>setModalEditUser({...modalEditUser, password: e.target.value})} placeholder="Déjalo en blanco para NO alterarla" />
                            
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Alterar Rango (Permisos del App)</label>
                            <select className="input-field" style={{background:'rgba(0,0,0,0.5)'}} value={modalEditUser.rol} onChange={e=>setModalEditUser({...modalEditUser, rol: e.target.value})}>
                                <option value="CLIENTE">CLIENTE (Solo Mercado Válido)</option>
                                <option value="REPARTIDOR">REPARTIDOR (Acceso de Empleado)</option>
                                <option value="PROVEEDOR">PROVEEDOR (Nivel Gremial)</option>
                                <option value="SUPERADMIN">SUPERADMIN (Código Omnipresente)</option>
                            </select>

                            <div style={{ display:'flex', gap:'1rem', marginTop:'1.5rem' }}>
                                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={()=>setModalEditUser(null)}>Abortar Inyección</button>
                                <button type="submit" className="btn btn-primary" style={{flex:1}}>Forzar Servidores Vivos</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL MÁGICO: REDEFINIR DOMICILIOS FRANQUICIA */}
            {modalEditFranquicia && (
                <div style={{ position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.85)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <div className="glass-panel animate-fade-in" style={{ padding:'2rem', width:'100%', maxWidth:'450px', borderTop: '4px solid #fbbf24' }}>
                        <h3 style={{ color: '#fbbf24', marginBottom:'1.5rem' }}>Modificar Coordenadas de Franquicia</h3>
                        <form onSubmit={handleUpdateFranquicia} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Razón Social Comercial</label>
                            <input className="input-field" value={modalEditFranquicia.nombre} onChange={e=>setModalEditFranquicia({...modalEditFranquicia, nombre: e.target.value})} placeholder="Ej. Agua Norteñas SA" required />
                            
                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Vereda y Código de Provincia</label>
                            <input className="input-field" value={modalEditFranquicia.direccion} onChange={e=>setModalEditFranquicia({...modalEditFranquicia, direccion: e.target.value})} placeholder="Ubicación Física Pública" required />
                            
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                <div style={{flex: 1}}>
                                    <label style={{ fontSize: '0.85rem', color: '#38bdf8' }}>Latitud Mapas</label>
                                    <input className="input-field" value={modalEditFranquicia.latitud} onChange={e=>setModalEditFranquicia({...modalEditFranquicia, latitud: e.target.value})} placeholder="Ej. 25.1232" />
                                </div>
                                <div style={{flex: 1}}>
                                    <label style={{ fontSize: '0.85rem', color: '#38bdf8' }}>Longitud Mapas</label>
                                    <input className="input-field" value={modalEditFranquicia.longitud} onChange={e=>setModalEditFranquicia({...modalEditFranquicia, longitud: e.target.value})} placeholder="Ej. -105.123" />
                                </div>
                            </div>

                            <div style={{ display:'flex', gap:'1rem', marginTop:'1.5rem' }}>
                                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={()=>setModalEditFranquicia(null)}>Deshacer Todo</button>
                                <button type="submit" className="btn btn-primary" style={{flex:1}}>Aplicar y Modificar a Todos</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: PANÓPTICO (VISTA DE ESPIONAJE A FRANQUICIA) */}
            {modalDetalle && (
                <div style={{ position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(15,23,40,0.98)', zIndex:999, padding:'3rem', overflowY:'auto' }}>
                    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                        <button className="btn btn-primary" onClick={()=>setModalDetalle(null)} style={{ marginBottom:'2rem', boxShadow: '0 0 15px rgba(59,130,246,0.6)' }}>⬅️ Desconectar Sensores (Cerrar Auditoría)</button>
                        
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                            <div>
                                <h2 style={{ fontSize: '3rem', color:'#3b82f6', marginBottom:'0.2rem', textShadow: '0 0 10px rgba(59,130,246,0.3)' }}>{modalDetalle.franquicia?.nombre}</h2>
                                <p style={{ color:'#94a3b8', fontSize:'1.2rem', fontStyle: 'italic' }}>📌 {modalDetalle.franquicia?.direccion}</p>
                            </div>
                            <div style={{ textAlign: 'right', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
                                <span style={{ color: '#10b981', display: 'block', fontSize: '2rem', fontWeight: 'bold' }}>{modalDetalle.productos?.length || 0}</span>
                                <span style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>ITEMS EN CURSO</span>
                            </div>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                            
                            {/* Célula Director */}
                            <div className="glass-panel" style={{ padding:'2rem', borderLeft:'4px solid #fbbf24', background: 'linear-gradient(145deg, rgba(245,158,11,0.05) 0%, transparent 100%)' }}>
                                <h3 style={{ color:'#fbbf24', marginBottom:'1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>👑 Arquitecto de Sucursal</h3>
                                {modalDetalle.dueno ? (
                                    <>
                                        <div style={{ marginBottom: '1rem' }}>
                                            <span style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Nombre y Rango Ocular</span>
                                            <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{modalDetalle.dueno.nombre}</p>
                                        </div>
                                        <div>
                                            <span style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Acceso Lógico (Email)</span>
                                            <p style={{ color: '#38bdf8' }}>{modalDetalle.dueno.email}</p>
                                        </div>
                                    </>
                                ) : <p style={{color:'#f87171', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px'}}>Esta purificadora ha sido abandonada, su dueño local no existe en nuestra DB de vida.</p>}
                            </div>

                            {/* Célula Logística (Choferes) */}
                            <div className="glass-panel" style={{ padding:'2rem', borderLeft:'4px solid #8b5cf6', background: 'linear-gradient(145deg, rgba(139,92,246,0.05) 0%, transparent 100%)' }}>
                                <h3 style={{ color:'#c4b5fd', marginBottom:'1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🚚 Caballería Externa Autorizada</h3>
                                <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                                    {modalDetalle.repartidores?.map((r, index) => (
                                        <div key={r.id} style={{ marginBottom:'1rem', paddingBottom:'1rem', borderBottom: index < modalDetalle.repartidores.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                            <div style={{ fontWeight: 'bold' }}>{r.nombre} <span style={{ background: '#8b5cf6', marginLeft: '0.5rem', padding: '0.1rem 0.5rem', borderRadius: '20px', fontSize: '0.7rem' }}>ACTIVO</span></div>
                                            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{r.email}</div>
                                        </div>
                                    ))}
                                    {modalDetalle.repartidores?.length === 0 && <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>El Proveedor actual nunca contrató Motoristas Logísticos para su zona de entrega. Tienen la ruta estancada.</p>}
                                </div>
                            </div>

                            {/* Célula Almacén Bancario (Productos) */}
                            <div className="glass-panel" style={{ padding:'2rem', borderLeft:'4px solid #10b981', gridColumn:'1 / -1', background: 'linear-gradient(145deg, rgba(16,185,129,0.05) 0%, transparent 100%)' }}>
                                <h3 style={{ color:'#6ee7b7', marginBottom:'1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>💧 Stock Financiero Confidencial</h3>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', overflow: 'hidden' }}>
                                    <thead>
                                        <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                                            <th style={{ padding: '1rem', color: '#94a3b8', fontWeight: 'normal' }}>Código / Item Físico</th>
                                            <th style={{ padding: '1rem', color: '#94a3b8', fontWeight: 'normal' }}>Gravamen Tributario (MXN)</th>
                                            <th style={{ padding: '1rem', color: '#94a3b8', fontWeight: 'normal', textAlign: 'right' }}>Volumetría Disponible</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {modalDetalle.productos?.map(p => (
                                            <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                                <td style={{ padding: '1.2rem', borderLeft: p.stock < 10 ? '3px solid #f87171' : '3px solid #10b981' }}>
                                                    <div style={{ fontWeight: 'bold' }}>{p.nombre}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>ID Criptográfico: #{p.id}</div>
                                                </td>
                                                <td style={{ padding: '1.2rem', color: '#fbbf24', fontWeight: 'bold' }}>$ {p.precio} <span style={{ fontSize: '0.7rem', color: '#64748b' }}>/unidad</span></td>
                                                <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                                                    <span style={{ 
                                                        background: p.stock < 10 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)', 
                                                        color: p.stock < 10 ? '#f87171' : '#10b981', 
                                                        padding: '0.4rem 0.8rem', 
                                                        borderRadius: '20px', 
                                                        fontWeight: 'bold' 
                                                    }}>
                                                        {p.stock} BOTELLAS RASTREADAS
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {modalDetalle.productos?.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: '#94a3b8' }}>Bóvedas desmanteladas y totalmente vacías.</p>}
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default SuperAdmin;
