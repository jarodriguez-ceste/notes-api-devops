const request = require('supertest');
const server = require('../src/server');

describe('API de notas', () => {
  test('GET / devuelve el mensaje de bienvenida', async () => {
    const res = await request(server).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ mensaje: 'API de notas CESA7000' });
  });

  describe('/media', () => {
    test('calcula la media y si está aprobado', async () => {
      const res = await request(server).get('/media?notas=5,7,9');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ media: 7, aprobado: true });
    });

    test('acepta decimales con punto', async () => {
      const res = await request(server).get('/media?notas=4.5,5');
      expect(res.body).toEqual({ media: 4.75, aprobado: false });
    });

    test.each([
      ['sin parámetro', '/media'],
      ['lista vacía', '/media?notas='],
      ['texto en vez de números', '/media?notas=a,b'],
      ['elemento vacío', '/media?notas=5,,7'],
      ['nota fuera de rango', '/media?notas=5,11'],
      ['nota negativa', '/media?notas=-1,5'],
    ])('devuelve 400: %s', async (_caso, ruta) => {
      const res = await request(server).get(ruta);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('/calificacion', () => {
    test.each([
      [4.9, 'Suspenso'],
      [5, 'Aprobado'],
      [6, 'Bien'],
      [7.5, 'Notable'],
      [9, 'Sobresaliente'],
      [10, 'Sobresaliente'],
    ])('la nota %s es %s', async (nota, esperado) => {
      const res = await request(server).get(`/calificacion?nota=${nota}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ nota, calificacion: esperado });
    });

    test.each([
      ['sin nota', '/calificacion'],
      ['texto', '/calificacion?nota=abc'],
      ['fuera de rango', '/calificacion?nota=10.5'],
    ])('devuelve 400: %s', async (_caso, ruta) => {
      const res = await request(server).get(ruta);
      expect(res.status).toBe(400);
    });
  });

  test('una ruta inexistente devuelve 404', async () => {
    const res = await request(server).get('/no-existe');
    expect(res.status).toBe(404);
  });

  test('un método distinto de GET devuelve 405', async () => {
    const res = await request(server).post('/media?notas=5');
    expect(res.status).toBe(405);
  });
});
