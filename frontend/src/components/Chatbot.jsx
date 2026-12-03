import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client.js';

const SUGERENCIAS = [
  '📚 Buscar libros',
  '🔖 Cómo pedir préstamo',
  '👥 Límites de socios',
  '📊 Ver estadísticas',
];

const MENSAJE_INICIAL = {
  id: 1,
  autor: 'bot',
  texto:
    '¡Hola! Soy el asistente virtual de BiblioTech UTP. ¿En qué te ayudo hoy?',
  accion: null,
};

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function Chatbot() {
  const [abierto, setAbierto] = useState(false);
  const [entrada, setEntrada] = useState('');
  const [mensajes, setMensajes] = useState([MENSAJE_INICIAL]);
  const [escribiendo, setEscribiendo] = useState(false);
  const finChatRef = useRef(null);
  const siguienteId = useRef(2);
  const navigate = useNavigate();

  useEffect(() => {
    if (abierto) {
      finChatRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mensajes, abierto, escribiendo]);

  const responder = async (textoUsuario) => {
    const q = normalizar(textoUsuario);

    if (q.includes('estadistica') || q.includes('cuantos') || q.includes('resumen') || q.includes('indicador') || q.includes('dashboard')) {
      try {
        const { data } = await client.get('/reportes/indicadores');
        const ind = data?.datos;
        if (ind) {
          return {
            texto: `Ahora mismo hay ${ind.titulos_registrados} títulos (${ind.ejemplares_disponibles} de ${ind.ejemplares_totales} ejemplares disponibles), ${ind.socios_activos} socios activos y ${ind.prestamos_activos} préstamos en curso.`,
            accion: { etiqueta: 'Abrir Dashboard', ruta: '/dashboard' },
          };
        }
      } catch {
        return {
          texto: 'Puedes revisar los gráficos e indicadores completos en el Dashboard cuando el servidor esté conectado.',
          accion: { etiqueta: 'Ir al Dashboard', ruta: '/dashboard' },
        };
      }
    }

    if (q.includes('libro') || q.includes('catalogo') || q.includes('buscar') || q.includes('isbn')) {
      return {
        texto: 'En el Catálogo puedes buscar por título, autor o ISBN, filtrar por categoría y registrar o editar ejemplares.',
        accion: { etiqueta: 'Ir al Catálogo', ruta: '/libros' },
      };
    }

    if (q.includes('prestamo') || q.includes('devol') || q.includes('plazo') || q.includes('dia')) {
      return {
        texto: 'Para registrar un préstamo ve al módulo Préstamos, elige el libro disponible, el socio y el plazo (entre 1 y 30 días). Desde ahí también marcas devoluciones y exportas a PDF.',
        accion: { etiqueta: 'Ir a Préstamos', ruta: '/prestamos' },
      };
    }

    if (q.includes('socio') || q.includes('limite') || q.includes('carnet') || q.includes('estudiante') || q.includes('docente')) {
      return {
        texto: 'Límites simultáneos por tipo de socio: Docente hasta 5 libros, Estudiante hasta 3 libros y Externo 1 libro. Además puedes generar su Carnet Digital UTP y ver su historial.',
        accion: { etiqueta: 'Ir a Socios', ruta: '/socios' },
      };
    }

    if (q.includes('horario') || q.includes('hora') || q.includes('atencion') || q.includes('utp')) {
      return {
        texto: 'La plataforma digital BiblioTech UTP está disponible 24/7 para consultas. La atención presencial en biblioteca de campus es de lunes a sábado de 7:00 a.m. a 10:00 p.m.',
        accion: null,
      };
    }

    if (q.includes('hola') || q.includes('buenas') || q.includes('hey')) {
      return {
        texto: '¡Hola! Pregúntame sobre libros, préstamos, límites de socios, horarios o estadísticas en vivo.',
        accion: null,
      };
    }

    if (q.includes('gracias') || q.includes('genial') || q.includes('perfecto')) {
      return {
        texto: '¡Con gusto! Si necesitas algo más, aquí estoy.',
        accion: null,
      };
    }

    return {
      texto: 'Puedo ayudarte con: búsqueda en el catálogo, cómo registrar préstamos, límites y carnets de socios, horarios o estadísticas en vivo.',
      accion: null,
    };
  };

  const enviarMensaje = async (textoDirecto) => {
    const texto = (textoDirecto ?? entrada).trim();
    if (!texto || escribiendo) return;

    const msgUsuario = {
      id: siguienteId.current++,
      autor: 'usuario',
      texto,
      accion: null,
    };

    setMensajes((prev) => [...prev, msgUsuario]);
    if (!textoDirecto) setEntrada('');
    setEscribiendo(true);

    const respuesta = await responder(texto);
    window.setTimeout(() => {
      setMensajes((prev) => [
        ...prev,
        {
          id: siguienteId.current++,
          autor: 'bot',
          texto: respuesta.texto,
          accion: respuesta.accion,
        },
      ]);
      setEscribiendo(false);
    }, 260);
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    enviarMensaje();
  };

  const irARuta = (ruta) => {
    navigate(ruta);
    setAbierto(false);
  };

  return (
    <>
      {abierto && (
        <section className="chatbot-window" aria-label="Asistente virtual BiblioTech UTP">
          <header className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="8" width="16" height="12" rx="3" />
                  <path d="M12 4v4" />
                  <circle cx="12" cy="3" r="1" fill="currentColor" />
                  <circle cx="9" cy="13.5" r="1" fill="currentColor" />
                  <circle cx="15" cy="13.5" r="1" fill="currentColor" />
                  <path d="M9.5 17h5" />
                </svg>
              </div>
              <div>
                <strong>Asistente BiblioTech UTP</strong>
                <span>En línea · Ayuda rápida</span>
              </div>
            </div>
            <button
              type="button"
              className="btn-close"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar asistente"
            >
              &times;
            </button>
          </header>

          <div className="chatbot-messages">
            {mensajes.map((m) => (
              <div key={m.id} className={`chat-bubble ${m.autor}`}>
                <p>{m.texto}</p>
                {m.accion && (
                  <button
                    type="button"
                    className="chat-action-btn"
                    onClick={() => irARuta(m.accion.ruta)}
                  >
                    {m.accion.etiqueta} →
                  </button>
                )}
              </div>
            ))}
            {escribiendo && (
              <div className="chat-bubble bot chat-typing">
                <span>Escribiendo...</span>
              </div>
            )}
            <div ref={finChatRef} />
          </div>

          <div className="chatbot-suggestions">
            {SUGERENCIAS.map((sug) => (
              <button
                key={sug}
                type="button"
                className="chat-chip"
                onClick={() => enviarMensaje(sug)}
              >
                {sug}
              </button>
            ))}
          </div>

          <form className="chatbot-form" onSubmit={manejarSubmit}>
            <input
              type="text"
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              placeholder="Escribe tu consulta..."
              aria-label="Escribe tu consulta"
            />
            <button type="submit" className="chatbot-send" disabled={!entrada.trim()}>
              Enviar
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setAbierto((prev) => !prev)}
        aria-label={abierto ? 'Cerrar chat de ayuda' : 'Abrir chat de ayuda'}
        title="Asistente BiblioTech UTP"
      >
        {abierto ? '✕' : '💬'}
      </button>
    </>
  );
}

export default Chatbot;
