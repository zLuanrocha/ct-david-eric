
import { Layout } from "@/components/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonalizacaoForm } from "@/components/configuracoes/PersonalizacaoForm";
import { Settings, Palette } from "lucide-react";

export default function Configuracoes() {
  return (
    <Layout title="Configurações">
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Settings className="h-6 w-6 text-ctdavid-red" />
          <h2 className="text-2xl font-bold text-ctdavid-white">Configurações do Sistema</h2>
        </div>

        <Tabs defaultValue="identidade" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-ctdavid-black/50 border border-ctdavid-gray/20">
            <TabsTrigger 
              value="identidade" 
              className="data-[state=active]:bg-ctdavid-red data-[state=active]:text-white text-ctdavid-light-gray"
            >
              <Palette className="w-4 h-4 mr-2" />
              Identidade Visual
            </TabsTrigger>
            <TabsTrigger 
              value="geral" 
              className="data-[state=active]:bg-ctdavid-red data-[state=active]:text-white text-ctdavid-light-gray"
            >
              <Settings className="w-4 h-4 mr-2" />
              Configurações Gerais
            </TabsTrigger>
          </TabsList>

          <TabsContent value="identidade" className="mt-6">
            <PersonalizacaoForm />
          </TabsContent>

          <TabsContent value="geral" className="mt-6">
            <div className="bg-ctdavid-black/50 border border-ctdavid-gray/20 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-ctdavid-white mb-4">Configurações Gerais</h3>
              <p className="text-ctdavid-light-gray">
                Funcionalidades gerais do sistema serão implementadas aqui.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
