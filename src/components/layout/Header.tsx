import { Bell, Settings, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

interface PersonalizacaoConfig {
  nomeCT: string;
  logo?: string;
}

export function Header({ title }: { title: string }) {
  const { toast } = useToast();
  const { signOut, user } = useAuth();
  const [config, setConfig] = useState<PersonalizacaoConfig>({ nomeCT: "CT David Eric" });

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

  return (
    <div className="flex items-center justify-between h-16 border-b border-ctdavid-gray/20 px-6">
      <div className="flex items-center gap-4">
        {config.logo && (
          <img 
            src={config.logo} 
            alt={`Logo ${config.nomeCT}`}
            className="h-8 w-auto object-contain"
          />
        )}
        <div>
          <h1 className="text-xl font-semibold text-ctdavid-white">{title}</h1>
          <p className="text-xs text-ctdavid-light-gray">{config.nomeCT}</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <span className="text-sm text-ctdavid-light-gray">
          {user?.email}
        </span>
        <button 
          onClick={() => toast({
            title: "Notificações",
            description: "Você não tem novas notificações."
          })}
          className="p-2 rounded-full hover:bg-ctdavid-gray/20 text-ctdavid-light-gray"
        >
          <Bell size={20} />
        </button>
        <Link 
          to="/configuracoes"
          className="p-2 rounded-full hover:bg-ctdavid-gray/20 text-ctdavid-light-gray"
        >
          <Settings size={20} />
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="p-2 text-ctdavid-light-gray hover:bg-ctdavid-gray/20"
        >
          <LogOut size={20} />
        </Button>
      </div>
    </div>
  );
}
