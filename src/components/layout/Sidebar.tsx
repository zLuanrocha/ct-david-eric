
import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { Home, User, DollarSign, ShoppingCart, File, Users, GraduationCap, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from '@/integrations/supabase/client';

interface PersonalizacaoConfig {
  nomeCT: string;
  logo?: string;
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [config, setConfig] = useState<PersonalizacaoConfig>({ nomeCT: "CT David Eric" });
  const [displayName, setDisplayName] = useState<string>('');
  const isMobile = useIsMobile();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('user_id', user.id)
          .single();
        
        if (data && !error) {
          setDisplayName(data.display_name || '');
        }
      }
    };

    fetchProfile();
  }, [user]);

  useEffect(() => {
    // Carregar configurações salvas
    const loadConfig = () => {
      const savedConfig = localStorage.getItem('ctPersonalizacao');
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig);
        setConfig({
          nomeCT: parsedConfig.nomeCT || "CT David Eric",
          logo: parsedConfig.logo
        });
      }
    };

    loadConfig();

    // Escutar mudanças no tema
    const handleThemeUpdate = (event: CustomEvent) => {
      setConfig({
        nomeCT: event.detail.nomeCT || "CT David Eric",
        logo: event.detail.logo
      });
    };

    window.addEventListener('themeUpdated', handleThemeUpdate as EventListener);
    return () => {
      window.removeEventListener('themeUpdated', handleThemeUpdate as EventListener);
    };
  }, []);

  const menuItems = [
    { icon: Home, label: "Dashboard", path: "/" },
    { icon: User, label: "Alunos", path: "/alunos" },
    { icon: GraduationCap, label: "Turmas", path: "/turmas" },
    { icon: DollarSign, label: "Mensalidades", path: "/mensalidades" },
    { icon: Users, label: "Professores", path: "/professores" },
    { icon: File, label: "Relatórios", path: "/relatorios" },
    { icon: ShoppingCart, label: "Loja", path: "/loja" },
    { icon: Settings, label: "Configurações", path: "/configuracoes" },
  ];

  if (isMobile) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-ctdavid-black border-t border-ctdavid-gray/20 overflow-x-auto">
        <div className="flex justify-start min-w-max px-2 py-2 gap-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center p-2 text-sm text-ctdavid-light-gray hover:text-ctdavid-white min-w-[70px]"
            >
              <item.icon size={20} />
              <span className="text-xs mt-1 whitespace-nowrap">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-screen bg-ctdavid-black border-r border-ctdavid-gray/20 transition-all duration-300 overflow-hidden flex flex-col",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-4 flex items-center justify-between border-b border-ctdavid-gray/20">
        {!collapsed && (
          <div className="flex items-center">
            {config.logo ? (
              <img 
                src={config.logo} 
                alt={`Logo ${config.nomeCT}`}
                className="h-8 w-auto object-contain mr-2"
              />
            ) : (
              <span className="text-ctdavid-red font-bold text-xl">CT</span>
            )}
            <span className="text-ctdavid-white font-medium ml-2 truncate">
              {config.nomeCT}
            </span>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto">
            {config.logo ? (
              <img 
                src={config.logo} 
                alt={`Logo ${config.nomeCT}`}
                className="h-8 w-auto object-contain"
              />
            ) : (
              <span className="text-ctdavid-red font-bold text-xl">CT</span>
            )}
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-md hover:bg-ctdavid-gray/20 text-ctdavid-light-gray"
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      <div className="flex-1 py-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex items-center p-3 text-ctdavid-light-gray hover:bg-ctdavid-gray/20 hover:text-ctdavid-white transition-colors"
          >
            <item.icon size={20} />
            {!collapsed && <span className="ml-3">{item.label}</span>}
          </Link>
        ))}
      </div>

      <div className="p-4 border-t border-ctdavid-gray/20">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-ctdavid-red flex items-center justify-center text-white font-medium">
            {displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="ml-3">
              <div className="text-sm font-medium text-ctdavid-white">{displayName || 'Usuário'}</div>
              <div className="text-xs text-ctdavid-light-gray">{user?.email || 'Não logado'}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
