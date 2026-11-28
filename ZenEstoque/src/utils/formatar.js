// number_format($valor, 2, ',', '.') do PHP
export const formatarMoeda = (valor) => {
  const numero = Number(valor) || 0;
  const [inteiro, decimal] = Math.abs(numero).toFixed(2).split('.');
  const comPontos = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${numero < 0 ? '-' : ''}R$ ${comPontos},${decimal}`;
};

// date('Y-m-d') do PHP, no fuso do aparelho
export const hojeISO = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

// date('d/m/Y', strtotime($data)) do PHP
export const formatarData = (iso) => {
  if (!iso) return '';
  const [ano, mes, dia] = String(iso).slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
};

// Aceita "12,50" ou "12.50" vindo do teclado
export const paraNumero = (texto) => {
  if (texto === null || texto === undefined || texto === '') return null;
  const numero = Number(String(texto).replace(',', '.'));
  return Number.isFinite(numero) ? numero : null;
};

export const apenasDigitos = (texto) => String(texto || '').replace(/[^0-9]/g, '');

// Dias de hoje até a data ISO (negativo = já passou). null se não houver data.
export const diasAte = (iso) => {
  if (!iso) return null;
  const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!a || !m || !d) return null;
  const hoje = new Date();
  const inicio = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((Date.UTC(a, m - 1, d) - inicio) / 86400000);
};

// "dd/mm/aaaa" -> "aaaa-mm-dd" (null se vazio; lança erro se inválida)
export const dataBRparaISO = (texto) => {
  const t = String(texto || '').trim();
  if (!t) return null;
  const m = t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const d = m && new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  if (!m || d.getDate() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1) {
    throw new Error('Data de validade inválida. Use o formato dd/mm/aaaa.');
  }
  return `${m[3]}-${m[2]}-${m[1]}`;
};

// Máscara de digitação dd/mm/aaaa
export const mascaraData = (texto) => {
  const d = apenasDigitos(texto).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

// Data e hora de um ISO completo: "28/11/2026 14:05"
export const formatarDataHora = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

// Período da venda pelo horário atual, usando os nomes da tabela periodo
// ("08h às 10h"...). Se nenhum faixa servir, usa Manhã/Tarde/Noite/Madrugada.
export const periodoDoHorario = (periodos, data = new Date()) => {
  const h = data.getHours();
  const faixa = periodos.find((p) => {
    const m = String(p.nome).match(/(\d{1,2})h às (\d{1,2})h/);
    if (!m) return false;
    const ini = Number(m[1]);
    const fim = Number(m[2]) === 0 ? 24 : Number(m[2]);
    return h >= ini && h < fim;
  });
  if (faixa) return faixa;
  const nome = h < 6 ? 'Madrugada' : h < 12 ? 'Manhã' : h < 18 ? 'Tarde' : 'Noite';
  return periodos.find((p) => p.nome === nome) || null;
};
