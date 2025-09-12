
import { UseFormRegister } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Palette } from "lucide-react";
import { FormValues } from "@/types/personalizacao";

interface PrimaryColorsSectionProps {
  register: UseFormRegister<FormValues>;
}

export function PrimaryColorsSection({ register }: PrimaryColorsSectionProps) {
  return (
    <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-ctdavid-white flex items-center gap-2">
          <Palette size={18} />
          Cores Principais
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="corPrincipal" className="text-ctdavid-white">Cor Principal</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="color"
                id="corPrincipal"
                {...register("corPrincipal")}
                className="w-12 h-10 rounded border border-ctdavid-gray/20"
              />
              <Input
                {...register("corPrincipal")}
                className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                placeholder="#E53935"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="corSecundaria" className="text-ctdavid-white">Cor Secundária</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="color"
                id="corSecundaria"
                {...register("corSecundaria")}
                className="w-12 h-10 rounded border border-ctdavid-gray/20"
              />
              <Input
                {...register("corSecundaria")}
                className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                placeholder="#444444"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="corTerciaria" className="text-ctdavid-white">Cor Terciária</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="color"
                id="corTerciaria"
                {...register("corTerciaria")}
                className="w-12 h-10 rounded border border-ctdavid-gray/20"
              />
              <Input
                {...register("corTerciaria")}
                className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                placeholder="#222222"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
