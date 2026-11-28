// Espelho do UsuarioDao.php + validações do controllerUsuario.php
import * as db from '../database/db';
import { apenasDigitos } from '../utils/formatar';
import { STATUS, NIVEL } from '../database/seed';

export { STATUS, NIVEL };
export const ehAdmin = (u) => Number(u?.nivel_acesso) === NIVEL.ADMIN;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizarEmail = (email) => String(email || '').trim().toLowerCase();

const UsuarioDao = {
  selectById: (id) => db.selectById('users', id),

  emailExiste: async (email, ignorarId = null) =>
    (await db.selectAll('users')).some(
      (u) =>
        normalizarEmail(u.email) === normalizarEmail(email) &&
        Number(u.id_user) !== Number(ignorarId)
    ),

  // acao = "Login"
  login: async (email, senha) =>
    (await db.selectAll('users')).find(
      (u) => normalizarEmail(u.email) === normalizarEmail(email) && u.senha === senha
    ) || null,

  // acao = "Salvar" (cadastro da tela de login). Devolve a lista de erros,
  // exatamente como o controller PHP imprime ("Digite um CPF!" etc.).
  validarCadastro: async (dados) => {
    const erros = [];
    const cpf = apenasDigitos(dados.cpf);
    if (!cpf) erros.push('Digite um CPF!');
    else if (cpf.length !== 11) erros.push('O CPF deve conter 11 dígitos!');

    if (!dados.email) erros.push('Digite um email!');
    else if (!EMAIL_REGEX.test(String(dados.email).trim())) erros.push('Digite um email válido!');
    else if (await UsuarioDao.emailExiste(dados.email)) erros.push('Este email já está cadastrado!');

    if (!dados.senha) erros.push('Digite uma senha!');
    else if (String(dados.senha).length < 8) erros.push('A senha deve conter pelo menos 8 caracteres!');

    return erros;
  },

  insert: (dados) =>
    db.insert('users', {
      nome: String(dados.nome || '').trim(),
      cpf: apenasDigitos(dados.cpf),
      email: normalizarEmail(dados.email),
      senha: dados.senha,
      telefone: apenasDigitos(dados.telefone),
      endereco: dados.endereco || '',
      cargo: dados.cargo || null,
      // Cadastro novo espera a liberação do administrador (regra do login.php)
      nivel_acesso: NIVEL.OPERADOR,
      foto: null,
      id_status: STATUS.PENDENTE,
      created_at: new Date().toISOString(),
    }),

  // acao = "UpdatePerfil" (nome, email, telefone, foto)
  updatePerfil: async (id, dados) => {
    const email = normalizarEmail(dados.email);
    if (!String(dados.nome || '').trim()) throw new Error('Digite um nome!');
    if (!EMAIL_REGEX.test(email)) throw new Error('Digite um email válido!');
    if (await UsuarioDao.emailExiste(email, id)) throw new Error('Este email já está cadastrado!');

    return db.update('users', id, {
      nome: String(dados.nome).trim(),
      email,
      telefone: dados.telefone || '',
      foto: dados.foto ?? null,
    });
  },

  delete: (id) => db.remove('users', id),

  // Login com as regras de liberação: devolve o usuário ou lança o motivo
  autenticar: async (email, senha) => {
    const u = await UsuarioDao.login(email, senha);
    if (!u) throw new Error('Email ou senha incorretos!');
    if (Number(u.id_status) === STATUS.PENDENTE) {
      throw new Error('Seu cadastro ainda não foi liberado.\nAguarde Liberação do Administrador.');
    }
    if (Number(u.id_status) === STATUS.BLOQUEADO) {
      throw new Error('Seu acesso está bloqueado. Fale com o administrador.');
    }
    return u;
  },

  listar: async () =>
    [...(await db.selectAll('users'))].sort((a, b) => {
      // Pendentes primeiro, depois por nome
      const pa = Number(a.id_status) === STATUS.PENDENTE ? 0 : 1;
      const pb = Number(b.id_status) === STATUS.PENDENTE ? 0 : 1;
      return pa - pb || String(a.nome).localeCompare(String(b.nome), 'pt-BR');
    }),

  // Só o administrador libera, bloqueia ou muda o nível; ninguém mexe em si
  // mesmo e o sistema nunca fica sem administrador ativo.
  alterarAcesso: async (admin, idAlvo, { id_status, nivel_acesso }) => {
    if (!ehAdmin(admin)) throw new Error('Apenas o administrador pode alterar acessos.');
    if (Number(admin.id_user) === Number(idAlvo)) throw new Error('Você não pode alterar o seu próprio acesso.');
    const usuarios = await db.selectAll('users');
    const alvo = usuarios.find((u) => Number(u.id_user) === Number(idAlvo));
    if (!alvo) throw new Error('Usuário não encontrado.');
    const novo = {
      id_status: id_status ?? alvo.id_status,
      nivel_acesso: nivel_acesso ?? alvo.nivel_acesso,
    };
    const adminsAtivos = usuarios.filter((u) =>
      Number(u.id_user) === Number(idAlvo)
        ? Number(novo.nivel_acesso) === NIVEL.ADMIN && Number(novo.id_status) === STATUS.ATIVO
        : ehAdmin(u) && Number(u.id_status) === STATUS.ATIVO
    );
    if (!adminsAtivos.length) throw new Error('O sistema precisa de pelo menos um administrador ativo.');
    return db.update('users', idAlvo, novo);
  },
};

export default UsuarioDao;
