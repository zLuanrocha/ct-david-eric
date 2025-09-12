
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";
import { FormValues } from "@/types/personalizacao";

interface IdentitySectionProps {
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
  logoPreview: string | null;
  onLogoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function IdentitySection({ register, errors, logoPreview, onLogoUpload }: IdentitySectionProps) {
  return (
    <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-ctdavid-white flex items-center gap-2">
          <Upload size={18} />
          Identidade do CT
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="nomeCT" className="text-ctdavid-white">Nome do CT</Label>
          <Input
            id="nomeCT"
            {...register("nomeCT")}
            className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
            placeholder="Nome do seu Centro de Treinamento"
          />
          {errors.nomeCT && (
            <p className="text-sm text-ctdavid-red mt-1">{errors.nomeCT.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="logo" className="text-ctdavid-white">Logo</Label>
          <div className="mt-2">
            <input
              type="file"
              id="logo"
              accept="image/*"
              onChange={onLogoUpload}
              className="hidden"
            />
            <label
              htmlFor="logo"
              className="inline-flex items-center justify-center px-4 py-2 border border-ctdavid-gray/20 rounded-md cursor-pointer hover:bg-ctdavid-gray/20 text-ctdavid-white"
            >
              <Upload size={16} className="mr-2" />
              Upload Logo
            </label>
            {logoPreview && (
              <div className="mt-2">
                <img 
                  src={logoPreview} 
                  alt="Preview da logo" 
                  className="h-16 w-auto object-contain bg-white rounded-md p-2"
                />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
