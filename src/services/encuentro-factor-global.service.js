import http from '../http-common';
import { withServiceHandler } from './error-handler';

const encuentrosFactoresGlobales = {
  async getByEncuentro(idEncuentro) {
    const response = await http.get('/encuentros-factores-globales', {
      params: { encuentro: idEncuentro },
    });
    return response.data.results ?? response.data;
  },
  async create(data) {
    const response = await http.post('/encuentros-factores-globales', data);
    return response.data;
  },
  async update(id, data) {
    const response = await http.put(`/encuentros-factores-globales/${id}`, data);
    return response.data;
  },
  async delete(id) {
    const response = await http.delete(`/encuentros-factores-globales/${id}`);
    return response.data;
  },
};

export const encuentroFactorGlobalRepository = {
  getByEncuentro: withServiceHandler(encuentrosFactoresGlobales.getByEncuentro, {
    context: 'obtener factor global del encuentro',
  }),
  create: withServiceHandler(encuentrosFactoresGlobales.create, {
    context: 'asociar factor global al encuentro',
  }),
  update: withServiceHandler(encuentrosFactoresGlobales.update, {
    context: 'actualizar factor global del encuentro',
  }),
  delete: withServiceHandler(encuentrosFactoresGlobales.delete, {
    context: 'desasociar factor global del encuentro',
  }),
};
