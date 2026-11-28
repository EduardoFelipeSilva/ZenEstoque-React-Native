// Exportação de relatórios (versão 4), sem bibliotecas extras.
// - Excel: arquivo .csv separado por ";" com acentos (o Excel abre direto).
// - PDF: página formatada que abre a janela de impressão ("Salvar como PDF").
// No navegador (web) os arquivos são baixados/impressos; no celular o
// conteúdo vai pelo menu de compartilhar (WhatsApp, e-mail, Drive...).
import { Platform, Share } from 'react-native';

const celula = (v) => {
  if (v === null || v === undefined) return '';
  const texto = typeof v === 'number' ? String(v).replace('.', ',') : String(v);
  return /[";\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
};

// secoes: [{ titulo, colunas: [...], linhas: [[...]] }]
export const montarCSV = (titulo, secoes) => {
  const partes = [celula(titulo), ''];
  secoes.forEach((s) => {
    partes.push(celula(s.titulo));
    partes.push(s.colunas.map(celula).join(';'));
    s.linhas.forEach((l) => partes.push(l.map(celula).join(';')));
    partes.push('');
  });
  return partes.join('\r\n');
};

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (v) => (typeof v === 'number' ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v);

export const montarHTML = (titulo, subtitulo, secoes) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>${esc(titulo)}</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;color:#1f1640;margin:28px;font-size:12px}
  h1{color:#5a2fb0;margin:0 0 4px;font-size:22px} .sub{color:#6b6480;margin-bottom:18px}
  h2{font-size:15px;margin:22px 0 8px;color:#3b2a6b;border-bottom:2px solid #e6e1f0;padding-bottom:4px}
  table{width:100%;border-collapse:collapse} th{background:#f1ecfb;text-align:left;padding:6px;font-size:11px}
  td{padding:6px;border-bottom:1px solid #eee} td.n{text-align:right;white-space:nowrap}
  .rodape{margin-top:24px;color:#999;font-size:10px}
  @media print{body{margin:12mm}}
</style></head><body>
<h1>${esc(titulo)}</h1><div class="sub">${esc(subtitulo)}</div>
${secoes
  .map(
    (s) => `<h2>${esc(s.titulo)}</h2><table><thead><tr>${s.colunas.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
      s.linhas.length
        ? s.linhas.map((l) => `<tr>${l.map((v) => `<td class="${typeof v === 'number' ? 'n' : ''}">${esc(fmt(v))}</td>`).join('')}</tr>`).join('')
        : `<tr><td colspan="${s.colunas.length}">Sem registros</td></tr>`
    }</tbody></table>`
  )
  .join('')}
<div class="rodape">Gerado pelo ZenEstoque em ${new Date().toLocaleString('pt-BR')}</div>
</body></html>`;

export const exportarExcel = async (nomeArquivo, titulo, secoes) => {
  const csv = montarCSV(titulo, secoes);
  if (Platform.OS === 'web') {
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nomeArquivo}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return 'baixado';
  }
  await Share.share({ title: `${nomeArquivo}.csv`, message: csv });
  return 'compartilhado';
};

export const exportarPDF = async (nomeArquivo, titulo, subtitulo, secoes) => {
  if (Platform.OS === 'web') {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(montarHTML(titulo, subtitulo, secoes));
    doc.close();
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 60000);
    }, 300);
    return 'impressao';
  }
  // Celular: compartilha o relatório em texto
  const texto = [titulo, subtitulo, '']
    .concat(secoes.flatMap((s) => [`== ${s.titulo} ==`, ...s.linhas.map((l) => l.map(fmt).join(' | ')), '']))
    .join('\n');
  await Share.share({ title: nomeArquivo, message: texto });
  return 'compartilhado';
};
