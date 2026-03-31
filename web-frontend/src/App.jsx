import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';

// Componentes Reutilizables y Páginas Core
import Navbar from './components/Navbar';
import Login from './pages/Login';
import PurificadorasList from './pages/PurificadorasList'; 
import Catalog from './pages/Catalog'; 
import Dashboard from './pages/Dashboard'; 
import Inventario from './pages/Inventario';
import Empleados from './pages/Empleados';
import Perfil from './pages/Perfil';
import SuperAdmin from './pages/SuperAdmin';
import Registro from './pages/Registro';
import ResetPassword from './pages/ResetPassword';

// Componente Landing de Bienvenida (Portada del negocio)
const Home = () => (
    <div className="app-container animate-fade-in" style={{ textAlign: 'center', marginTop: '10vh' }}>
        <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: 'rgba(0,210,255,0.1)', color: 'var(--color-primary)', borderRadius: '20px', marginBottom: '1.5rem', fontWeight: 'bold', letterSpacing: '1px' }}>MARKETPLACE SAAS</div>
        <h1 style={{ fontSize: '4.5rem', lineHeight: '1.1' }}>Tu plataforma de<br/>Agua Purificada.</h1>
        <p style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '1.5rem auto 0 auto', color: 'var(--color-text-muted)' }}>
            Descubre las purificadoras locales, pide a domicilio en segundos, 
            y si eres dueño de negocio, administra todas tus sucursales y envíos en un solo lugar.
        </p>
        
        <div style={{ marginTop: '3.5rem', display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>Ingresar al Portal Seguro</Link>
        </div>
        
        <div className="glass-panel" style={{ marginTop: '5rem', padding: '2.5rem', maxWidth: '800px', margin: '5rem auto 0 auto', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <div style={{ fontSize: '4rem' }}>🚀</div>
                <div>
                    <h3 style={{ color: 'var(--color-primary)', fontSize: '1.6rem', marginBottom: '0.5rem' }}>Multi-Tienda Activo.</h3>
                    <p style={{ margin: 0, color: 'var(--color-text-muted)', lineHeight: '1.5' }}>Con PurificApp, los clientes tienen la libertad de elegir a qué marca comprarle diariamente, mientras cada dueño maneja sus rutas logísticas privadas. El futuro del SaaS.</p>
                </div>
            </div>
        </div>
    </div>
);

// Guards de Navegación 
const PrivateRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('token');
    if (!token) return <Navigate to="/login" />;
    
    try {
        const user = JSON.parse(atob(token.split('.')[1]));
        if (allowedRoles && !allowedRoles.includes(user.rol)) {
            return <Navigate to="/" />; // Rol no autorizado a esta página
        }
        return children;
    } catch {
        return <Navigate to="/login" />;
    }
};

function App() {
  return (
    <BrowserRouter>
      {/* Esferas Neón de Fondo (Decoración Global) */}
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      
      {/* Barra de Navegación Fija y Reactiva */}
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Rutas Totalmente Blindadas Analíticamente: PrivateRoute */}
        {/* B2C Clientes */}
        <Route path="/sucursales" element={<PrivateRoute allowedRoles={['CLIENTE']}><PurificadorasList /></PrivateRoute>} /> 
        <Route path="/catalogo/:purificadoraId" element={<PrivateRoute allowedRoles={['CLIENTE']}><Catalog /></PrivateRoute>} /> 
        <Route path="/perfil" element={<PrivateRoute allowedRoles={['CLIENTE']}><Perfil /></PrivateRoute>} /> 
        
        {/* Logística / B2B */}
        <Route path="/panel" element={<PrivateRoute allowedRoles={['PROVEEDOR', 'REPARTIDOR', 'CLIENTE']}><Dashboard /></PrivateRoute>} /> 
        <Route path="/inventario" element={<PrivateRoute allowedRoles={['PROVEEDOR']}><Inventario /></PrivateRoute>} /> 
        <Route path="/empleados" element={<PrivateRoute allowedRoles={['PROVEEDOR']}><Empleados /></PrivateRoute>} /> 
        
        {/* Capa Universal */}
        <Route path="/perfil" element={<PrivateRoute allowedRoles={['CLIENTE', 'PROVEEDOR', 'REPARTIDOR', 'SUPERADMIN']}><Perfil /></PrivateRoute>} /> 

        {/* Capa Master SaaS */}
        <Route path="/franquicias" element={<PrivateRoute allowedRoles={['SUPERADMIN']}><SuperAdmin /></PrivateRoute>} /> 
        
        {/* Redirección Segura en caso de error 404 */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
