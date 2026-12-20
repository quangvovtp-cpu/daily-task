import { useWorkspace } from "../store/useWorkspace";

export function useAuth() {
  const ready = useWorkspace(s => s.ready);
  const id = useWorkspace(s => s.id);
  const nickname = useWorkspace(s => s.nickname);
  const key = useWorkspace(s => s.key);
  const kind = useWorkspace(s => s.kind);

  const login = useWorkspace(s => s.login);
  const logout = useWorkspace(s => s.leave);
  const create = useWorkspace(s => s.create);

  const user = ready
    ? { id, nickname, key, role: kind }
    : null;

  return {
    user,
    ready,
    isAuthenticated: ready,
    isLoading: false,
    login,
    logout,
    create,
  };
}

export default useAuth;
