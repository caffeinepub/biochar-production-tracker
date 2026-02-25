import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Upload, CheckCircle2, ImageIcon } from 'lucide-react';
import { useProductionCycle } from '@/hooks/useProductionCycle';
import { toast } from 'sonner';
import { ExternalBlob } from '@/backend';

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif';

export default function MoistureMeterReadingFormPage() {
  const navigate = useNavigate();
  const { saveMoistureReadings, canAccessStep } = useProductionCycle();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [readings, setReadings] = useState<Array<{ image: File | null; reading: string; blob?: ExternalBlob }>>(
    Array(20).fill(null).map(() => ({ image: null, reading: '' }))
  );

  if (!canAccessStep('moisture')) {
    navigate({ to: '/biochar-production' });
    return null;
  }

  const currentReading = readings[currentIndex];
  const progress = ((currentIndex + 1) / 20) * 100;
  const allCompleted = readings.every((r) => r.image && r.reading);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newReadings = [...readings];
      newReadings[currentIndex].image = e.target.files[0];
      setReadings(newReadings);
    }
  };

  const handleReadingChange = (value: string) => {
    const newReadings = [...readings];
    newReadings[currentIndex].reading = value;
    setReadings(newReadings);
  };

  const handleNext = () => {
    if (!currentReading.image || !currentReading.reading) {
      toast.error('Please upload an image and enter a reading');
      return;
    }
    if (currentIndex < 19) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = async () => {
    if (!allCompleted) {
      toast.error('Please complete all 20 readings');
      return;
    }

    try {
      const moistureData = await Promise.all(
        readings.map(async (r) => {
          const arrayBuffer = await r.image!.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const blob = ExternalBlob.fromBytes(uint8Array);
          return {
            image: blob,
            reading: parseFloat(r.reading),
          };
        })
      );

      saveMoistureReadings(moistureData);
      toast.success('Moisture readings saved successfully');
      navigate({ to: '/biochar-production' });
    } catch (error) {
      toast.error('Failed to save readings');
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Moisture Meter Readings</h1>
        <p className="text-muted-foreground">Upload 20 photo-reading pairs from your device</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <CardTitle>Reading {currentIndex + 1} of 20</CardTitle>
            <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="image">Moisture Meter Image</Label>
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
              <input
                id="image"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                onChange={handleImageChange}
                className="hidden"
              />
              <label htmlFor="image" className="cursor-pointer">
                {currentReading.image ? (
                  <div className="space-y-2">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-primary" />
                    <p className="font-medium text-primary">{currentReading.image.name}</p>
                    <p className="text-xs text-muted-foreground">Click to change</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <ImageIcon className="w-8 h-8 mx-auto text-muted-foreground" />
                    <p className="text-sm font-medium text-muted-foreground">Upload from device</p>
                    <p className="text-xs text-muted-foreground">JPEG, PNG, WEBP supported</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reading">Meter Reading Value</Label>
            <Input
              id="reading"
              type="number"
              step="0.01"
              value={currentReading.reading}
              onChange={(e) => handleReadingChange(e.target.value)}
              placeholder="Enter moisture reading"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between gap-3">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          {currentIndex < 19 ? (
            <Button onClick={handleNext} className="gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!allCompleted} className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Complete & Save
            </Button>
          )}
        </CardFooter>
      </Card>

      <div className="grid grid-cols-10 gap-2">
        {readings.map((r, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`aspect-square rounded-md border-2 flex items-center justify-center text-xs font-medium transition-colors ${
              i === currentIndex
                ? 'border-primary bg-primary text-primary-foreground'
                : r.image && r.reading
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-border bg-muted text-muted-foreground'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
