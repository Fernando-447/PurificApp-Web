import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Dashboard = () => {
    const [pedidos, setPedidos] = useState([]);
    const [repartidores, setRepartidores] = useState([]);
    const [productosMenu, setProductosMenu] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modificandoPedidoId, setModificandoPedidoId] = useState(null);
    const [carritoTemporal, setCarritoTemporal] = useState([]); // Array de detalles para editar

    const user = JSON.parse(atob(localStorage.getItem('token').split('.')[1]));
    const esAdmin = user.rol === 'SUPERADMIN';
    const esProveedor = user.rol === 'PROVEEDOR';
    const esRepartidor = user.rol === 'REPARTIDOR';
    const esCliente = user.rol === 'CLIENTE';

    const fetchDatos = async () => {
        try {
            const endpoint = esCliente ? '/orders/mis-pedidos' : '/orders';
            const resPedidos = await api.get(endpoint);
            setPedidos(resPedidos.data);

            if (esProveedor) {
                const resReps = await api.get('/users/repartidores');
                setRepartidores(resReps.data);

                const resProds = await api.get(`/products?purificadora_id=${user.purificadora_id}`);
                setProductosMenu(resProds.data);
            }
        } catch (error) {
            console.error('Error logístico:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchDatos(); }, []);

    // -------- Lógica Básica de Estado y Asignación -------- //
    const changeStatus = async (id, status) => {
        try { await api.put(`/orders/${id}/estado`, { estado: status }); fetchDatos(); } 
        catch (err) { alert('No se pudo actualizar la fase logística.'); }
    };
    const assignDriver = async (orderId, driverId) => {
        if (!driverId) return;
        try { await api.put(`/orders/${orderId}/asignar-repartidor`, { repartidor_id: driverId }); fetchDatos(); } 
        catch (err) { alert('Fallo de asignación vehicular.'); }
    };

    // -------- Lógica del Nuevo Motor de Alteración (CriptoMotor) -------- //
    const abrirModificacion = async (pedidoId) => {
        try {
            const res = await api.get(`/orders/${pedidoId}/detalles`);
            // Mapeamos los detalles a la estructura del nuevo carrito: {producto_id, cantidad, nombre}
            setCarritoTemporal(res.data.map(d => ({ producto_id: d.producto_id, cantidad: d.cantidad, nombre: d.nombre })));
            setModificandoPedidoId(pedidoId);
        } catch (error) {
            alert('No se pudo abrir la factura electrónica.');
        }
    };

    // Añade al carritoTemporal de modificación
    const addAlCarrito = (prodId, nombre) => {
        setCarritoTemporal(prev => {
            const match = prev.find(p => p.producto_id === Number(prodId));
            if (match) return prev.map(p => p.producto_id === Number(prodId) ? {...p, cantidad: p.cantidad + 1} : p);
            return [...prev, { producto_id: Number(prodId), cantidad: 1, nombre }];
        });
    };

    // Quita del carritoTemporal
    const quitarDelCarrito = (prodId) => {
        setCarritoTemporal(prev => {
            const match = prev.find(p => p.producto_id === Number(prodId));
            if (!match) return prev;
            if (match.cantidad === 1) return prev.filter(p => p.producto_id !== Number(prodId));
            return prev.map(p => p.producto_id === Number(prodId) ? {...p, cantidad: p.cantidad - 1} : p);
        });
    };

    const guardarModificacion = async () => {
        try {
            await api.put(`/orders/${modificandoPedidoId}/items`, { nuevoCarrito: carritoTemporal });
            setModificandoPedidoId(null);
            fetchDatos(); // Refrescamos pantallas
            alert('¡Ticket alterado! El inventario ha sido ajustado correctamente.');
        } catch (error) {
            alert(error.response?.data?.message || 'Error Cripto/SaaS en la modificación.');
        }
    };

    // Render de color neón por estado
    const getColorOfStatus = (status) => {
        switch(status) {
            case 'PENDIENTE': return '#f59e0b';
            case 'ASIGNADO': return '#3b82f6';
            case 'EN_CAMINO': return '#8b5cf6';
            case 'ENTREGADO': return '#10b981';
            case 'CANCELADO': return '#ef4444';
            default: return '#94a3b8';
        }
    };

    return (
        <div className="app-container animate-fade-in" style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'white' }}>
                {esAdmin ? 'Panel SuperAdmin' : (esProveedor ? 'Panel de Control' : (esRepartidor ? 'Mis Rutas' : 'Mis Pedidos'))}
            </h2>
            
            {loading ? <p>Cargando pedidos...</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {pedidos.length === 0 && <p style={{ opacity: 0.6 }}>No hay pedidos recientes.</p>}
                    
                    {pedidos.map(p => (
                        <div key={p.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                            {/* CAJA IZQUIERDA: Info General */}
                            <div style={{ flex: '1', minWidth: '300px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3 style={{ fontSize: '1.4rem', color: 'var(--color-primary)' }}>Pedido #{p.id}</h3>
                                    <span style={{ padding: '0.4rem 0.8rem', background: 'rgba(255,255,255,0.05)', border: `1px solid ${getColorOfStatus(p.estado)}`, color: getColorOfStatus(p.estado), borderRadius: '8px', fontWeight: 'bold' }}>
                                        {p.estado}
                                    </span>
                                </div>
                                <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)' }}>📍 <strong>Destino:</strong> {p.direccion_entrega}</p>
                                <p style={{ marginTop: '0.5rem', color: 'var(--color-text-muted)' }}>👤 <strong>Cliente:</strong> {p.cliente_nombre}</p>
                                <div style={{ marginTop: '1.5rem', fontSize: '1.6rem', color: 'white' }}>
                                    <span style={{ color: 'var(--color-text-muted)', fontSize: '1rem', display: 'block' }}>Total de la compra:</span>
                                    ${Number(p.total).toFixed(2)}
                                </div>
                            </div>

                            {/* CAJA DERECHA: Controles Activos */}
                            <div style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                
                                {/* Controles de Asignación (Solo Dueño) */}
                                {esProveedor && p.estado === 'PENDIENTE' && (
                                    <div className="input-group" style={{ margin: 0 }}>
                                        <select className="input-field" onChange={(e) => assignDriver(p.id, e.target.value)} defaultValue="">
                                            <option value="" disabled>📡 Asignar Unidad Móvil...</option>
                                            {repartidores.map(r => (
                                                <option key={r.id} value={r.id}>🚚 {r.nombre}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                    Repartidor: {p.repartidor_nombre ? <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>🚚 {p.repartidor_nombre}</span> : 'A la espera de unidad'}
                                </p>

                                {/* Controles de Cambio de Fase */}
                                {p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO' && (
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                                        {/* Acciones Exclusivas del Repartidor */}
                                        {esRepartidor && p.estado === 'ASIGNADO' && (
                                            <button className="btn" style={{ background: '#8b5cf6', color: 'white', flex: 1 }} onClick={() => changeStatus(p.id, 'EN_CAMINO')}>🛣️ En Ruta</button>
                                        )}
                                        {esRepartidor && p.estado === 'EN_CAMINO' && (
                                            <button className="btn" style={{ background: '#10b981', color: 'white', flex: 1 }} onClick={() => changeStatus(p.id, 'ENTREGADO')}>✅ Entregar</button>
                                        )}
                                        
                                        {/* Opciones del Proveedor */}
                                        {esProveedor && p.estado === 'PENDIENTE' && (
                                            <p style={{ fontSize: '0.8rem', color: '#f59e0b', width: '100%', textAlign: 'center' }}>Asigna un repartidor arriba ☝️ para que inicie la entrega.</p>
                                        )}
                                        
                                        {esProveedor && (
                                            <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', flex: 1 }} onClick={() => changeStatus(p.id, 'CANCELADO')}>❌ Abortar Misión</button>
                                        )}
                                        
                                        {/* Botón Maestro de Edición (Proveedor) */}
                                        {esProveedor && p.estado !== 'ENTREGADO' && (
                                            <button className="btn btn-outline" style={{ flex: '1 1 100%' }} onClick={() => abrirModificacion(p.id)}>
                                                ✏️ Modificar Artículos del Pedido
                                            </button>
                                        )}
                                    </div>
                                )}
                                
                                {/* Botón de Visualización de Detalle (Cliente) */}
                                {esCliente && (
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                                        <button className="btn btn-outline" style={{ flex: '1 1 100%' }} onClick={() => abrirModificacion(p.id)}>
                                            📄 Ver Detalle del Pedido
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* MODAL / PANTALLA INTELIGENTE DE MODIFICACIÓN DE ORDER */}
            {modificandoPedidoId && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div className="glass-panel animate-fade-in" style={{ width: '600px', maxWidth: '90%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ fontSize: '1.5rem', color: 'var(--color-primary)', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                            {esProveedor ? `Modificando Pedido #${modificandoPedidoId}` : `Detalle de tu Pedido #${modificandoPedidoId}`}
                        </h3>
                        
                        {esProveedor && <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>Añade o quita productos de este pedido en tiempo real. El stock se restaurará y descontará automáticamente de la base de datos de la franquicia.</p>}

                        {esProveedor && (
                            <div style={{ background: 'rgba(0,0,0,0.4)', borderRadius: '8px', padding: '1rem', marginBottom: '2rem' }}>
                                <h4 style={{ marginBottom: '1rem', color: 'white' }}>Añadir al Ticket:</h4>
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                {productosMenu.map(pm => (
                                    <button key={pm.id} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => addAlCarrito(pm.id, pm.nombre)}>
                                        + {pm.nombre} ({pm.stock} disp.)
                                    </button>
                                ))}
                            </div>
                        </div>
                        )}

                        <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '8px', padding: '1rem', marginBottom: '2rem' }}>
                            <h4 style={{ marginBottom: '1rem', color: 'white' }}>Artículos Confirmados:</h4>
                            {carritoTemporal.map(ct => (
                                <div key={ct.producto_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed rgba(255,255,255,0.1)', padding: '0.5rem 0' }}>
                                    <span style={{ color: 'white' }}>{ct.nombre}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        {esProveedor && <button onClick={() => quitarDelCarrito(ct.producto_id)} style={{ background: 'none', border: '1px solid var(--color-text-muted)', color: 'white', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer' }}>-</button>}
                                        <span style={{ fontWeight: 'bold', width: '20px', textAlign: 'center' }}>x{ct.cantidad}</span>
                                        {esProveedor && <button onClick={() => addAlCarrito(ct.producto_id, ct.nombre)} style={{ background: 'none', border: '1px solid var(--color-primary)', color: 'var(--color-primary)', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer' }}>+</button>}
                                    </div>
                                </div>
                            ))}
                            {carritoTemporal.length === 0 && <p style={{ color: 'red', fontSize: '0.9rem', marginTop: '1rem' }}>No puedes dejar el ticket vacío. Cancela el pedido en su lugar.</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {esProveedor && (
                                <button className="btn btn-primary" style={{ flex: 1 }} onClick={guardarModificacion} disabled={carritoTemporal.length === 0}>
                                    Guardar Cambios
                                </button>
                            )}
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setModificandoPedidoId(null)}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
