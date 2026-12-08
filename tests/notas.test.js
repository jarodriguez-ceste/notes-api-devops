const { media, aprobado, calificacion } = require('../src/notas');

test('calcula la media de varias notas', () => {
  expect(media([5, 7, 9])).toBe(7);
});

test('un 4,9 no es un aprobado', () => {
  expect(aprobado(4.9)).toBe(false);
});

test('un 7,5 es un notable', () => {
  expect(calificacion(7.5)).toBe('Notable');
});

test('media rechaza una lista vacía', () => {
  expect(() => media([])).toThrow('al menos una nota');
});

test('media rechaza notas fuera de rango', () => {
  expect(() => media([5, 11])).toThrow();
});

test('aprobado: el 5 justo es aprobado', () => {
  expect(aprobado(5)).toBe(true);
});

test.each([
  [0, 'Suspenso'],
  [5, 'Aprobado'],
  [6.99, 'Bien'],
  [8.99, 'Notable'],
  [9, 'Sobresaliente'],
])('calificación de %s es %s', (nota, esperado) => {
  expect(calificacion(nota)).toBe(esperado);
});
