import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Catalog = () => {
    // RUTEO: Extraer a qué purificadora entró el cliente
    const { purificadoraId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const nombreTienda = location.state?.nombreTienda || 'La Purificadora';

    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [address, setAddress] = useState('');
    const [modoManual, setModoManual] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Filtramos enviándole el ID de la franquicia actual
                const res = await api.get(`/products?purificadora_id=${purificadoraId}`);
                setProducts(res.data);
                
                // Cargar Libreta de direcciones en paralelo
                const resDir = await api.get('/direcciones');
                setSavedAddresses(resDir.data);
                if (resDir.data.length > 0) setAddress(resDir.data[0].calle_numero);

            } catch (error) {
                console.error("Error al cargar productos:", error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [purificadoraId]);

    const addToCart = (product) => {
        setCart(prevCart => {
            const exists = prevCart.find(item => item.id === product.id);
            if (exists) {
                return prevCart.map(item => item.id === product.id ? { ...item, cantidad: item.cantidad + 1 } : item);
            }
            return [...prevCart, { ...product, cantidad: 1 }];
        });
    };

    const decrementCartQuantity = (productId) => {
        setCart(prevCart => {
            const exists = prevCart.find(item => item.id === productId);
            if (!exists) return prevCart;
            
            if (exists.cantidad === 1) {
                return prevCart.filter(item => item.id !== productId);
            }
            return prevCart.map(item => item.id === productId ? { ...item, cantidad: item.cantidad - 1 } : item);
        });
    };

    const handleCheckout = async () => {
        if (!address) return alert('Por favor, ingresa tu dirección.');

        const payload = {
            direccion_entrega: address,
            purificadora_id: Number(purificadoraId), // Indispensable para SaaS
            carrito: cart.map(item => ({ producto_id: item.id, cantidad: item.cantidad })) 
        };

        try {
            const res = await api.post('/orders', payload);
            setSuccessMsg(res.data.message);
            setCart([]);
            setAddress('');
            
            // Rebotar al Dashboard de Cliente luego de 2 segundos para ver su pedido
            setTimeout(() => navigate('/panel'), 2000);
        } catch (error) {
            alert(error.response?.data?.message || 'Error Lógico o de Seguridad.');
        }
    };

    const cartTotal = cart.reduce((sum, item) => sum + (Number(item.precio) * item.cantidad), 0);

    return (
        <div className="app-container" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', marginTop: '2rem' }}>
            
            <div className="animate-fade-in">
                {/* Botón de regreso rápido al marketplace */}
                <button className="btn btn-outline" style={{ marginBottom: '1.5rem', padding: '0.4rem 1rem' }} onClick={() => navigate('/sucursales')}>
                    ← Volver a Sucursales
                </button>

                <h2 style={{ fontSize: '2.5rem', marginBottom: '0.1rem', color: 'white' }}>
                    {nombreTienda}
                </h2>
                <p style={{ marginBottom: '2.5rem', color: 'var(--color-primary)' }}>Catálogo de artículos y agua purificada fresca.</p>
                
                {loading ? (
                    <p style={{ color: 'var(--color-primary)' }}>Revisando el inventario actual de la sucursal...</p>
                ) : (
                    <div className="grid-auto">
                        {products.length === 0 && <div className="glass-panel" style={{ padding: '2rem' }}><p>Esta sucursal aún no tiene menú cargado.</p></div>}

                        {products.map(prod => (
                            <div key={prod.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ height: '140px', background: 'radial-gradient(circle, rgba(0,210,255,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
                                    {prod.nombre.toLowerCase().includes('garrafón') ? '🚰' : (prod.nombre.toLowerCase().includes('sello') ? '⏺' : '💧')}
                                </div>
                                
                                <h3 style={{ fontSize: '1.3rem', marginBottom: '0.4rem', color: 'white' }}>{prod.nombre}</h3>
                                <p style={{ fontSize: '0.9rem', flexGrow: 1, color: 'var(--color-text-muted)' }}>{prod.descripcion}</p>
                                
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                                    <span style={{ fontSize: '1.4rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>
                                        ${Number(prod.precio).toFixed(2)}
                                    </span>
                                    <button className="btn btn-outline" onClick={() => addToCart(prod)} style={{ padding: '0.5rem 1.2rem' }}>
                                        + Agregar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* CARRITO (IDÉNTICO AL ANTERIOR PERO ENCAPSULADO PARA ESTA TIENDA) */}
            <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem 2rem', height: 'fit-content', position: 'sticky', top: '120px', background: 'rgba(10, 15, 28, 0.9)', boxShadow: '0 0 40px rgba(0, 210, 255, 0.08)' }}>
                <h3 style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem', marginBottom: '1.5rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    🛒 Tu Pedido a {nombreTienda.split(' ')[0]}
                </h3>
                
                {successMsg && (
                    <div className="animate-fade-in" style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--color-success)', color: '#6ee7b7', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                        ✅ {successMsg}
                    </div>
                )}

                {cart.length === 0 ? (
                    <div style={{ padding: '3rem 0', textAlign: 'center', opacity: '0.6' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛍️</div>
                        <p style={{ margin: 0 }}>Aún no hay artículos.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                        {cart.map(item => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1rem', color: '#e2e8f0', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', padding: '0.2rem' }}>
                                        <button onClick={() => decrementCartQuantity(item.id)} style={{ background: 'none', border: 'none', color: 'white', width: '25px', height: '25px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>-</button>
                                        <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', width: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{item.cantidad}</span>
                                        <button onClick={() => addToCart(item)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', width: '25px', height: '25px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                                    </div>
                                    <span>{item.nombre}</span>
                                </div>
                                <span style={{ fontWeight: 'bold' }}>${(Number(item.precio) * item.cantidad).toFixed(2)}</span>
                            </div>
                        ))}
                        
                        <div style={{ borderTop: '1px dashed rgba(255,255,255,0.2)', paddingTop: '1.5rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.3rem', alignItems: 'center' }}>
                            <span style={{ fontWeight: '500' }}>Total MXN:</span>
                            <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '1.8rem' }}>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>
                )}

                <div className="input-group">
                    <label style={{ color: 'var(--color-primary)' }}>¿Dónde lo entregamos?</label>
                    {savedAddresses.length > 0 && !modoManual ? (
                        <select className="input-field" value={address} onChange={(e) => {
                            if (e.target.value === 'MANUAL') {
                                setModoManual(true);
                                setAddress('');
                            } else {
                                setAddress(e.target.value);
                            }
                        }} style={{ background: 'rgba(0,0,0,0.5)', height: '50px' }}>
                            {savedAddresses.map(d => (
                                <option key={d.id} value={d.calle_numero}>{d.es_principal ? '⭐' : '📍'} {d.alias} ({d.calle_numero})</option>
                            ))}
                            <option value="MANUAL">✍️ Usar otra dirección manual...</option>
                        </select>
                    ) : (
                        <div>
                            <textarea 
                                className="input-field" 
                                placeholder="Escribe tu calle detallada o ve a 'Mi Perfil' para guardar una dirección."
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                rows="3"
                                style={{ resize: 'none', background: 'rgba(0,0,0,0.3)', marginBottom: '0.5rem' }}
                            ></textarea>
                            {savedAddresses.length > 0 && (
                                <button className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }} onClick={() => { setModoManual(false); setAddress(savedAddresses[0].calle_numero); }}>
                                    Volver a Libreta Guardada
                                </button>
                            )}
                        </div>
                    )}
                </div>
                
                <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', marginTop: '1rem' }} 
                    disabled={cart.length === 0 || !address}
                    onClick={handleCheckout}
                >
                    Confirmar Pedido
                </button>
            </div>
        </div>
    );
};

export default Catalog;
