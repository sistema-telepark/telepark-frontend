import React, { useEffect, useState } from 'react';
import { showToast } from '../services/notification.service';
import { TokenService } from '../services/token.service';
import utils from '../utils/utils';
import { enfermedadRepository } from '../services/enfermedad.service';
import { medicamentoRepository } from '../services/medicamento.service';
import { obrasocialRepository } from '../services/obrasocial.service';
import { factorGlobalRepository } from '../services/factor-global.service';
import { CheckIcon, CloseIcon, AddIcon, EditIcon, DeleteIcon } from './icons/icons-nomenclador';
import ErrorFallbackInline from './error-boundary/error-fallback-inline.component';
import LoadingSpinner from './shared/loading-spinner';
import styles from '../styles/nomenclador.module.css';
import actionStyles from '../styles/table-row-actions.module.css';

const Nomenclador = () => {
  const [type, setType] = useState('');
  const [enfermedades, setEnfermedades] = useState([]);
  const [medicamentos, setMedicamentos] = useState([]);
  const [obrasociales, setObrasociales] = useState([]);
  const [factoresGlobales, setFactoresGlobales] = useState([]);
  const [nombreFactorGlobal, setNombreFactorGlobal] = useState('');
  const [idFactorGlobalEditado, setIdFactorGlobalEditado] = useState('');
  const [campo, setCampo] = useState({
    enfermedad: '',
    medicamento: '',
    obrasocial: '',
    isChecked: false,
    idEditado: '',
  });

  const [loadError, setLoadError] = useState(null);
  const [loading, setLoading] = useState(true);
  const isSuperuser = TokenService.getRole() === true;

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    Promise.all([getEnfermedad(), getMedicamento(), getObrasocial(), getFactoresGlobales()])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const recargar = () => {
    setLoadError(null);
    Promise.all([getEnfermedad(), getMedicamento(), getObrasocial(), getFactoresGlobales()]).catch(
      () => {}
    );
  };

  const getEnfermedad = async () => {
    const response = await enfermedadRepository.getAll();
    if (response?.success) {
      setEnfermedades(response?.data ?? []);
      setLoadError(null);
    } else {
      setLoadError(response?.error || 'No se pudieron cargar los datos.');
    }
  };

  const getMedicamento = async () => {
    let response = await medicamentoRepository.getAll();
    if (response?.success) {
      setMedicamentos(response?.data ?? []);
      setLoadError(null);
    } else {
      setLoadError(response?.error || 'No se pudieron cargar los datos.');
    }
  };

  const getObrasocial = async () => {
    let response = await obrasocialRepository.getAll();
    if (response?.success) {
      setObrasociales(response?.data ?? []);
      setLoadError(null);
    } else {
      setLoadError(response?.error || 'No se pudieron cargar los datos.');
    }
  };

  const getFactoresGlobales = async () => {
    const response = await factorGlobalRepository.getAll();
    if (response?.success) {
      const data = response.data?.results ?? response.data ?? [];
      setFactoresGlobales(Array.isArray(data) ? data : []);
      setLoadError(null);
    } else {
      setLoadError(response?.error || 'No se pudieron cargar los datos.');
    }
  };

  const cancelarEdicionFactorGlobal = () => {
    setNombreFactorGlobal('');
    setIdFactorGlobalEditado('');
  };

  const editarFactorGlobal = (factor) => {
    setNombreFactorGlobal(factor.nombre);
    setIdFactorGlobalEditado(factor.id_factor_global);
  };

  const guardarFactorGlobal = async () => {
    const nombre = nombreFactorGlobal.trim();
    if (!nombre) return;

    const response = await factorGlobalRepository.update(idFactorGlobalEditado, { nombre });
    if (response?.success) {
      await getFactoresGlobales();
      utils.notificacionGuardar();
      cancelarEdicionFactorGlobal();
    }
  };

  const cargarNuevoFactorGlobal = async () => {
    const nombre = nombreFactorGlobal.trim();
    if (!nombre) return;

    const response = await factorGlobalRepository.create({ nombre });
    if (response?.success) {
      await getFactoresGlobales();
      utils.notificacionGuardar();
      cancelarEdicionFactorGlobal();
    }
  };

  const eliminarFactorGlobal = async (_tipo, id) => {
    const response = await factorGlobalRepository.delete(id);
    if (response?.success) {
      await getFactoresGlobales();
      showToast('success', 'Eliminado con éxito');
      if (String(idFactorGlobalEditado) === String(id)) {
        cancelarEdicionFactorGlobal();
      }
    }
  };

  const detectarCambio = (e) => {
    const { name, value } = e.target;
    setCampo({ ...campo, [name]: value });
  };

  const detectarCheck = (e) => {
    const { name, checked } = e.target;
    setCampo({ ...campo, [name]: checked });
  };

  const editar = (tipo, info, id) => {
    setType(tipo);
    switch (tipo) {
      case 'enfermedad':
        setCampo({ enfermedad: info.nombre, idEditado: id });
        break;
      case 'medicamento':
        setCampo({ medicamento: info.nombre, idEditado: id });
        break;
      case 'obrasocial':
        setCampo({ obrasocial: info.nombre, isChecked: info.isChecked, idEditado: id });
        break;
      default:
        break;
    }
  };

  const cancelar = () => {
    setType('');
    setCampo({ enfermedad: '', medicamento: '', obrasocial: '', isChecked: false, idEditado: '' });
  };

  const guardar = async (tipo) => {
    let nombre = campo[tipo];
    let es_estatal = tipo === 'obrasocial' ? campo.isChecked : undefined;
    let id = campo.idEditado;
    if (nombre !== '') {
      switch (tipo) {
        case 'enfermedad':
          {
            const response = await enfermedadRepository.update(id, { nombre });
            if (response?.success) {
              getEnfermedad();
              utils.notificacionGuardar();
            }
          }
          break;
        case 'medicamento':
          {
            const response = await medicamentoRepository.update(id, { nombre });
            if (response?.success) {
              getMedicamento();
              utils.notificacionGuardar();
            }
          }
          break;
        case 'obrasocial':
          {
            const response = await obrasocialRepository.update(id, { nombre, es_estatal });
            if (response?.success) {
              getObrasocial();
              utils.notificacionGuardar();
            }
          }
          break;
        default:
          break;
      }
      cancelar();
    }
  };

  const eliminar = async (tipo, id) => {
    switch (tipo) {
      case 'enfermedad':
        {
          const response = await enfermedadRepository.delete(id);
          if (response?.success) {
            getEnfermedad();
            showToast('success', 'Eliminado con éxito');
          }
        }
        break;
      case 'medicamento':
        {
          const response = await medicamentoRepository.delete(id);
          if (response?.success) {
            getMedicamento();
            showToast('success', 'Eliminado con éxito');
          }
        }
        break;
      case 'obrasocial':
        {
          const response = await obrasocialRepository.delete(id);
          if (response?.success) {
            getObrasocial();
            showToast('success', 'Eliminado con éxito');
          }
        }
        break;
      default:
        break;
    }
    cancelar();
  };

  const cargarNuevo = async (tipo) => {
    let nombre = campo[tipo];
    let es_estatal = tipo === 'obrasocial' ? campo.isChecked : false;
    if (nombre !== '') {
      switch (tipo) {
        case 'enfermedad':
          {
            const response = await enfermedadRepository.create({ nombre });
            if (response?.success) {
              getEnfermedad();
              utils.notificacionGuardar();
            }
          }
          break;
        case 'medicamento':
          {
            const response = await medicamentoRepository.create({ nombre });
            if (response?.success) {
              getMedicamento();
              utils.notificacionGuardar();
            }
          }
          break;
        case 'obrasocial':
          {
            const response = await obrasocialRepository.create({ nombre, es_estatal });
            if (response?.success) {
              getObrasocial();
              utils.notificacionGuardar();
            }
          }
          break;
        default:
          break;
      }
      cancelar();
    }
  };

  return (
    <main className="container panel-gris">
      <div className="row">
        <div className="col-12 col-md-12 col-lg-12 col-xl-12">
          <h2 className="mt-4 text-center">Nomencladores</h2>
          <hr />
        </div>
      </div>

      <div className="row">
        <div className="mt-3 mb-4 col-12 col-md-6">
          <div className="row">
            <div className="mb-2 col-12 col-md-12 col-lg-12 col-xl-12 input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Enfermedad..."
                id="enfermedad"
                name="enfermedad"
                onChange={detectarCambio}
                value={!campo.enfermedad ? '' : campo.enfermedad}
                style={{ marginBottom: '0.5rem' }}
              />
              {type === 'enfermedad' ? (
                <span>
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={() => guardar('enfermedad')}
                    aria-label="Guardar enfermedad"
                  >
                    <CheckIcon />
                  </button>
                  <button
                    type="button"
                    className="btn btn-rojo"
                    onClick={() => cancelar()}
                    aria-label="Cancelar"
                  >
                    <CloseIcon />
                  </button>
                </span>
              ) : (
                isSuperuser && (
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={() => cargarNuevo('enfermedad')}
                    aria-label="Agregar enfermedad"
                  >
                    <AddIcon />
                  </button>
                )
              )}
            </div>
          </div>
          <br />
          <div className="row">
            <div className={'col-12 col-md-12 col-lg-12 col-xl-12 ' + styles.scrollableTable}>
              <div className="table-responsive">
                <table
                  className={
                    'table table-bordered table-hover shadow table-striped ' + styles.tableFullWidth
                  }
                >
                  <thead>
                    <tr>
                      <th scope="col">Enfermedad</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tableBodyMiddle}>
                    {enfermedades &&
                      enfermedades.map((enfermedad) => (
                        <tr key={enfermedad.id_enfermedad}>
                          <td data-th="Enfermedad">{enfermedad.nombre}</td>
                          <td data-th="Acción">
                            {isSuperuser && (
                              <div className={actionStyles.rowActions}>
                                <button
                                  type="button"
                                  className="btn btn-verde"
                                  title="Editar"
                                  onClick={() =>
                                    editar(
                                      'enfermedad',
                                      { nombre: enfermedad.nombre },
                                      enfermedad.id_enfermedad
                                    )
                                  }
                                  aria-label={`Editar enfermedad: ${enfermedad.nombre}`}
                                >
                                  <EditIcon />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-rojo"
                                  title="Eliminar"
                                  onClick={() =>
                                    utils.notificacionEliminar(
                                      'enfermedad',
                                      enfermedad.id_enfermedad,
                                      eliminar
                                    )
                                  }
                                  aria-label={`Eliminar enfermedad: ${enfermedad.nombre}`}
                                >
                                  <DeleteIcon />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 mb-4 col-12 col-md-6">
          <div className="row">
            <div className="mb-2 col-12 col-md-12 col-lg-12 col-xl-12 input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Medicamento..."
                id="medicamento"
                name="medicamento"
                onChange={detectarCambio}
                value={!campo.medicamento ? '' : campo.medicamento}
                style={{ marginBottom: '0.5rem' }}
              />
              {type === 'medicamento' ? (
                <span>
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={() => guardar('medicamento')}
                    aria-label="Guardar medicamento"
                  >
                    <CheckIcon />
                  </button>
                  <button
                    type="button"
                    className="btn btn-rojo"
                    onClick={() => cancelar()}
                    aria-label="Cancelar"
                  >
                    <CloseIcon />
                  </button>
                </span>
              ) : (
                isSuperuser && (
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={() => cargarNuevo('medicamento')}
                    aria-label="Agregar medicamento"
                  >
                    <AddIcon />
                  </button>
                )
              )}
            </div>
          </div>
          <br />
          <div className="row">
            <div className={'mb-4 col-12 col-md-12 col-lg-12 col-xl-12 ' + styles.scrollableTable}>
              <div className="table-responsive">
                <table
                  className={
                    'table table-bordered table-hover shadow table-striped ' + styles.tableFullWidth
                  }
                >
                  <thead>
                    <tr>
                      <th scope="col">Medicamento</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tableBodyMiddle}>
                    {medicamentos &&
                      medicamentos.map((medicamento) => (
                        <tr key={medicamento.id_medicamento}>
                          <td data-th="Medicamento">{medicamento.nombre}</td>
                          <td data-th="Acción">
                            {isSuperuser && (
                              <div className={actionStyles.rowActions}>
                                <button
                                  type="button"
                                  className="btn btn-verde"
                                  title="Editar"
                                  onClick={() =>
                                    editar(
                                      'medicamento',
                                      { nombre: medicamento.nombre },
                                      medicamento.id_medicamento
                                    )
                                  }
                                  aria-label={`Editar medicamento: ${medicamento.nombre}`}
                                >
                                  <EditIcon />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-rojo"
                                  title="Eliminar"
                                  onClick={() =>
                                    utils.notificacionEliminar(
                                      'medicamento',
                                      medicamento.id_medicamento,
                                      eliminar
                                    )
                                  }
                                  aria-label={`Eliminar medicamento: ${medicamento.nombre}`}
                                >
                                  <DeleteIcon />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 mb-4 col-12 col-md-6">
          <div className="row">
            <div className="col-12 col-md-12 col-lg-12 col-xl-12 input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Obra Social..."
                id="obrasocial"
                name="obrasocial"
                onChange={detectarCambio}
                value={!campo.obrasocial ? '' : campo.obrasocial}
                style={{ marginBottom: '0.5rem' }}
              />
              {type === 'obrasocial' ? (
                <span>
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={() => guardar('obrasocial')}
                    aria-label="Guardar obra social"
                  >
                    <CheckIcon />
                  </button>
                  <button
                    type="button"
                    className="btn btn-rojo"
                    onClick={() => cancelar()}
                    aria-label="Cancelar"
                  >
                    <CloseIcon />
                  </button>
                </span>
              ) : (
                isSuperuser && (
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={() => cargarNuevo('obrasocial')}
                    aria-label="Agregar obra social"
                  >
                    <AddIcon />
                  </button>
                )
              )}
            </div>
            {isSuperuser && (
              <div className="col-12 col-md-12 col-lg-12 col-xl-12"> 
                <label className="form-label">
                  Es Pública
                  <input
                    type="checkbox"
                    className={'form-check-input ' + styles.checkInline}
                    name="isChecked"
                    onChange={detectarCheck}
                    checked={!campo.isChecked ? false : campo.isChecked}
                  />
                </label>
              </div>
            )}
          </div>
          <div className="row">
            <div className={'mb-2 col-12 col-md-12 col-lg-12 col-xl-12 ' + styles.scrollableTable}>
              <div className="table-responsive">
                <table
                  className={
                    'table table-bordered table-hover shadow table-striped ' + styles.tableFullWidth
                  }
                >
                  <thead>
                    <tr>
                      <th scope="col">Obra Social</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tableBodyMiddle}>
                    {obrasociales &&
                      obrasociales.map((obrasocial) => (
                        <tr key={obrasocial.id_obra_social}>
                          <td data-th="Obra Social">{obrasocial.nombre}</td>
                          <td data-th="Acción">
                            {isSuperuser && (
                              <div className={actionStyles.rowActions}>
                                <button
                                  type="button"
                                  className="btn btn-verde"
                                  title="Editar"
                                  onClick={() =>
                                    editar(
                                      'obrasocial',
                                      {
                                        nombre: obrasocial.nombre,
                                        isChecked: obrasocial.es_estatal,
                                      },
                                      obrasocial.id_obra_social
                                    )
                                  }
                                  aria-label={`Editar obra social: ${obrasocial.nombre}`}
                                >
                                  <EditIcon />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-rojo"
                                  title="Eliminar"
                                  onClick={() =>
                                    utils.notificacionEliminar(
                                      'obrasocial',
                                      obrasocial.id_obra_social,
                                      eliminar
                                    )
                                  }
                                  aria-label={`Eliminar obra social: ${obrasocial.nombre}`}
                                >
                                  <DeleteIcon />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 mb-4 col-12 col-md-6">
          <div className="row">
            <div className="mb-2 col-12 input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Factor global..."
                aria-label="Nombre del factor global de inasistencias"
                value={nombreFactorGlobal}
                onChange={(e) => setNombreFactorGlobal(e.target.value)}
                style={{ marginBottom: '0.5rem' }}
              />
              {idFactorGlobalEditado !== '' ? (
                <span>
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={guardarFactorGlobal}
                    aria-label="Guardar factor global"
                  >
                    <CheckIcon />
                  </button>
                  <button
                    type="button"
                    className="btn btn-rojo"
                    onClick={cancelarEdicionFactorGlobal}
                    aria-label="Cancelar edición del factor global"
                  >
                    <CloseIcon />
                  </button>
                </span>
              ) : (
                isSuperuser && (
                  <button
                    type="button"
                    className="btn btn-azul"
                    onClick={cargarNuevoFactorGlobal}
                    aria-label="Agregar factor global"
                  >
                    <AddIcon />
                  </button>
                )
              )}
            </div>
          </div>
          <br />
          <div className="row">
            <div className={'col-12 ' + styles.scrollableTable}>
              <div className="table-responsive">
                <table
                  className={
                    'table table-bordered table-hover shadow table-striped ' + styles.tableFullWidth
                  }
                >
                  <thead>
                    <tr>
                      <th scope="col">Factor global</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tableBodyMiddle}>
                    {factoresGlobales.map((factor) => (
                      <tr key={factor.id_factor_global}>
                        <td data-th="Factor global">{factor.nombre}</td>
                        <td data-th="Acción">
                          {isSuperuser && (
                            <div className={actionStyles.rowActions}>
                              <button
                                type="button"
                                className="btn btn-verde"
                                title="Editar"
                                onClick={() => editarFactorGlobal(factor)}
                                aria-label={`Editar factor global: ${factor.nombre}`}
                              >
                                <EditIcon />
                              </button>
                              <button
                                type="button"
                                className="btn btn-rojo"
                                title="Eliminar"
                                onClick={() =>
                                  utils.notificacionEliminar(
                                    'factor global',
                                    factor.id_factor_global,
                                    eliminarFactorGlobal
                                  )
                                }
                                aria-label={`Eliminar factor global: ${factor.nombre}`}
                              >
                                <DeleteIcon />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      {loading && <LoadingSpinner />}
      {loadError && (
        <ErrorFallbackInline
          error={{ message: loadError }}
          resetErrorBoundary={recargar}
          message="No se pudieron cargar los datos. Intente nuevamente."
        />
      )}
    </main>
  );
};

export default Nomenclador;
