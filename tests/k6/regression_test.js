import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export const options = {
  stages: [
    { duration: '10s', target: 50 },
    { duration: '30s', target: 50 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    checks: ['rate>0.99'],
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const pagina = http.get(`${BASE_URL}/`);
  check(pagina, {
    'página responde 200': (r) => r.status === 200,
    'título continua presente': (r) => !!r.body && r.body.includes('Lista de Tarefas'),
    'formulário de tarefas continua presente': (r) => !!r.body && r.body.includes('form-tarefa'),
    'filtros continuam presentes': (r) => !!r.body && r.body.includes('data-filtro'),
    'botão novo Limpar concluídas presente': (r) => !!r.body && r.body.includes('limpar-concluidas'),
  });

  const script = http.get(`${BASE_URL}/script.js`);
  check(script, {
    'script.js responde 200': (r) => r.status === 200,
    'função de adicionar continua no script': (r) => !!r.body && r.body.includes('tarefas.push'),
    'função de filtrar continua no script': (r) => !!r.body && r.body.includes('tarefasFiltradas'),
    'função nova de limpar presente no script': (r) => !!r.body && r.body.includes('limpar-concluidas'),
  });

    sleep(2);
}