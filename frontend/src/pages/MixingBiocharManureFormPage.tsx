import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ImageIcon, CheckCircle2, Loader2, Film } from 'lucide-react';
import { useProductionCycle } from '@/hooks/useProductionCycle';
import { useCreateBiocharProductionCycle } from '@/hooks/useQueries';
import { useGoogleSheetsSync } from '@/hooks/useGoogleSheetsSync';
import { toast } from 'sonner';
import { ExternalBlob } from '@/backend';
import type { BiocharProductionCycle } from '@/backend';

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif';

export default function MixingBiocharManureFormPage() {
  const navigate = useNavigate();
  const { canAccessStep, cycleState, resetCycle } = useProductionCycle();
  const createCycleMutation = useCreateBiocharProductionCycle();
  const { syncProductionCycle } = useGoogleSheetsSync();

  const [photo, setPhoto] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [finalWeight, setFinalWeight] = useState('');

  if (!canAccessStep('mixing')) {
    navigate({ to: '/biochar-production' });
    return null;
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideo(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!photo || !video || !finalWeight) {
      toast.error('Please complete all fields');
      return;
    }

    try {
      const photoArrayBuffer = await photo.arrayBuffer();
      const photoBlob = ExternalBlob.fromBytes(new Uint8Array(photoArrayBuffer));

      const videoArrayBuffer = await video.arrayBuffer();
      const videoBlob = ExternalBlob.fromBytes(new Uint8Array(videoArrayBuffer));

      const mixingData = {
        photo: photoBlob,
        video: videoBlob,
        finalWeight: parseFloat(finalWeight),
      };

      const cycleId = `cycle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const completionTimestamp = BigInt(Date.now() * 1_000_000);

      // Create a biomass sourcing record for this cycle
      const biomassSourcing = {
        id: `biomass-${Date.now()}`,
        farmerName: 'Production Cycle',
        farmerContact: 'N/A',
        geolocation: 'N/A',
        acres: 0,
        timestamp: BigInt(Date.now() * 1000000),
      };

      const moistureMeterReadings = cycleState.moistureMeterReadings || [];
      const weightMeasurements = cycleState.weightMeasurements || [];
      const temperatureReadings = cycleState.temperatureReadings || [];
      const biocharAshMeasurements = cycleState.biocharAshMeasurements || [];

      await createCycleMutation.mutateAsync({
        id: cycleId,
        biomassSourcing,
        moistureMeterReadings,
        weightMeasurements,
        temperatureReadings,
        biocharAshMeasurements,
        mixingBiocharManure: mixingData,
      });

      toast.success('Production cycle completed successfully!');

      // Async sync to Google Sheets — does not block navigation
      const cycle: BiocharProductionCycle = {
        id: cycleId,
        biomassSourcing,
        moistureMeterReadings,
        weightMeasurements,
        temperatureReadings,
        biocharAshMeasurements,
        mixingBiocharManure: mixingData,
        completionTimestamp,
      };
      syncProductionCycle(cycle);

      resetCycle();
      navigate({ to: '/production-cycles' });
    } catch (error) {
      toast.error('Failed to complete production cycle');
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Mixing Biochar with Manure</CardTitle>
          <CardDescription>Final step: Record the mixing process and final weight</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="photo">Photo of Mixing Process</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                <input
                  id="photo"
                  type="file"
                  accept={ACCEPTED_IMAGE_TYPES}
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <label htmlFor="photo" className="cursor-pointer">
                  {photo ? (
                    <div className="space-y-2">
                      <CheckCircle2 className="w-8 h-8 mx-auto text-primary" />
                      <p className="font-medium text-primary">{photo.name}</p>
                      <p className="text-xs text-muted-foreground">Click to change</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <ImageIcon className="w-8 h-8 mx-auto text-muted-foreground" />
                      <p className="text-sm font-medium text-muted-foreground">Upload photo from device</p>
                      <p className="text-xs text-muted-foreground">JPEG, PNG, WEBP supported</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="video">Video of Mixing Process</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                <input
                  id="video"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="hidden"
                />
                <label htmlFor="video" className="cursor-pointer">
                  {video ? (
                    <div className="space-y-2">
                      <CheckCircle2 className="w-8 h-8 mx-auto text-primary" />
                      <p className="font-medium text-primary">{video.name}</p>
                      <p className="text-xs text-muted-foreground">Click to change</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Film className="w-8 h-8 mx-auto text-muted-foreground" />
                      <p className="text-sm font-medium text-muted-foreground">Upload video from device</p>
                      <p className="text-xs text-muted-foreground">MP4, MOV, AVI supported</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="finalWeight">Final Weight (kg)</Label>
              <Input
                id="finalWeight"
                type="number"
                step="0.01"
                value={finalWeight}
                onChange={(e) => setFinalWeight(e.target.value)}
                placeholder="Enter final weight of biochar-manure mix"
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: '/biochar-production' })}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createCycleMutation.isPending} className="flex-1">
              {createCycleMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Complete Production Cycle
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
