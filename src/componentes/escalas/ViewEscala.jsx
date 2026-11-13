import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './viewescala.css';
import { Link } from "react-router-dom";
import axios from 'axios';
import './previewescalas.css';
import { environment } from '../../environment';
import EscalaAdjuntos from './EscalaAdjuntos';
import '../../App.css';

// Componente para la celda de estado con interacción de aprobación
const EstadoServicioCell = ({ servicio, index, escalaId, onEstadoChange }) => {
  const [estado, setEstado] = useState(servicio.estado_servicio || 'Pendiente');
  const [confirmando, setConfirmando] = useState(false);
const [loading, setLoading] = useState(false);
const handleConfirmar = async () => {
    try {
      setLoading(true);

      // Llamada al endpoint del backend que creará la factura fantasma y el servicio
      await axios.put(`${environment.API_URL}escalas/${escalaId}/aprobar-servicio-fantasma`, {
        servicio: servicio.servicio,
        estado: 'Aprobado'
      });

      // Actualizamos estado visual local
      setEstado('Aprobado');
      setConfirmando(false);

      // Notificamos al componente padre si es necesario refrescar algo
      if (onEstadoChange) {
        onEstadoChange(index, 'Aprobado');
      }
    } catch (err) {
      console.error('Error al aprobar el servicio:', err);
      alert('Hubo un error al guardar la aprobación en la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  const esAprobado = estado.toLowerCase() === 'aprobado';

  if (esAprobado) {
    return (
      <span 
        onClick={() => setConfirmando(true)}
        className="badge-estado aprobado clickable"
        title="Clic para cambiar estado"
      >
        ✓ Aprobado
      </span>
    );
  }

  return (
    <div className="estado-cell-container">
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="badge-estado pendiente"
        title="Clic para aprobar servicio"
      >
        ⏳ Pendiente
      </button>

      {/* Modal de confirmación centrado en pantalla */}
      {confirmando && (
        <div className="modal-overlay-aprobacion" onClick={() => setConfirmando(false)}>
          <div className="modal-box-aprobacion" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-container">⚠️</div>
            <h4 className="modal-titulo">¿Aprobar este servicio?</h4>
            <p className="modal-subtitulo">{servicio.servicio}</p>
            
            {!servicio.pdf && (
              <p className="modal-advertencia">Este servicio aún no tiene factura adjunta.</p>
            )}

            <div className="modal-botones">
              <button
                type="button"
                onClick={() => setConfirmando(false)}
                className="btn-modal-cancelar"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmar}
                className="btn-modal-confirmar"
              >
                Sí, aprobar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para mostrar detalles generales de la escala (Facturas)
const Facturas = ({ facturas, searchTerm, handleSearch }) => {
  const filteredFacturas = facturas.filter((factura) => {
    return (
      factura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      factura.proveedor.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="view-escala-facturas">
      <div className="search-bar">
        <input
          className='input_buscar'
          type="text"
          placeholder="Buscar"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      {filteredFacturas && filteredFacturas.length > 0 ? (
        <div className='contenedor-tabla-app' style={{ maxHeight: "53vh", overflowY: "auto" }}>
          <table className="tabla-app">
            <thead>
              <tr>
                <th>Numero</th>
                <th>Fecha</th>
                <th>Monto</th>
                <th>Proveedor</th>
                <th>Gia</th>
                <th>PDF</th>
              </tr>
            </thead>
            <tbody>
              {filteredFacturas.map((factura) => (
                <tr key={factura.idfacturas}>
                  <td>{factura.numero}</td>
                  <td>{factura.fecha}</td>
                  <td>{factura.moneda} {factura.monto}</td>
                  <td>{factura.proveedor}</td>
                  <td>
                    <input type="checkbox" checked={!!factura.gia} disabled />
                  </td>
                  <td>{factura.url_factura ? <a href={factura.url_factura} target="_blank" rel="noreferrer">📄</a> : '❌'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No se encontraron facturas para esta escala.</p>
      )}
      <Link to="/previewescalas"><button className="btn-estandar">Volver</button></Link>
    </div>
  );
};

// Componente para Adjuntos
const Adjuntos = ({ adjuntos, searchTerm, handleSearch, id, fetchAdjuntos }) => {
  const [isLoadingModal, setIsLoadingModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAgregarAdjunto = () => {
    setIsLoadingModal(true);
    setIsLoadingModal(false);
    setIsModalOpen(true);
  };

  const closeModalAdjuntos = () => {
    setIsModalOpen(false);
  };

  const filteredAdjuntos = adjuntos.filter((adjunto) => {
    return adjunto.tipo.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="view-escala-facturas">
      <div className="search-bar">
        <input
          className='input_buscar'
          type="text"
          placeholder="Buscar"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>
      <button className="add-button" onClick={handleAgregarAdjunto}>➕</button>

      {filteredAdjuntos && filteredAdjuntos.length > 0 ? (
        <div className='contenedor-tabla-app' style={{ maxHeight: "53vh", overflowY: "auto" }}>
          <table className="tabla-app2">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Notas</th>
                <th>PDF</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdjuntos.map((adjunto) => (
                <tr key={adjunto.idarchivosescala}>
                  <td>{adjunto.tipo}</td>
                  <td>{adjunto.notas}</td>
                  <td>{adjunto.url ? <a href={adjunto.url} target="_blank" rel="noreferrer">📄</a> : '❌'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No se encontraron adjuntos para esta escala.</p>
      )}
      <Link to="/previewescalas"><button className="btn-estandar">Volver</button></Link>
      
      {isLoadingModal && (
        <div className="modal-overlay-spinner active">
          <div className="loading-spinner"></div>
        </div>
      )}

      {!isLoadingModal && isModalOpen && (
        <div className="modal-overlay active" onClick={closeModalAdjuntos}>
          <div className="modal-container active" onClick={(e) => e.stopPropagation()}>
            <EscalaAdjuntos id={id} closeModal={closeModalAdjuntos} fetchAdjuntos={fetchAdjuntos} />
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para Liquidación (Servicios y Facturas)
const Liquidacion = ({ servicios, searchTerm, handleSearch, escala }) => {
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [listaServicios, setListaServicios] = useState(servicios);

  // Mantener sincronizado si cambian las props
  useEffect(() => {
    setListaServicios(servicios);
  }, [servicios]);

  const handleEstadoChangeServicio = (index, nuevoEstado) => {
    const actualizados = [...listaServicios];
    actualizados[index].estado_servicio = nuevoEstado;
    setListaServicios(actualizados);
  };

  const filteredServicios = listaServicios.filter((servicio) => {
    const matchesEstado = estadoFiltro ? servicio.estado_servicio.toLowerCase() === estadoFiltro.toLowerCase() : true;
    const matchesBusqueda =
      servicio.servicio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (servicio.factura && servicio.factura.toString().includes(searchTerm.toLowerCase()));

    return matchesEstado && matchesBusqueda;
  });

  const handleEstadoChange = (e) => {
    setEstadoFiltro(e.target.value);
  };

  return (
    <div className="view-escala-servicios-facturas">
      <div className='filtros-viewescala'>
        <div className="search-bar">
          <input
            className='input_buscar'
            type="text"
            placeholder="Buscar"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div>
          <select className="estado-filtro-viewescala" onChange={handleEstadoChange} value={estadoFiltro}>
            <option value="">Todos</option>
            <option value="Aprobado">Aprobado</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Requiere NC">Requiere NC</option>
          </select>
        </div>
        <p><strong>Buque:</strong> {escala.buque}</p>
        <p><strong>Linea:</strong> {escala.linea}</p>
        <p><strong>ETA:</strong> {escala.eta}</p>
        <p><strong>Operador:</strong> {escala.operador}</p>
      </div>

      {filteredServicios && filteredServicios.length > 0 ? (
        <div className='contenedor-tabla-app' style={{ maxHeight: "53vh", overflowY: "auto" }}>
          <table className="tabla-app">
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Estado Servicio</th>
                <th>Factura</th>
                <th>NroFactura</th>
                <th>Estado Factura</th>
                <th>PDF</th>
              </tr>
            </thead>
            <tbody>
              {filteredServicios.map((servicio, index) => (
                <tr key={`${servicio.servicio}-${servicio.nro_factura || index}`}>
                  <td>{servicio.servicio}</td>
                  <td>
                    <EstadoServicioCell 
                      servicio={servicio} 
                      index={index} 
                      escalaId={escala.id}
                      onEstadoChange={handleEstadoChangeServicio} 
                    />
                  </td>
                  <td>
                    {servicio.pdf ? (
                      <span style={{ color: 'green' }}>✅</span>
                    ) : (
                      <span style={{ color: 'red' }}>❌</span>
                    )}
                  </td>
                  <td>{servicio.factura}</td>
                  <td>{servicio.estado_factura}</td>
                  <td>{servicio.pdf ? <a href={servicio.pdf} target="_blank" rel="noreferrer">📄</a> : '❌'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No se encontraron servicios asociados a esta escala.</p>
      )}

      <Link to="/previewescalas"><button className="btn-estandar">Volver</button></Link>
    </div>
  );
};

const ViewEscala = () => {
  const { id } = useParams();
  const [escala, setEscala] = useState(null);
  const [facturas, setFacturas] = useState([]);
  const [activeTab, setActiveTab] = useState('Liquidacion');
  const [error, setError] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [adjuntos, setAdjuntos] = useState([]);

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const fetchAdjuntos = async () => {
    try {
      const response = await axios.get(`${environment.API_URL}viewescalaarchivos/${id}`);
      setAdjuntos(response.data);
    } catch (err) {
      console.error('Error al obtener los adjuntos:', err);
      setError('Error al obtener los adjuntos');
    }
  };

  useEffect(() => {
    const fetchEscala = async () => {
      try {
        const response = await axios.get(`${environment.API_URL}viewescala/${id}`);
        setEscala(response.data);
      } catch (err) {
        console.error('Error al obtener la escala:', err);
        setError('Error al obtener los detalles de la escala');
      }
    };

    const fetchFacturas = async () => {
      try {
        const response = await axios.get(`${environment.API_URL}viewescalafacturas/${id}`);
        setFacturas(response.data);
      } catch (err) {
        console.error('Error al obtener las facturas:', err);
        setError('Error al obtener las facturas');
      }
    };

    const fetchServiciosYFacturas = async () => {
      const idStr = String(id);
      try {
        const response = await axios.get(`${environment.API_URL}viewescalaservicios/${idStr}`);
        setServicios(response.data.servicios);
      } catch (err) {
        console.error('Error al obtener los servicios y facturas:', err);
        setError('Error al obtener los servicios y facturas');
      }
    };

    fetchEscala();
    fetchFacturas();
    fetchAdjuntos();
    fetchServiciosYFacturas();
  }, [id]);

  if (!escala) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="view-escala-container">
      <h3 className="titulo-estandar">Detalles de la Escala {escala.buque} {escala.eta}</h3>
      <nav className="view-escala-navbar">
        <ul>
          <li>
            <button
              className={activeTab === 'Liquidacion' ? 'view-escala-nav-button active' : 'view-escala-nav-button'}
              onClick={() => setActiveTab('Liquidacion')}
            >
              Liquidación
            </button>
          </li>
          <li>
            <button
              className={activeTab === 'facturas' ? 'view-escala-nav-button active' : 'view-escala-nav-button'}
              onClick={() => setActiveTab('facturas')}
            >
              Facturas
            </button>
          </li>
          <li>
            <button
              className={activeTab === 'adjuntos' ? 'view-escala-nav-button active' : 'view-escala-nav-button'}
              onClick={() => setActiveTab('adjuntos')}
            >
              Adjuntos
            </button>
          </li>
        </ul>
      </nav>

      <div className="view-escala-tab-content">
        {activeTab === 'facturas' && <Facturas facturas={facturas} searchTerm={searchTerm} handleSearch={handleSearch} />}
        {activeTab === 'Liquidacion' && <Liquidacion servicios={servicios} searchTerm={searchTerm} handleSearch={handleSearch} escala={escala} />}
        {activeTab === 'adjuntos' && <Adjuntos adjuntos={adjuntos} searchTerm={searchTerm} handleSearch={handleSearch} id={id} fetchAdjuntos={fetchAdjuntos} />}
      </div>
    </div>
  );
};

export default ViewEscala;