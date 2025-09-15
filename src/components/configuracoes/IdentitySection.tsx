import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";
import { FieldErrors, UseFormRegister } from "react-hook-form";

interface FormValues {
  nomeCT: string;
}

interface IdentitySectionProps {
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
  logoPreview: string | null;
  onLogoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function IdentitySection({ register, errors, logoPreview, onLogoUpload }: IdentitySectionProps) {
  return (
    <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
      <CardHeader>
        <CardTitle className="text-ctdavid-white">Identidade do CT</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="nomeCT" className="text-ctdavid-white">Nome do CT</Label>
          <Input
            id="nomeCT"
            {...register("nomeCT")}
            className="bg-ctdavid-black/30 border-ctdavid-gray/20 text-ctdavid-white"
            placeholder="Ex: CT David Eric"
          />
          {errors.nomeCT && (
            <p className="text-sm text-red-500 mt-1">{errors.nomeCT.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="logo" className="text-ctdavid-white">Logo do CT</Label>
          <div className="mt-2">
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="logo"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-ctdavid-gray/20 border-dashed rounded-lg cursor-pointer bg-ctdavid-black/30 hover:bg-ctdavid-gray/10"
              >
                {logoPreview ? (
                  <img 
                    src={logoPreview} 
                    alt="Logo preview" 
                    className="max-h-24 max-w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-ctdavid-light-gray" />
                    <p className="mb-2 text-sm text-ctdavid-light-gray">
                      <span className="font-semibold">Clique para enviar</span> o logo
                    </p>
                    <p className="text-xs text-ctdavid-light-gray">PNG, JPG ou SVG (MAX. 800x400px)</p>
                  </div>
                )}
                <input
                  id="logo"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={onLogoUpload}
                />
              </label>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}