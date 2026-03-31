import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Inventario = () => {
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ nombre: '', descripcion: '', precio: '', stock: '' });

    const fetchInventario = async () => {
        try {
            // Desenmascaramos el JWT localmente para extraer a qué sucursal pertenecemos
            const user = JSON.parse(atob(localStorage.getItem('token').split('.')[1])); 
            const res = await api.get(`/products?purificadora_id=${user.purificadora_id}`);
            setProductos(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchInventario(); }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await api.put(`/products/${editing}`, form);
            } else {
                await api.post('/products', form);
            }
            setEditing(null);
            setForm({ nombre: '', descripcion: '', precio: '', stock: '' });
            fetchInventario();
        } catch (error) {
            alert(error.response?.data?.message || 'Falla de subida.');
        }
    };

    const handleEdit = (prod) => {
        setEditing(prod.id);
        setForm(prod);
    };

    const handleDelete = async (id) => {
        if(!window.confirm('¿Borrar definitivamente este producto? Cuidado si hay usuarios pidiéndolo ahora mismo.')) return;
        try {
            await api.delete(`/products/${id}`);
            fetchInventario();
        } catch (error) {
            alert(error.response?.data?.message || 'Error eliminando. (Posible restricción MySQL)');
        }
    }

    return (
        <div className="app-container animate-fade-in" style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '2rem' }}>Centro de Inventario</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* FORMULARIO EDITORIAL */}
                <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
                    <h3 style={{ color: 'var(--color-primary)' }}>{editing ? 'Modificar Artículo' : 'Nuevo Artículo'}</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                        <div className="input-group">
                            <label>Nombre Comercial</label>
                            <input className="input-field" name="nombre" value={form.nombre} onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <label>Ficha Técnica / Descripción</label>
                            <input className="input-field" name="descripcion" value={form.descripcion} onChange={handleChange} />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label>Precio Final ($)</label>
                                <input type="number" step="0.01" className="input-field" name="precio" value={form.precio} onChange={handleChange} required />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label>Existencias (Stock)</label>
                                <input type="number" className="input-field" name="stock" value={form.stock} onChange={handleChange} required />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary">{editing ? 'Guardar Cambios' : 'Lanzar al Mercado'}</button>
                        {editing && <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm({ nombre: '', descripcion: '', precio: '', stock: '' }); }}>Cancelar / Volver</button>}
                    </form>
                </div>

                {/* VISOR DE TABLA DE PRODUCTOS EN TIEMPO REAL */}
                <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
                    <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Tu Menú Dinámico</h3>
                    {loading ? <p>Conectando con base de datos unificada...</p> : (
                        <table style={{ width: '100%', marginTop: '1.5rem', borderCollapse: 'collapse', textAlign: 'left', color: '#e2e8f0' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>SKU</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-primary)' }}>Nombre</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>P.V.P</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-primary)' }}>Stock Almacén</th>
                                    <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)', textAlign: 'right' }}>Administración</th>
                                </tr>
                            </thead>
                            <tbody>
                                {productos.map(p => (
                                    <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1rem 0', opacity: 0.6 }}>#{p.id}</td>
                                        <td style={{ padding: '1rem 0', fontWeight: 'bold' }}>{p.nombre}</td>
                                        <td style={{ padding: '1rem 0' }}>${Number(p.precio).toFixed(2)}</td>
                                        <td style={{ padding: '1rem 0' }}>
                                            <span style={{ padding: '0.3rem 0.8rem', background: p.stock > 10 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: p.stock > 10 ? '#34d399' : '#f87171', border: p.stock > 10 ? '1px solid #34d399' : '1px solid #f87171', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                                {p.stock} unidades
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                                            <button className="btn" style={{ padding: '0.4rem 0.8rem', marginRight: '0.5rem', background: 'rgba(255,255,255,0.1)' }} onClick={() => handleEdit(p)}>✏️</button>
                                            <button className="btn" style={{ padding: '0.4rem 0.8rem', background: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }} onClick={() => handleDelete(p.id)}>🗑️</button>
                                        </td>
                                    </tr>
                                ))}
                                {productos.length === 0 && (
                                    <tr><td colSpan="5" style={{ padding: '3rem 0', textAlign: 'center', opacity: 0.5 }}>El menú está vacío. Sube tu primer producto a la izquierda.</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};
export default Inventario;
