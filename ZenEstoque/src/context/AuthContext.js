// Usuário logado disponível para todas as telas
// ($_SESSION['usuario_id'], $_SESSION['usuario_nome'] no PHP).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SessionManager } from '../services/session';
import { inicializarBanco } from '../database/db';
import UsuarioDao, { STATUS } from '../dao/UsuarioDao';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        await inicializarBanco();
        const salvo = await SessionManager.getUsuario();
        // Se o administrador bloqueou o acesso, a sessão salva é encerrada
        if (salvo && Number(salvo.id_status ?? STATUS.ATIVO) !== STATUS.ATIVO) {
          await SessionManager.encerrar();
          setUsuario(null);
        } else {
          setUsuario(salvo);
        }
      } catch (erro) {
        console.log('Erro ao restaurar sessão:', erro);
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  const entrar = useCallback(async (u) => {
    await SessionManager.iniciar(u.id_user);
    setUsuario(u);
  }, []);

  const sair = useCallback(async () => {
    await SessionManager.encerrar();
    setUsuario(null);
  }, []);

  const recarregar = useCallback(async () => {
    if (!usuario) return;
    setUsuario(await UsuarioDao.selectById(usuario.id_user));
  }, [usuario]);

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, sair, recarregar }),
    [usuario, carregando, entrar, sair, recarregar]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
