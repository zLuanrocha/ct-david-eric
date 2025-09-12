
import { UseFormRegister } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Palette } from "lucide-react";
import { FormValues } from "@/types/personalizacao";

interface FontColorsSectionProps {
  register: UseFormRegister<FormValues>;
}

export function FontColorsSection({ register }: FontColorsSectionProps) {
  return (
    <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-ctdavid-white flex items-center gap-2">
          <Palette size={18} />
          Cores de Fontes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="corFontePrincipal" className="text-ctdavid-white">Cor Principal da Fonte</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="color"
                id="corFontePrincipal"
                {...register("corFontePrincipal")}
                className="w-12 h-10 rounded border border-ctdavid-gray/20"
              />
              <Input
                {...register("corFontePrincipal")}
                className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                placeholder="#FFFFFF"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="corFonteSecundaria" className="text-ctdavid-white">Cor Secundária da Fonte</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="color"
                id="corFonteSecundaria"
                {...register("corFonteSecundaria")}
                className="w-12 h-10 rounded border border-ctdavid-gray/20"
              />
              <Input
                {...register("corFonteSecundaria")}
                className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                placeholder="#888888"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
