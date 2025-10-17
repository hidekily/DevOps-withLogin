// src/components/auth.tsx - V2 DEBUGADA
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useState, useEffect } from 'react';
import { supabase } from '../libs/supabase';

// Interface para informações do usuário do Google
interface UserInfo {
  sub: string;
  name: string;
  email: string;
  picture: string;
}

// Interface para tarefas (CORRIGIDO: create_at ao invés de created_at)
interface Tarefa {
  id: number;
  user_id: string;
  texto: string;
  create_at: string;
}

const Auth = () => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [novoTexto, setNovoTexto] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string>('');

  // Decodificar o JWT do Google
  const decodeJWT = (token: string): UserInfo | null => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('❌ Erro ao decodificar token:', error);
      setErro('Erro ao processar informações de login');
      return null;
    }
  };

  // Carregar tarefas do Supabase
  const carregarTarefas = async (userId: string) => {
    try {
      console.log('📥 Carregando tarefas para usuário:', userId);
      setLoading(true);
      setErro('');

      const { data, error } = await supabase
        .from('tarefas')
        .select('*')
        .eq('user_id', userId)
        .order('create_at', { ascending: false });

      if (error) {
        console.error('❌ Erro do Supabase:', error);
        throw error;
      }

      console.log('✅ Tarefas carregadas:', data?.length || 0);
      setTarefas(data || []);
    } catch (error: any) {
      console.error('❌ Erro ao carregar tarefas:', error);
      setErro(`Erro ao carregar tarefas: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Adicionar nova tarefa
  const adicionarTarefa = async () => {
    if (!novoTexto.trim() || !user) {
      console.warn('⚠️ Texto vazio ou usuário não autenticado');
      return;
    }

    try {
      console.log('📤 Adicionando tarefa:', novoTexto);
      setLoading(true);
      setErro('');

      const novaTarefa = {
        user_id: user.sub,
        texto: novoTexto.trim()
      };

      console.log('📦 Dados a serem enviados:', novaTarefa);

      const { data, error } = await supabase
        .from('tarefas')
        .insert([novaTarefa])
        .select();

      if (error) {
        console.error('❌ Erro do Supabase ao inserir:', error);
        throw error;
      }

      console.log('✅ Tarefa adicionada com sucesso:', data);

      if (data && data.length > 0) {
        setTarefas([data[0], ...tarefas]);
        setNovoTexto('');
      }
    } catch (error: any) {
      console.error('❌ Erro ao adicionar tarefa:', error);
      setErro(`Erro ao adicionar tarefa: ${error.message || 'Erro desconhecido'}`);
      alert(`Erro ao adicionar tarefa!\n\nDetalhes: ${error.message}\n\nVerifique:\n1. Se a tabela 'tarefas' existe no Supabase\n2. Se o RLS está configurado corretamente\n3. Se as variáveis de ambiente estão corretas\n4. O console do navegador para mais detalhes`);
    } finally {
      setLoading(false);
    }
  };

  // Deletar tarefa
  const deletarTarefa = async (id: number) => {
    try {
      console.log('🗑️ Deletando tarefa:', id);
      setLoading(true);
      setErro('');

      const { error } = await supabase
        .from('tarefas')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('❌ Erro ao deletar:', error);
        throw error;
      }

      console.log('✅ Tarefa deletada com sucesso');
      setTarefas(tarefas.filter(t => t.id !== id));
    } catch (error: any) {
      console.error('❌ Erro ao deletar tarefa:', error);
      setErro(`Erro ao deletar: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Lidar com sucesso do login
  const handleLoginSuccess = (credentialResponse: CredentialResponse) => {
    console.log('🔐 Login bem-sucedido!');
    console.log('📋 Credential Response:', credentialResponse);

    if (credentialResponse.credential) {
      const userInfo = decodeJWT(credentialResponse.credential);
      console.log('👤 Informações do usuário decodificadas:', userInfo);

      if (userInfo) {
        setUser(userInfo);
        // Salvar no localStorage para persistência
        localStorage.setItem('user', JSON.stringify(userInfo));
        console.log('💾 Usuário salvo no localStorage');
        // Carregar tarefas do usuário
        carregarTarefas(userInfo.sub);
      }
    } else {
      console.error('❌ Nenhuma credencial recebida');
      setErro('Erro ao processar login');
    }
  };

  // Lidar com erro no login
  const handleLoginError = () => {
    console.error('❌ Falha no login do Google');
    setErro('Falha ao fazer login com Google');
  };

  // Logout
  const handleLogout = () => {
    console.log('👋 Fazendo logout...');
    setUser(null);
    setTarefas([]);
    setErro('');
    localStorage.removeItem('user');
    console.log('✅ Logout concluído');
  };

  // Testar conexão com Supabase
  const testarConexao = async () => {
    try {
      console.log('🔍 Testando conexão com Supabase...');
      const { data, error } = await supabase
        .from('tarefas')
        .select('count')
        .limit(1);

      if (error) throw error;
      console.log('✅ Conexão com Supabase OK!');
      alert('✅ Conexão com Supabase está funcionando!');
    } catch (error: any) {
      console.error('❌ Erro ao testar conexão:', error);
      alert(`❌ Erro na conexão:\n${error.message}\n\nVerifique as variáveis de ambiente!`);
    }
  };

  // Carregar usuário do localStorage ao iniciar
  useEffect(() => {
    console.log('🚀 Componente Auth montado');
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const userInfo = JSON.parse(savedUser);
        console.log('👤 Usuário recuperado do localStorage:', userInfo);
        setUser(userInfo);
        carregarTarefas(userInfo.sub);
      } catch (error) {
        console.error('❌ Erro ao recuperar usuário do localStorage:', error);
        localStorage.removeItem('user');
      }
    } else {
      console.log('ℹ️ Nenhum usuário salvo no localStorage');
    }
  }, []);

  // Se não estiver logado, mostrar tela de login
  if (!user) {
    return (
      <div className="auth">
        <h1 style={{ marginBottom: '20px', fontSize: '24px', color: '#262626' }}>
          DevOps Tasks
        </h1>
        
        {erro && (
          <div style={{ 
            color: 'red', 
            marginBottom: '15px', 
            padding: '10px', 
            backgroundColor: '#ffebee',
            borderRadius: '5px',
            fontSize: '14px'
          }}>
            {erro}
          </div>
        )}

        <GoogleLogin
          onSuccess={handleLoginSuccess}
          onError={handleLoginError}
        />

        <button 
          onClick={testarConexao}
          style={{
            marginTop: '20px',
            padding: '8px 16px',
            fontSize: '12px',
            background: '#666',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          🔍 Testar Conexão Supabase
        </button>
      </div>
    );
  }

  // Se estiver logado, mostrar dashboard
  return (
    <div className="dashboard">
      <div className="user-info">
        <img src={user.picture} alt={user.name} className="user-avatar" />
        <div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <small style={{ color: '#999', fontSize: '11px' }}>ID: {user.sub}</small>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Sair
        </button>
      </div>

      {erro && (
        <div style={{ 
          color: 'red', 
          marginBottom: '15px', 
          padding: '10px', 
          backgroundColor: '#ffebee',
          borderRadius: '5px',
          fontSize: '14px'
        }}>
          ❌ {erro}
        </div>
      )}

      <div className="tarefas-container">
        <h3>Minhas Tarefas ({tarefas.length})</h3>

        <div className="adicionar-tarefa">
          <input
            type="text"
            value={novoTexto}
            onChange={(e) => setNovoTexto(e.target.value)}
            placeholder="Digite uma nova tarefa..."
            onKeyPress={(e) => e.key === 'Enter' && !loading && adicionarTarefa()}
            disabled={loading}
            maxLength={500}
          />
          <button 
            onClick={adicionarTarefa} 
            disabled={loading || !novoTexto.trim()}
          >
            {loading ? '⏳ Salvando...' : '➕ Adicionar'}
          </button>
        </div>

        <div className="lista-tarefas">
          {loading && tarefas.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
              ⏳ Carregando tarefas...
            </p>
          ) : tarefas.length === 0 ? (
            <p className="vazio">
              📝 Nenhuma tarefa ainda. Adicione uma acima!
            </p>
          ) : (
            tarefas.map((tarefa) => (
              <div key={tarefa.id} className="tarefa-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <span style={{ flex: 1 }}>{tarefa.texto}</span>
                  <button
                    onClick={() => deletarTarefa(tarefa.id)}
                    style={{
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      marginLeft: '10px'
                    }}
                    disabled={loading}
                  >
                    🗑️
                  </button>
                </div>
                <small>
                  {tarefa.create_at 
                    ? new Date(tarefa.create_at).toLocaleString('pt-BR')
                    : 'Data não disponível'
                  }
                </small>
              </div>
            ))
          )}
        </div>
      </div>

      <div style={{ 
        marginTop: '20px', 
        padding: '10px', 
        background: '#f0f0f0', 
        borderRadius: '5px',
        fontSize: '12px',
        color: '#666'
      }}>
        <strong>Debug Info:</strong><br/>
        User ID: {user.sub}<br/>
        Total de tarefas: {tarefas.length}<br/>
        Status: {loading ? '⏳ Carregando...' : '✅ Pronto'}
      </div>
    </div>
  );
};

export default Auth;