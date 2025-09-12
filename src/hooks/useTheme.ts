
import { useEffect } from 'react';

export function useTheme() {
  useEffect(() => {
    const loadSavedTheme = () => {
      const savedConfig = localStorage.getItem('ctPersonalizacao');
      if (savedConfig) {
        const config = JSON.parse(savedConfig);
        applyTheme(config);
      }
    };

    const applyTheme = (config: any) => {
      const root = document.documentElement;
      
      // Atualizar variáveis CSS personalizadas
      if (config.corPrincipal) root.style.setProperty('--ctdavid-red', config.corPrincipal);
      if (config.corSecundaria) root.style.setProperty('--ctdavid-gray', config.corSecundaria);
      if (config.corTerciaria) root.style.setProperty('--ctdavid-dark', config.corTerciaria);
      if (config.corFontePrincipal) root.style.setProperty('--ctdavid-white', config.corFontePrincipal);
      if (config.corFonteSecundaria) root.style.setProperty('--ctdavid-light-gray', config.corFonteSecundaria);

      // Atualizar classes Tailwind personalizadas
      const style = document.createElement('style');
      style.innerHTML = `
        .bg-ctdavid-red { background-color: ${config.corPrincipal || '#E53935'} !important; }
        .hover\\:bg-ctdavid-red\\/90:hover { background-color: ${config.corPrincipal || '#E53935'}e6 !important; }
        .hover\\:bg-ctdavid-red\\/80:hover { background-color: ${config.corPrincipal || '#E53935'}cc !important; }
        .text-ctdavid-red { color: ${config.corPrincipal || '#E53935'} !important; }
        .border-ctdavid-red { border-color: ${config.corPrincipal || '#E53935'} !important; }
        
        .bg-ctdavid-gray { background-color: ${config.corSecundaria || '#444444'} !important; }
        .hover\\:bg-ctdavid-gray\\/20:hover { background-color: ${config.corSecundaria || '#444444'}33 !important; }
        .border-ctdavid-gray\\/20 { border-color: ${config.corSecundaria || '#444444'}33 !important; }
        
        .bg-ctdavid-dark { background-color: ${config.corTerciaria || '#222222'} !important; }
        .bg-ctdavid-black { background-color: ${config.corTerciaria || '#222222'} !important; }
        .bg-ctdavid-black\\/50 { background-color: ${config.corTerciaria || '#222222'}80 !important; }
        .bg-ctdavid-black\\/30 { background-color: ${config.corTerciaria || '#222222'}4d !important; }
        
        .text-ctdavid-white { color: ${config.corFontePrincipal || '#FFFFFF'} !important; }
        .text-ctdavid-light-gray { color: ${config.corFonteSecundaria || '#888888'} !important; }
      `;
      
      // Remove estilo anterior se existir
      const oldStyle = document.getElementById('custom-theme');
      if (oldStyle) {
        oldStyle.remove();
      }
      
      style.id = 'custom-theme';
      document.head.appendChild(style);
    };

    loadSavedTheme();
  }, []);
}
