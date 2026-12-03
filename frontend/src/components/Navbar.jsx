import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import logoUtp from '../assets/logo-utp.svg';

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuAbierto(false);
    navigate('/');
  };

  const cerrarMenu = () => setMenuAbierto(false);

  const nombreUsuario = user?.name || 'Admin BiblioTech';
  const iniciales = nombreUsuario
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="nav-brand" onClick={cerrarMenu}>
          <div className="brand-logo">
            <img src={logoUtp} alt="Universidad Tecnológica del Perú" className="brand-logo-img" />
          </div>
          <div className="brand-text">
            <span className="brand-title">BiblioTech <span className="brand-utp">UTP</span></span>
            <span className="brand-subtitle">Sistema de Gestión de Biblioteca</span>
          </div>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((prev) => !prev)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${menuAbierto ? 'open' : ''}`}>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end onClick={cerrarMenu}>Inicio</NavLink>
          <NavLink to="/libros" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={cerrarMenu}>Libros</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/socios" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={cerrarMenu}>Socios</NavLink>
              <NavLink to="/prestamos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={cerrarMenu}>Préstamos</NavLink>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={cerrarMenu}>Dashboard</NavLink>
            </>
          )}

          <div className="nav-sesion">
            {isAuthenticated ? (
              <>
                <div className="nav-user-pill">
                  <span className="nav-avatar" aria-hidden="true">{iniciales}</span>
                  <span className="nav-usuario">{nombreUsuario}</span>
                </div>
                <button type="button" onClick={handleLogout} className="btn btn-salir">
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm" onClick={cerrarMenu}>
                Ingresar
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
