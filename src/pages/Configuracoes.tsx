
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

        <div className="mt-6">
          <PersonalizacaoForm />
        </div>
      </div>
    </Layout>
  );
}
