// "Conexao.php" do app: um banco local em AsyncStorage com as mesmas
// tabelas e colunas do MySQL do sistema PHP. Cada tabela é um array de
// linhas salvo em JSON; o AUTO_INCREMENT de cada tabela também é guardado.
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  TABELAS,
  tabelaKey,
  autoIncrementKey,
  DB_VERSION_KEY,
} from '../storage/storageKeys';
import { aplicarCatalogo, TABELAS_CATALOGO } from './catalogo';
import { SEED, AUTO_INCREMENT, PRIMARY_KEY, PADRAO_PRODUTO, PADRAO_ESTOQUE, PADRAO_VENDA, STATUS, NIVEL } from './seed';

// Versão atual do banco. Ao abrir um banco antigo, as migrações abaixo
// atualizam a estrutura sem perder os dados que o usuário já cadastrou.
const DB_VERSION = '4';

const lerTabela = async (tabela) => JSON.parse((await AsyncStorage.getItem(tabelaKey(tabela))) || '[]');
const gravarTabela = (tabela, linhas) => AsyncStorage.setItem(tabelaKey(tabela), JSON.stringify(linhas));

// Cria uma tabela nova com os dados iniciais, se ela ainda não existir.
const criarTabela = async (tabela) => {
  if ((await AsyncStorage.getItem(tabelaKey(tabela))) !== null) return;
  await AsyncStorage.multiSet([
    [tabelaKey(tabela), JSON.stringify(SEED[tabela] || [])],
    [autoIncrementKey(tabela), String(AUTO_INCREMENT[tabela] || 1)],
  ]);
};

// Equivalente aos "ALTER TABLE" de cada versão.
const MIGRACOES = {
  // v1 -> v2: fornecedores, formas de pagamento, histórico de movimentações,
  // estoque mínimo por produto, lote/validade no estoque e valores na venda.
  2: async () => {
    await Promise.all(['fornecedor', 'forma_pagamento', 'movimentacao'].map(criarTabela));

    const produtos = (await lerTabela('produto')).map((p) => ({ ...PADRAO_PRODUTO, ...p }));
    await gravarTabela('produto', produtos);

    await gravarTabela('estoque', (await lerTabela('estoque')).map((e) => ({ ...PADRAO_ESTOQUE, ...e })));

    // Vendas antigas não guardavam o preço: usa o preço atual do produto
    const porId = Object.fromEntries(produtos.map((p) => [p.id_produto, p]));
    const vendas = (await lerTabela('venda')).map((v) => {
      const p = porId[v.id_produto] || {};
      const unit = Number(p.preco) || 0;
      return {
        valor_unitario: unit,
        custo_unitario: Number(p.custo) || 0,
        valor_total: Math.round(unit * (Number(v.quantidade) || 0) * 100) / 100,
        id_forma_pagamento: null,
        id_user: null,
        observacao: '',
        ...v,
      };
    });
    await gravarTabela('venda', vendas);

    await gravarTabela('users', (await lerTabela('users')).map((u) => ({ created_at: null, ...u })));
  },

  // v2 -> v3: pedidos do caixa (PDV), cancelamento de venda e liberação
  // de usuários pelo administrador.
  3: async () => {
    await criarTabela('pedido');

    // Cada venda antiga vira um pedido de um item, para o histórico ficar igual
    const pedidos = await lerTabela('pedido');
    let proximo = Math.max(Number(await AsyncStorage.getItem(autoIncrementKey('pedido'))) || 1, ...pedidos.map((p) => p.id_pedido + 1));
    const vendas = (await lerTabela('venda')).map((v) => {
      const venda = { ...PADRAO_VENDA, ...v };
      if (venda.id_pedido) return venda;
      const total = Number(venda.valor_total) || 0;
      pedidos.push({
        id_pedido: proximo,
        data_pedido: venda.data_venda,
        created_at: venda.created_at || null,
        id_user: venda.id_user ?? null,
        id_forma_pagamento: venda.id_forma_pagamento ?? null,
        id_periodo: venda.id_periodo ?? null,
        subtotal: total,
        desconto: 0,
        total,
        valor_recebido: null,
        troco: 0,
        quantidade_itens: Number(venda.quantidade) || 0,
        status: 'concluido',
        observacao: venda.observacao || '',
      });
      venda.id_pedido = proximo;
      proximo += 1;
      return venda;
    });
    await gravarTabela('pedido', pedidos);
    await AsyncStorage.setItem(autoIncrementKey('pedido'), String(proximo));
    await gravarTabela('venda', vendas);

    const status = await lerTabela('status');
    if (!status.some((s) => Number(s.id_status) === STATUS.BLOQUEADO)) {
      status.push({ id_status: STATUS.BLOQUEADO, nome: 'Bloqueado' });
      await gravarTabela('status', status);
      const ai = Number(await AsyncStorage.getItem(autoIncrementKey('status'))) || 1;
      await AsyncStorage.setItem(autoIncrementKey('status'), String(Math.max(ai, STATUS.BLOQUEADO + 1)));
    }

    // Quem já usava o app continua entrando (sem status vira "ativo"), e
    // sempre existe pelo menos um administrador.
    const usuarios = (await lerTabela('users')).map((u) => ({
      ...u,
      id_status: u.id_status == null ? STATUS.ATIVO : u.id_status,
      nivel_acesso: u.nivel_acesso == null ? NIVEL.OPERADOR : u.nivel_acesso,
    }));
    if (!usuarios.some((u) => Number(u.nivel_acesso) === NIVEL.ADMIN) && usuarios.length) {
      const primeiro = usuarios.find((u) => Number(u.id_status) === STATUS.ATIVO) || usuarios[0];
      primeiro.nivel_acesso = NIVEL.ADMIN;
    }
    await gravarTabela('users', usuarios);
  },

  // v3 -> v4: prazo de validade padrão por produto (validade_dias) e
  // catálogo de perecíveis de mercado e feira. Não cria estoque: só os
  // produtos, categorias, fornecedores e locais que ainda não existirem.
  4: async () => {
    await criarTabela('configuracao');
    await gravarTabela('venda', (await lerTabela('venda')).map((v) => ({ promocao_pct: 0, ...v })));
    const atuais = {};
    for (const k of TABELAS_CATALOGO) atuais[k] = await lerTabela(k);
    const novas = aplicarCatalogo(atuais);
    for (const k of TABELAS_CATALOGO) {
      await gravarTabela(k, novas[k]);
      const pk = PRIMARY_KEY[k];
      const maior = novas[k].reduce((m, l) => Math.max(m, Number(l[pk]) || 0), 0);
      const ai = Number(await AsyncStorage.getItem(autoIncrementKey(k))) || 1;
      await AsyncStorage.setItem(autoIncrementKey(k), String(Math.max(ai, maior + 1)));
    }
  },
};

