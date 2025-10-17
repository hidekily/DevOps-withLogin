import "./style/index.css"
import "./style/auth.css"
import "./style/todo.css"

import { lazy, useEffect, useState } from "react";

const Auth = lazy(() => import("./components/auth"))

export function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    document.title = "DevOps - Todo App"
  }, [])

  // Função chamada quando o login é bem-sucedido
  const handleLoginSuccess = (id: string, name: string) => {
    setUserId(id);
    setUserName(name);
    console.log('Usuário logado:', { id, name });
  };

  // Função para fazer logout
  const handleLogout = () => {
    setUserId(null);
    setUserName('');
    console.log('Usuário deslogado');
  };

  return (
    <>
      {/* Se NÃO está logado, mostra o Auth */}
      {!userId && <Auth onLoginSuccess={handleLoginSuccess} />}
    </>
  );
}

export default App;