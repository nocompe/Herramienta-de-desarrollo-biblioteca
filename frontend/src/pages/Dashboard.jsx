import { useEffect, useState } from "react";
import client from "../api/client.js";

/**
 * MODULO 4 - Dashboard de indicadores
 * Resume el estado de la biblioteca: inventario, socios y prestamos.
 * Soporta filtrado por rango de fechas.
 */
function Dashboard() {
  const [indicadores, setIndicadores] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [vencidos, setVencidos] = useState([]);
  const [error, setError] = useState("");
  
  // Estados para los filtros de fecha
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [filtroActivo, setFiltroActivo] = useState(false);

  // Cargar datos con filtros
  const cargarDatos = async (desdeParam = "", hastaParam = "") => {
    try {
      const params = new URLSearchParams();
      if (desdeParam) params.append("desde", desdeParam);
      if (hastaParam) params.append("hasta", hastaParam);

      const queryString = params.toString() ? `?${params.toString()}` : "";

      const [resInd, resRank, resVenc] = await Promise.all([
        client.get(`/reportes/indicadores${queryString}`),
        client.get(`/reportes/libros-mas-prestados${queryString}`),
        client.get(`/reportes/prestamos-vencidos${queryString}`),
      ]);
      
      setIndicadores(resInd.data.datos);
      setRanking(resRank.data.datos);
      setVencidos(resVenc.data.datos);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  // Estado del carrusel de gráficos de línea en primera plana
  const [slideGrafico, setSlideGrafico] = useState(0);

  // Cargar datos inicialmente sin filtros
  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideGrafico((prev) => (prev + 1) % 3);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  // Manejar aplicación de filtros
  const aplicarFiltros = () => {
    if (!desde || !hasta) {
      setError("Por favor selecciona ambas fechas");
      return;
    }
    if (new Date(desde) > new Date(hasta)) {
      setError("La fecha 'desde' debe ser menor a la fecha 'hasta'");
      return;
    }
    cargarDatos(desde, hasta);
    setFiltroActivo(true);
  };

  // Limpiar filtros
  const limpiarFiltros = () => {
    setDesde("");
    setHasta("");
    setFiltroActivo(false);
    cargarDatos();
  };

  // Aplicar rango rápido de fechas
  const aplicarRangoRapido = (dias) => {
    const hoy = new Date();
    const inicio = new Date();
    inicio.setDate(hoy.getDate() - dias);
    const fmt = (f) => f.toISOString().slice(0, 10);
    const d = fmt(inicio);
    const h = fmt(hoy);
    setDesde(d);
    setHasta(h);
    cargarDatos(d, h);
    setFiltroActivo(true);
  };

  const tarjetas = indicadores
    ? [
        { etiqueta: "Títulos registrados", valor: indicadores.titulos_registrados, icono: "📚" },
        { etiqueta: "Ejemplares totales", valor: indicadores.ejemplares_totales, icono: "🏛️" },
        { etiqueta: "Ejemplares disponibles", valor: indicadores.ejemplares_disponibles, icono: "✅" },
        { etiqueta: "Socios activos", valor: indicadores.socios_activos, icono: "👥" },
        { etiqueta: "Préstamos activos", valor: indicadores.prestamos_activos, icono: "🔖" },
        { etiqueta: "Préstamos vencidos", valor: indicadores.prestamos_vencidos, alerta: true, icono: "⏰" },
        { etiqueta: "Devoluciones período", valor: indicadores.devoluciones_periodo, icono: "🔄" },
        { etiqueta: "Tasa devolución", valor: indicadores.tasa_devolucion, icono: "📈" },
      ]
    : [];

  // Datos calculados para gráficos SVG
  const totales = Number(indicadores?.ejemplares_totales || 0);
  const disponibles = Number(indicadores?.ejemplares_disponibles || 0);
  const enPrestamo = Math.max(0, totales - disponibles);
  const pctDisponible = totales > 0 ? Math.round((disponibles / totales) * 100) : 0;

  const tasaTexto = String(indicadores?.tasa_devolucion ?? "0").replace("%", "");
  const tasaNum = Math.min(100, Math.max(0, Number.parseFloat(tasaTexto) || 0));

  const activos = Number(indicadores?.prestamos_activos || 0);
  const vencidosCount = Number(indicadores?.prestamos_vencidos || 0);
  const devoluciones = Number(indicadores?.devoluciones_periodo || 0);
  const maxEstado = Math.max(1, activos, vencidosCount, devoluciones);

  const maxPrestamosLibro = Math.max(
    1,
    ...ranking.map((r) => Number(r.total_prestamos || 0))
  );

  // Agrupación por categoría desde el ranking
  const categoriasMap = ranking.reduce((acc, item) => {
    const cat = item.categoria || "General";
    acc[cat] = (acc[cat] || 0) + Number(item.total_prestamos || 0);
    return acc;
  }, {});
  const categoriasLista = Object.entries(categoriasMap).map(([nombre, total]) => ({
    nombre,
    total,
  }));
  const maxCategoria = Math.max(1, ...categoriasLista.map((c) => c.total));

  // Parámetros del anillo SVG (radio 44 -> circunferencia ~276.46)
  const RADIO = 44;
  const CIRC = 2 * Math.PI * RADIO;
  const offsetDisponible = CIRC - (pctDisponible / 100) * CIRC;
  const offsetTasa = CIRC - (tasaNum / 100) * CIRC;

  // Datos 100% reales para el carrusel de gráficos de línea en primera plana
  const slidesLinea = [
    {
      titulo: "Panorama General en Tiempo Real",
      subtitulo: "Métricas exactas actuales de inventario, comunidad y circulación",
      etiqueta: "Datos Reales • Sistema",
      colorA: "#3b82f6",
      nombreA: "Cantidad real",
      puntos: [
        { x: "Títulos", a: Number(indicadores?.titulos_registrados || 0) },
        { x: "Totales", a: totales },
        { x: "Disponibles", a: disponibles },
        { x: "Socios", a: Number(indicadores?.socios_activos || 0) },
        { x: "Activos", a: activos },
        { x: "Devueltos", a: devoluciones },
        { x: "Vencidos", a: vencidosCount },
      ],
    },
    {
      titulo: "Curva de Demanda por Título (Top 5)",
      subtitulo: "Préstamos reales registrados por cada libro del ranking",
      etiqueta: "Datos Reales • Ranking",
      colorA: "#c8102e",
      nombreA: "Préstamos reales",
      puntos:
        ranking.length > 0
          ? ranking.map((r, i) => ({
              x: r.titulo.length > 14 ? `${r.titulo.slice(0, 14)}…` : r.titulo || `#${i + 1}`,
              a: Number(r.total_prestamos || 0),
            }))
          : [{ x: "Sin datos", a: 0 }],
    },
    {
      titulo: "Tendencia Real por Categoría",
      subtitulo: "Total de préstamos reales agrupados por área temática",
      etiqueta: "Datos Reales • Categorías",
      colorA: "#10b981",
      nombreA: "Préstamos por categoría",
      puntos:
        categoriasLista.length > 0
          ? categoriasLista.map((c) => ({ x: c.nombre, a: c.total }))
          : [{ x: "Sin datos", a: 0 }],
    },
  ];

  const slideActual = slidesLinea[slideGrafico];
  const maxLinea = Math.max(1, ...slideActual.puntos.map((p) => p.a));
  const W = 920;
  const H = 200;
  const PAD_X = 54;
  const PAD_TOP = 26;
  const PAD_BOTTOM = 26;
  const usableH = H - PAD_TOP - PAD_BOTTOM;
  const puntosCount = slideActual.puntos.length;
  const stepX = puntosCount > 1 ? (W - PAD_X * 2) / (puntosCount - 1) : 0;
  const toY = (val) => H - PAD_BOTTOM - (val / maxLinea) * usableH;
  const coordsA = slideActual.puntos.map((p, i) => ({
    x: puntosCount > 1 ? PAD_X + i * stepX : W / 2,
    y: toY(p.a),
    val: p.a,
    label: p.x,
  }));
  const pathA = coordsA.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
  const areaA =
    coordsA.length > 1
      ? `${pathA} L${coordsA[coordsA.length - 1].x},${H - PAD_BOTTOM} L${coordsA[0].x},${H - PAD_BOTTOM} Z`
      : "";

  return (
    <section className="container" style={{ marginTop: "6px", marginBottom: "36px" }}>
      {/* Cabecera compacta + barra de filtros flaca */}
      <div className="dash-topbar">
        <div className="dash-title-compact">
          <span className="module-eyebrow">BiblioTech UTP • Analítica en Vivo</span>
          <h1>📊 Dashboard de la Biblioteca</h1>
        </div>
        <div className="dash-filter-slim">
          <div className="filter-pills">
            <button type="button" className="filter-pill" onClick={() => aplicarRangoRapido(7)}>7d</button>
            <button type="button" className="filter-pill" onClick={() => aplicarRangoRapido(30)}>30d</button>
            <button type="button" className="filter-pill" onClick={() => aplicarRangoRapido(365)}>1a</button>
          </div>
          <input id="desde" type="date" aria-label="Desde" value={desde} onChange={(e) => setDesde(e.target.value)} />
          <input id="hasta" type="date" aria-label="Hasta" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          <button type="button" className="btn btn-primario btn-slim" onClick={aplicarFiltros}>
            Aplicar
          </button>
          {filtroActivo && (
            <button type="button" className="btn btn-secundario btn-slim" onClick={limpiarFiltros}>
              Limpiar
            </button>
          )}
        </div>
      </div>

      {error && <div className="alerta error" style={{ marginBottom: "14px" }}>{error}</div>}

      {/* Gráfico de líneas tipo carrusel en primera plana */}
      <article className="tarjeta line-carousel-card">
        <div className="line-carousel-header">
          <div>
            <span className="line-eyebrow">{slideActual.etiqueta}</span>
            <h2>{slideActual.titulo}</h2>
            <p>{slideActual.subtitulo}</p>
          </div>
          <div className="line-carousel-controls">
            <div className="line-legend">
              <span><i style={{ background: slideActual.colorA }} />{slideActual.nombreA}</span>
            </div>
            <div className="line-nav-btns">
              <button
                type="button"
                className="line-nav-btn"
                onClick={() => setSlideGrafico((prev) => (prev + 2) % 3)}
                aria-label="Gráfico anterior"
              >
                ‹
              </button>
              <button
                type="button"
                className="line-nav-btn"
                onClick={() => setSlideGrafico((prev) => (prev + 1) % 3)}
                aria-label="Siguiente gráfico"
              >
                ›
              </button>
            </div>
          </div>
        </div>

        <div className="line-svg-container">
          <svg viewBox={`0 0 ${W} ${H + 14}`} className="line-chart-svg" role="img" aria-label={slideActual.titulo}>
            <defs>
              <linearGradient id="gradLineaA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={slideActual.colorA} stopOpacity="0.35" />
                <stop offset="100%" stopColor={slideActual.colorA} stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const y = H - PAD_BOTTOM - f * usableH;
              const valEje = Math.round(maxLinea * f);
              return (
                <g key={f}>
                  <line x1={PAD_X} y1={y} x2={W - PAD_X} y2={y} className="line-grid" />
                  <text x={PAD_X - 10} y={y + 4} textAnchor="end" className="line-axis-label">{valEje}</text>
                </g>
              );
            })}
            {areaA && <path d={areaA} fill="url(#gradLineaA)" />}
            {coordsA.length > 1 && (
              <path d={pathA} fill="none" stroke={slideActual.colorA} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
            {coordsA.map((c) => (
              <g key={`a-${c.label}`}>
                <circle cx={c.x} cy={c.y} r="5" fill="#0f172a" stroke={slideActual.colorA} strokeWidth="3" />
                <text x={c.x} y={c.y - 11} textAnchor="middle" className="line-val-label">{c.val}</text>
                <text x={c.x} y={H + 4} textAnchor="middle" className="line-axis-label">{c.label}</text>
              </g>
            ))}
          </svg>
        </div>

        <div className="line-carousel-dots">
          {slidesLinea.map((s, idx) => (
            <button
              key={s.titulo}
              type="button"
              className={`carousel-dot ${idx === slideGrafico ? "active" : ""}`}
              onClick={() => setSlideGrafico(idx)}
              aria-label={`Mostrar ${s.titulo}`}
            />
          ))}
        </div>
      </article>

      {/* 8 Indicadores KPI */}
      <div className="panel-indicadores">
        {tarjetas.map((tarjeta) => (
          <div key={tarjeta.etiqueta} className={tarjeta.alerta && tarjeta.valor > 0 ? "indicador alerta-indicador" : "indicador"}>
            <div className="indicador-top">
              <span className="indicador-valor">{tarjeta.valor}</span>
              <span className="indicador-icono" aria-hidden="true">{tarjeta.icono}</span>
            </div>
            <span className="indicador-etiqueta">{tarjeta.etiqueta}</span>
          </div>
        ))}
      </div>

      {/* Gráficos estadísticos */}
      <div className="charts-grid">
        {/* Gráfico 1: Donut disponibilidad de inventario */}
        <article className="tarjeta chart-card">
          <div className="chart-header">
            <h3>Disponibilidad de Inventario</h3>
            <span className="chart-badge">{totales} ejemplares</span>
          </div>
          <div className="donut-layout">
            <div className="donut-svg-wrap">
              <svg viewBox="0 0 110 110" className="donut-svg" aria-label={`Disponibilidad ${pctDisponible}%`}>
                <circle className="donut-track" cx="55" cy="55" r={RADIO} />
                <circle
                  className="donut-progress donut-blue"
                  cx="55"
                  cy="55"
                  r={RADIO}
                  strokeDasharray={CIRC}
                  strokeDashoffset={offsetDisponible}
                />
              </svg>
              <div className="donut-center">
                <strong>{pctDisponible}%</strong>
                <span>Disponible</span>
              </div>
            </div>
            <div className="donut-legend">
              <div className="legend-item">
                <span className="legend-dot dot-blue" />
                <div>
                  <strong>{disponibles}</strong>
                  <span>En estantería</span>
                </div>
              </div>
              <div className="legend-item">
                <span className="legend-dot dot-slate" />
                <div>
                  <strong>{enPrestamo}</strong>
                  <span>En préstamo</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Gráfico 2: Tasa de devolución y estado de préstamos */}
        <article className="tarjeta chart-card">
          <div className="chart-header">
            <h3>Salud de Préstamos</h3>
            <span className="chart-badge">Tasa {tasaNum}%</span>
          </div>
          <div className="donut-layout">
            <div className="donut-svg-wrap">
              <svg viewBox="0 0 110 110" className="donut-svg" aria-label={`Tasa de devolución ${tasaNum}%`}>
                <circle className="donut-track" cx="55" cy="55" r={RADIO} />
                <circle
                  className="donut-progress donut-green"
                  cx="55"
                  cy="55"
                  r={RADIO}
                  strokeDasharray={CIRC}
                  strokeDashoffset={offsetTasa}
                />
              </svg>
              <div className="donut-center">
                <strong>{tasaNum}%</strong>
                <span>Devuelto</span>
              </div>
            </div>
            <div className="mini-bars">
              <div className="mini-bar-row">
                <div className="mini-bar-labels">
                  <span>Activos</span>
                  <strong>{activos}</strong>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill fill-blue" style={{ width: `${(activos / maxEstado) * 100}%` }} />
                </div>
              </div>
              <div className="mini-bar-row">
                <div className="mini-bar-labels">
                  <span>Devueltos</span>
                  <strong>{devoluciones}</strong>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill fill-green" style={{ width: `${(devoluciones / maxEstado) * 100}%` }} />
                </div>
              </div>
              <div className="mini-bar-row">
                <div className="mini-bar-labels">
                  <span>Vencidos</span>
                  <strong>{vencidosCount}</strong>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill fill-red" style={{ width: `${(vencidosCount / maxEstado) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Gráfico 3: Barras horizontales Top 5 libros */}
        <article className="tarjeta chart-card">
          <div className="chart-header">
            <h3>Demanda por Título (Top 5)</h3>
            <span className="chart-badge">{ranking.length} títulos</span>
          </div>
          {ranking.length === 0 ? (
            <p className="chart-empty">Sin préstamos registrados en el período.</p>
          ) : (
            <div className="hbar-list">
              {ranking.map((item, idx) => {
                const ancho = Math.max(8, Math.round((Number(item.total_prestamos || 0) / maxPrestamosLibro) * 100));
                return (
                  <div key={item.titulo} className="hbar-item">
                    <div className="hbar-labels">
                      <span className="hbar-title">#{idx + 1} {item.titulo}</span>
                      <strong>{item.total_prestamos}</strong>
                    </div>
                    <div className="hbar-track">
                      <div className="hbar-fill" style={{ width: `${ancho}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        {/* Gráfico 4: Barras verticales por categoría */}
        <article className="tarjeta chart-card">
          <div className="chart-header">
            <h3>Préstamos por Categoría</h3>
            <span className="chart-badge">{categoriasLista.length} áreas</span>
          </div>
          {categoriasLista.length === 0 ? (
            <p className="chart-empty">Sin datos de categorías en el período.</p>
          ) : (
            <div className="vbar-chart">
              {categoriasLista.map((cat) => {
                const altura = Math.max(12, Math.round((cat.total / maxCategoria) * 100));
                return (
                  <div key={cat.nombre} className="vbar-col">
                    <span className="vbar-value">{cat.total}</span>
                    <div className="vbar-track">
                      <div className="vbar-fill" style={{ height: `${altura}%` }} />
                    </div>
                    <span className="vbar-label" title={cat.nombre}>{cat.nombre}</span>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </div>

      <div className="tarjeta">
        <h2>Top 5 libros más prestados</h2>
        <div className="tabla-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Título</th>
                <th>Autor</th>
                <th>Categoría</th>
                <th>Préstamos</th>
              </tr>
            </thead>
            <tbody>
              {ranking.length === 0 && (
                <tr>
                  <td colSpan="5" className="tabla-vacia">Todavía no se registran préstamos.</td>
                </tr>
              )}
              {ranking.map((fila, indice) => (
                <tr key={fila.titulo}>
                  <td><strong>#{indice + 1}</strong></td>
                  <td>{fila.titulo}</td>
                  <td>{fila.autor}</td>
                  <td><span className="badge activo">{fila.categoria}</span></td>
                  <td><strong>{fila.total_prestamos}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tarjeta">
        <h2>Préstamos vencidos</h2>
        <div className="tabla-wrapper">
          <table>
            <thead>
              <tr>
                <th>Libro</th>
                <th>Socio</th>
                <th>Correo</th>
                <th>Venció el</th>
                <th>Días</th>
              </tr>
            </thead>
            <tbody>
              {vencidos.length === 0 && (
                <tr>
                  <td colSpan="5" className="tabla-vacia">No hay préstamos vencidos. Todo en orden.</td>
                </tr>
              )}
              {vencidos.map((fila) => (
                <tr key={fila.id}>
                  <td>{fila.libro}</td>
                  <td>{fila.socio}</td>
                  <td>{fila.correo}</td>
                  <td>{fila.fecha_devolucion_esperada}</td>
                  <td>
                    <span className="badge pendiente">{fila.dias_vencido}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
