import http from '../http-common';
import { withServiceHandler } from './error-handler';

const factoresGlobales = {
  async getAll() {
    const response = await http.get('/factores-globales');
    return response.data;
  },
  async create(data) {
    const response = await http.post('/factores-globales', data);
    return response.data;
  },
  async update(id, data) {
    const response = await http.put(`/factores-globales/${id}`, data);
    return response.data;
  },
  async delete(id) {
    const response = await http.delete(`/factores-globales/${id}`);
    return response.data;
  },
};

export const factorGlobalRepository = {
  getAll: withServiceHandler(factoresGlobales.getAll, {
    context: 'obtener factores globales de inasistencias',
  }),
  create: withServiceHandler(factoresGlobales.create, {
    context: 'crear factor global de inasistencias',
  }),
  update: withServiceHandler(factoresGlobales.update, {
    context: 'actualizar factor global de inasistencias',
  }),
  delete: withServiceHandler(factoresGlobales.delete, {
    context: 'eliminar factor global de inasistencias',
  }),
};
