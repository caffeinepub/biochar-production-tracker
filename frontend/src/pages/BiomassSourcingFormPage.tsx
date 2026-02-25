import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload, CheckCircle2 } from 'lucide-react';
import { useCreateBiomassSourcing } from '@/hooks/useQueries';
import { useGoogleSheetsSync } from '@/hooks/useGoogleSheetsSync';
import { toast } from 'sonner';
import { ExternalBlob } from '@/backend';
import type { BiomassSourcing } from '@/backend';

export default function BiomassSourcingFormPage() {
  const navigate = useNavigate();
  const createMutation = useCreateBiomassSourcing();
  const { syncBiomassSourcing } = useGoogleSheetsSync();

  const [formData, setFormData] = useState({
    farmerName: '',
    farmerContact: '',
    geolocation: '',
    acres: '',
  });
  const [consentFile, setConsentFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setConsentFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.farmerName || !formData.farmerContact || !formData.geolocation || !formData.acres) {
      toast.error('Please fill in all required fields');
      return;
    }

    const acres = parseFloat(formData.acres);
    if (isNaN(acres) || acres <= 0) {
      toast.error('Please enter a valid number of acres');
      return;
    }

    try {
      let consentBlob: ExternalBlob | null = null;

      if (consentFile) {
        const arrayBuffer = await consentFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        consentBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      }

      const id = `biomass-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const timestamp = BigInt(Date.now() * 1_000_000);

      await createMutation.mutateAsync({
        id,
        farmerName: formData.farmerName,
        farmerContact: formData.farmerContact,
        geolocation: formData.geolocation,
        acres,
        consentSignature: consentBlob,
      });

      toast.success('Biomass sourcing record created successfully');

      // Async sync to Google Sheets — does not block navigation
      const record: BiomassSourcing = {
        id,
        farmerName: formData.farmerName,
        farmerContact: formData.farmerContact,
        geolocation: formData.geolocation,
        acres,
        consentSignature: consentBlob ?? undefined,
        timestamp,
      };
      syncBiomassSourcing(record);

      navigate({ to: '/biomass-sourcing' });
    } catch (error) {
      toast.error('Failed to create record. Please try again.');
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">New Biomass Sourcing Record</CardTitle>
          <CardDescription>Record farmer details and biomass collection information</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="farmerName">
                Farmer Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="farmerName"
                value={formData.farmerName}
                onChange={(e) => handleInputChange('farmerName', e.target.value)}
                placeholder="Enter farmer's full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="farmerContact">
                Farmer Contact Details <span className="text-destructive">*</span>
              </Label>
              <Input
                id="farmerContact"
                value={formData.farmerContact}
                onChange={(e) => handleInputChange('farmerContact', e.target.value)}
                placeholder="Phone number or email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="geolocation">
                Geolocation of Farm <span className="text-destructive">*</span>
              </Label>
              <Input
                id="geolocation"
                value={formData.geolocation}
                onChange={(e) => handleInputChange('geolocation', e.target.value)}
                placeholder="e.g., 12.9716° N, 77.5946° E or address"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="acres">
                Number of Acres <span className="text-destructive">*</span>
              </Label>
              <Input
                id="acres"
                type="number"
                step="0.01"
                value={formData.acres}
                onChange={(e) => handleInputChange('acres', e.target.value)}
                placeholder="Enter approximate acreage"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="consent">
                Consent (FPIC) Signature <span className="text-muted-foreground text-sm">(Optional)</span>
              </Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                <input
                  id="consent"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="consent" className="cursor-pointer">
                  {consentFile ? (
                    <div className="flex items-center justify-center gap-2 text-primary">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-medium">{consentFile.name}</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload signature image
                      </p>
                    </div>
                  )}
                </label>
              </div>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="text-sm text-muted-foreground">Uploading: {uploadProgress}%</div>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: '/biomass-sourcing' })}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending} className="flex-1">
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Record'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
