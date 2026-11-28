// Configurações da loja (tabela configuracao, uma linha só).
// Versão 4: promoção automática dos lotes perto de vencer.
import * as db from '../database/db';
import { PROMO_PADRAO } from '../utils/validade';
import { ehAdmin } from './UsuarioDao';

const ConfiguracaoDao = {
  get: async () => {
    const linha = (await db.selectAll('configuracao'))[0];
    return { ...PROMO_PADRAO, ...(linha || {}) };
  },

  salvarPromocao: async (usuario, { promo_ativa, promo_amarelo, promo_vermelho }) => {
    if (!ehAdmin(usuario)) throw new Error('Só o administrador muda a promoção automática.');
    const am = parseInt(promo_amarelo, 10);
    const vm = parseInt(promo_vermelho, 10);
    if (!(am >= 0 && am <= 80) || !(vm >= 0 && vm <= 80)) throw new Error('Use descontos entre 0% e 80%.');
    if (vm < am) throw new Error('O desconto de até 2 dias deve ser maior ou igual ao de 3 a 7 dias.');
    const dados = { promo_ativa: !!promo_ativa, promo_amarelo: am, promo_vermelho: vm };
    const linha = (await db.selectAll('configuracao'))[0];
    if (linha) return db.update('configuracao', linha.id_configuracao, dados);
    return db.insert('configuracao', dados);
  },
};

export default ConfiguracaoDao;