let inicializacao = null;

// Cria as tabelas com os dados do dump na primeira execução.
export const inicializarBanco = () => {
  if (!inicializacao) {
    inicializacao = (async () => {
      const versao = await AsyncStorage.getItem(DB_VERSION_KEY);
      if (versao === DB_VERSION) return;

      // Banco já existe numa versão antiga: aplica as migrações em ordem
      if (versao) {
        for (let v = Number(versao) + 1; v <= Number(DB_VERSION); v += 1) {
          if (MIGRACOES[v]) await MIGRACOES[v]();
        }
        await AsyncStorage.setItem(DB_VERSION_KEY, DB_VERSION);
        return;
      }

      // Primeira execução: cria tudo com os dados iniciais
      const pares = [];
      TABELAS.forEach((tabela) => {
        pares.push([tabelaKey(tabela), JSON.stringify(SEED[tabela] || [])]);
        pares.push([autoIncrementKey(tabela), String(AUTO_INCREMENT[tabela] || 1)]);
      });
      pares.push([DB_VERSION_KEY, DB_VERSION]);
      await AsyncStorage.multiSet(pares);
    })().catch((erro) => {
      inicializacao = null;
      throw erro;
    });
  }
  return inicializacao;
};

// Apaga tudo e recria o banco com os dados do dump.
export const resetarBanco = async () => {
  await AsyncStorage.removeItem(DB_VERSION_KEY);
  inicializacao = null;
  await inicializarBanco();
};

export const selectAll = async (tabela) => {
  await inicializarBanco();
  const json = await AsyncStorage.getItem(tabelaKey(tabela));
  return json ? JSON.parse(json) : [];
};

const salvarTabela = (tabela, linhas) =>
  AsyncStorage.setItem(tabelaKey(tabela), JSON.stringify(linhas));

export const selectById = async (tabela, id) => {
  const pk = PRIMARY_KEY[tabela];
  const linhas = await selectAll(tabela);
  return linhas.find((linha) => Number(linha[pk]) === Number(id)) || null;
};

// INSERT: gera o id pelo AUTO_INCREMENT e devolve a linha gravada.
export const insert = async (tabela, dados) => {
  const pk = PRIMARY_KEY[tabela];
  const linhas = await selectAll(tabela);
  const aiAtual = Number(await AsyncStorage.getItem(autoIncrementKey(tabela))) || 1;
  const maiorId = linhas.reduce((max, l) => Math.max(max, Number(l[pk]) || 0), 0);
  const novoId = Math.max(aiAtual, maiorId + 1);

  const linha = { ...dados, [pk]: novoId };
  linhas.push(linha);

  await salvarTabela(tabela, linhas);
  await AsyncStorage.setItem(autoIncrementKey(tabela), String(novoId + 1));
  return linha;
};

// UPDATE ... WHERE pk = id (só altera as colunas enviadas)
export const update = async (tabela, id, dados) => {
  const pk = PRIMARY_KEY[tabela];
  const linhas = await selectAll(tabela);
  const indice = linhas.findIndex((l) => Number(l[pk]) === Number(id));
  if (indice < 0) throw new Error('Registro não encontrado.');

  linhas[indice] = { ...linhas[indice], ...dados, [pk]: linhas[indice][pk] };
  await salvarTabela(tabela, linhas);
  return linhas[indice];
};

// DELETE ... WHERE pk = id
export const remove = async (tabela, id) => {
  const pk = PRIMARY_KEY[tabela];
  const linhas = await selectAll(tabela);
  await salvarTabela(
    tabela,
    linhas.filter((l) => Number(l[pk]) !== Number(id))
  );
};

// Erro lançado quando uma exclusão quebraria uma chave estrangeira
// (no MySQL o DELETE falharia pela FOREIGN KEY).
export class ErroChaveEstrangeira extends Error {}

export const garantirSemReferencias = async (referencias, id, mensagem) => {
  for (const { tabela, coluna } of referencias) {
    const linhas = await selectAll(tabela);
    if (linhas.some((l) => Number(l[coluna]) === Number(id))) {
      throw new ErroChaveEstrangeira(mensagem);
    }
  }
};

export { PRIMARY_KEY };
