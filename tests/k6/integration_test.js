import http from 'k6/http';
import { check, group, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export const options = {
  vus: 1,
  iterations: 10,
  thresholds: {
    checks: ['rate==1'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  group('pagina principal', () => {
    const res = http.get(`${BASE_URL}/`);
    check(res, {
      'status é 200': (r) => r.status === 200,
      'contém o título': (r) => !!r.body && r.body.includes('Lista de Tarefas'),
      'referencia o CSS': (r) => !!r.body && r.body.includes('style.css'),
      'referencia o JavaScript': (r) => !!r.body && r.body.includes('script.js'),
    });
  });

  group('arquivos da pagina', () => {
    const respostas = http.batch([
      ['GET', `${BASE_URL}/style.css`],
      ['GET', `${BASE_URL}/script.js`],
    ]);
    check(respostas[0], {
      'CSS carrega com status 200': (r) => r.status === 200,
      'CSS não está vazio': (r) => !!r.body && r.body.length > 0,
    });
    check(respostas[1], {
      'JavaScript carrega com status 200': (r) => r.status === 200,
      'JavaScript não está vazio': (r) => !!r.body && r.body.length > 0,
    });
  });

  group('pagina inexistente', () => {
    const res = http.get(`${BASE_URL}/nao-existe`, {
      responseCallback: http.expectedStatuses(404),
    });
    check(res, {
      'devolve 404': (r) => r.status === 404,
    });
  });

  sleep(1);
}