import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client.js';

const IMAGENES_CARRUSEL = [
  {
    src: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80',
    titulo: 'Acervo Bibliográfico Moderno',
    descripcion: 'Miles de títulos organizados por especialidad académica y disponibilidad en tiempo real.',
  },
  {
    src: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80',
    titulo: 'Espacios de Estudio e Investigación',
    descripcion: 'Consulta rápida para estudiantes y docentes desde cualquier campus o dispositivo.',
  },
  {
    src: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80',
    titulo: 'Gestión Ágil de Préstamos',
    descripcion: 'Control automático de fechas límite, renovaciones y devoluciones sin papeleo.',
  },
  {
    src: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
    titulo: 'Plataforma Digital UTP',
    descripcion: 'Indicadores en vivo, carnets de socios y reportes listos para la toma de decisiones.',
  },
];

const Inicio = () => {
  const [indicadores, setIndicadores] = useState(null);
  const [apiActiva, setApiActiva] = useState(true);
  const [indiceCarrusel, setIndiceCarrusel] = useState(0);

  useEffect(() => {
    let activo = true;
    client
      .get('/reportes/indicadores')
      .then(({ data }) => {
        if (activo && data?.datos) {
          setIndicadores(data.datos);
          setApiActiva(true);
        }
      })
      .catch(() => {
        if (activo) setApiActiva(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setIndiceCarrusel((prev) => (prev + 1) % IMAGENES_CARRUSEL.length);
    }, 4500);
    return () => window.clearInterval(intervalo);
  }, []);

  const anteriorSlide = () => {
    setIndiceCarrusel((prev) => (prev - 1 + IMAGENES_CARRUSEL.length) % IMAGENES_CARRUSEL.length);
  };

  const siguienteSlide = () => {
    setIndiceCarrusel((prev) => (prev + 1) % IMAGENES_CARRUSEL.length);
  };

  const totalLibros = indicadores?.titulos_registrados ?? '+5,000';
  const totalSocios = indicadores?.socios_activos ?? '1,200';
  const totalPrestamos = indicadores?.prestamos_activos ?? '24/7';
  const slideActual = IMAGENES_CARRUSEL[indiceCarrusel];

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <span className="api-badge">
            <span className={`api-dot ${apiActiva ? 'online' : 'standby'}`} />
            {apiActiva ? 'API conectada · v1.4.0' : 'BiblioTech UTP · v1.4.0'}
          </span>
          <h1 className="hero-title">
            Gestión Inteligente <span>de tu Biblioteca</span>
          </h1>
          <p className="hero-subtitle">
            BiblioTech UTP centraliza el catálogo de libros, el registro de socios
            y el control de préstamos de manera ágil y moderna.
          </p>
          <div className="hero-actions">
            <Link to="/libros" className="btn-primary">Explorar Catálogo</Link>
            <Link to="/prestamos" className="btn-outline">Ver Préstamos</Link>
          </div>
        </div>

        <div className="hero-image-wrapper">
          <div className="hero-video-box">
            <iframe
              src="https://www.youtube.com/embed/2hRW0QPNOEM?autoplay=1&mute=1&loop=1&playlist=2hRW0QPNOEM&controls=0&rel=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&playsinline=1&disablekb=1"
              title="Conoce la Biblioteca Virtual UTP"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="floating-stats">
            <div className="floating-card">
              <div className="icon">📚</div>
              <div className="stat-info">
                <h4>{totalLibros}</h4>
                <span>Títulos</span>
              </div>
            </div>
            <div className="floating-card">
              <div className="icon">👥</div>
              <div className="stat-info">
                <h4>{totalSocios}</h4>
                <span>Socios activos</span>
              </div>
            </div>
            <div className="floating-card">
              <div className="icon">🔖</div>
              <div className="stat-info">
                <h4>{totalPrestamos}</h4>
                <span>{indicadores ? 'Préstamos' : 'Acceso digital'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <Link to="/libros" className="feature-card feature-card-link">
          <div className="feature-img-container">
            <img src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" alt="Catálogo" />
          </div>
          <div className="feature-content">
            <h3>Catálogo Digital</h3>
            <p>Organiza y busca libros por categoría, autor o título en cuestión de segundos.</p>
            <span className="feature-cta">Ir al catálogo →</span>
          </div>
        </Link>
        <Link to="/prestamos" className="feature-card feature-card-link">
          <div className="feature-img-container">
            <img src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" alt="Préstamos" />
          </div>
          <div className="feature-content">
            <h3>Préstamos Rápidos</h3>
            <p>Gestiona devoluciones, renovaciones y asignaciones con un par de clics.</p>
            <span className="feature-cta">Ver préstamos →</span>
          </div>
        </Link>
        <Link to="/dashboard" className="feature-card feature-card-link">
          <div className="feature-img-container">
            <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" alt="Reportes" />
          </div>
          <div className="feature-content">
            <h3>Reportes en Vivo</h3>
            <p>Supervisa el estado general de la biblioteca con estadísticas actualizadas.</p>
            <span className="feature-cta">Abrir dashboard →</span>
          </div>
        </Link>
      </section>

      <section className="video-showcase">
        <div className="video-info">
          <span className="section-eyebrow">Experiencia Académica UTP</span>
          <h2>Una biblioteca pensada para impulsar tu aprendizaje</h2>
          <p>
            En BiblioTech UTP transformamos la gestión bibliotecaria en una experiencia
            digital ágil, transparente y disponible desde cualquier dispositivo. Centraliza
            cada ejemplar, agiliza la atención a estudiantes y docentes, y mantén la
            trazabilidad completa de cada préstamo sin papeleo innecesario.
          </p>
          <ul className="benefits-list">
            <li>Búsqueda instantánea por título, autor, ISBN o especialidad académica.</li>
            <li>Control de socios con carnet digital, historial y límite de préstamos.</li>
            <li>Alertas de vencimiento y tasa de devolución en tiempo real.</li>
            <li>Arquitectura moderna lista para escritorio, tablet y celular.</li>
          </ul>
        </div>
        <div className="carousel-box">
          <div className="carousel-viewport">
            <img
              src={slideActual.src}
              alt={slideActual.titulo}
              className="carousel-image"
            />
            <div className="carousel-caption">
              <h3>{slideActual.titulo}</h3>
              <p>{slideActual.descripcion}</p>
            </div>
            <button
              type="button"
              className="carousel-btn prev"
              onClick={anteriorSlide}
              aria-label="Imagen anterior"
            >
              ‹
            </button>
            <button
              type="button"
              className="carousel-btn next"
              onClick={siguienteSlide}
              aria-label="Siguiente imagen"
            >
              ›
            </button>
          </div>
          <div className="carousel-dots" role="tablist" aria-label="Galería de biblioteca">
            {IMAGENES_CARRUSEL.map((item, idx) => (
              <button
                key={item.titulo}
                type="button"
                className={`carousel-dot ${idx === indiceCarrusel ? 'active' : ''}`}
                onClick={() => setIndiceCarrusel(idx)}
                aria-label={`Ver imagen ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="steps-section">
        <div className="section-heading">
          <span className="section-eyebrow">Flujo de Gestión</span>
          <h2>¿Cómo funciona BiblioTech UTP?</h2>
          <p>Tres pasos simples para mantener ordenada toda la operación diaria de la biblioteca.</p>
        </div>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number">01</span>
            <h3>Consulta el Catálogo</h3>
            <p>Verifica al instante la disponibilidad de ejemplares físicos, editoriales y áreas temáticas.</p>
          </article>
          <article className="step-card">
            <span className="step-number">02</span>
            <h3>Valida al Socio</h3>
            <p>Administra perfiles de estudiantes, docentes y externos, revisando su estado y carnet.</p>
          </article>
          <article className="step-card">
            <span className="step-number">03</span>
            <h3>Registra y Monitorea</h3>
            <p>Emite préstamos, procesa devoluciones y analiza los indicadores clave desde el Dashboard.</p>
          </article>
        </div>
      </section>

      <section className="cta-banner">
        <div className="cta-banner-text">
          <h2>¿Listo para gestionar la biblioteca?</h2>
          <p>Accede al catálogo completo o revisa los indicadores operativos en vivo.</p>
        </div>
        <div className="cta-banner-actions">
          <Link to="/libros" className="btn-primary">Ir al Catálogo</Link>
          <Link to="/dashboard" className="btn-outline">Ver Indicadores</Link>
        </div>
      </section>
    </div>
  );
};

export default Inicio;
