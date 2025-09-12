
import { FormValues, PersonalizacaoConfig } from "@/types/personalizacao";

export const applyTheme = (values: FormValues, logo?: string) => {
  const root = document.documentElement;
  
  // Atualizar variáveis CSS personalizadas
  root.style.setProperty('--ctdavid-red', values.corPrincipal);
  root.style.setProperty('--ctdavid-gray', values.corSecundaria);
  root.style.setProperty('--ctdavid-dark', values.corTerciaria);
  root.style.setProperty('--ctdavid-white', values.corFontePrincipal);
  root.style.setProperty('--ctdavid-light-gray', values.corFonteSecundaria);

  // Atualizar classes Tailwind personalizadas
  const style = document.createElement('style');
  style.innerHTML = `
    .bg-ctdavid-red { background-color: ${values.corPrincipal} !important; }
    .hover\\:bg-ctdavid-red\\/90:hover { background-color: ${values.corPrincipal}e6 !important; }
    .hover\\:bg-ctdavid-red\\/80:hover { background-color: ${values.corPrincipal}cc !important; }
    .text-ctdavid-red { color: ${values.corPrincipal} !important; }
    .border-ctdavid-red { border-color: ${values.corPrincipal} !important; }
    
    .bg-ctdavid-gray { background-color: ${values.corSecundaria} !important; }
    .hover\\:bg-ctdavid-gray\\/20:hover { background-color: ${values.corSecundaria}33 !important; }
    .border-ctdavid-gray\\/20 { border-color: ${values.corSecundaria}33 !important; }
    
    .bg-ctdavid-dark { background-color: ${values.corTerciaria} !important; }
    .bg-ctdavid-black { background-color: ${values.corTerciaria} !important; }
    .bg-ctdavid-black\\/50 { background-color: ${values.corTerciaria}80 !important; }
    .bg-ctdavid-black\\/30 { background-color: ${values.corTerciaria}4d !important; }
    
    .text-ctdavid-white { color: ${values.corFontePrincipal} !important; }
    .text-ctdavid-light-gray { color: ${values.corFonteSecundaria} !important; }
  `;
  
  // Remove estilo anterior se existir
  const oldStyle = document.getElementById('custom-theme');
  if (oldStyle) {
    oldStyle.remove();
  }
  
  style.id = 'custom-theme';
  document.head.appendChild(style);

  // Disparar evento customizado para notificar outros componentes
  const eventDetail: PersonalizacaoConfig = {
    nomeCT: values.nomeCT,
    logo: logo,
    corPrincipal: values.corPrincipal,
    corSecundaria: values.corSecundaria,
    corTerciaria: values.corTerciaria,
    corFontePrincipal: values.corFontePrincipal,
    corFonteSecundaria: values.corFonteSecundaria,
  };
  
  window.dispatchEvent(new CustomEvent('themeUpdated', { detail: eventDetail }));
};
