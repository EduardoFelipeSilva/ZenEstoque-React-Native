// Equivalente ao $_SESSION do PHP (sessao.php / logout.php)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SESSION_KEY } from '../storage/storageKeys';
import UsuarioDao from '../dao/UsuarioDao';

export const SessionManager = {
  iniciar: (idUsuario) => AsyncStorage.setItem(SESSION_KEY, String(idUsuario)),

  getUsuarioId: async () => {
    const id = await AsyncStorage.getItem(SESSION_KEY);
    return id ? Number(id) : null;
  },

  getUsuario: async () => {
    const id = await SessionManager.getUsuarioId();
    return id ? UsuarioDao.selectById(id) : null;
  },

  // logout.php: session_unset(); session_destroy();
  encerrar: () => AsyncStorage.removeItem(SESSION_KEY),
};
