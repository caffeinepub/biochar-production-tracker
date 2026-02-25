import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, ImageIcon, CheckCircle2, Trash2, Flame } from 'lucide-react';
import { useProductionCycle } from '@/hooks/useProductionCycle';
import { toast } from 'sonner';
import { ExternalBlob } from '@/backend';
import { Badge } from '@/components/ui/badge';

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif';

export default function TemperatureReadingsFormPage() {
  const navigate = useNavigate();
  const { saveTemperatureReadings, canAccessStep } = useProductionCycle();
  const [readings, setReadings] = useState<Array<{ image: File | null; reading: string }>>([
    { image: null, reading: '' },
  ]);

  if (!canAccessStep('temperature')) {
    navigate({ to: '/biochar-production' });
    return null;
  }

  const handleImageChange = (index: number, file: File) => {
    const newReadings = [...readings];
    newReadings[index].image = file;
    setReadings(newReadings);
  };

  const handleReadingChange = (index: number, value: string) => {
    const newReadings = [...readings];
    newReadings[index].reading = value;
    setReadings(newReadings);
  };

  const handleAddReading = () => {
    setReadings([...readings, { image: null, reading: '' }]);
  };

  const handleRemoveReading = (index: number) => {
    if (readings.length > 1) {
      setReadings(readings.filter((_, i) => i !== index));
    }
  };

  const handleComplete = async () => {
    const validReadings = readings.filter((r) => r.image && r.reading);
    if (validReadings.length === 0) {
      toast.error('Please add at least one temperature reading');
      return;
    }

    try {
      const tempData = await Promise.all(
        validReadings.map(async (r) => {
          const arrayBuffer = await r.image!.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const blob = ExternalBlob.fromBytes(uint8Array);
          return {
            image: blob,
            reading: parseFloat(r.reading),
            timestamp: BigInt(Date.now() * 1000000),
          };
        })
      );

      saveTemperatureReadings(tempData);
      toast.success('Temperature readings saved successfully');
      navigate({ to: '/biochar-production' });
    } catch (error) {
      toast.error('Failed to save readings');
      console.error(error);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Temperature Readings</h1>
        <p className="text-muted-foreground">Upload temperature reading images from your device</p>
      </div>

      <Card className="border-primary/50 bg-primary/5">
        <CardContent className="pt-6 flex items-center gap-3">
          <Flame className="w-8 h-8 text-primary flex-shrink-0" />
          <div>
            <p className="font-medium">Monitor production temperature</p>
            <p className="text-sm text-muted-foreground">
              Add as many readings as needed, then click "Biochar Production Completed" when done
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {readings.map((reading, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Reading {index + 1}</Badge>
                  {reading.image && reading.reading && (
                    <Badge className="bg-primary">Complete</Badge>
                  )}
                </div>
                {readings.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveReading(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Temperature Image</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                  <input
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES}
                    onChange={(e) => e.target.files && handleImageChange(index, e.target.files[0])}
                    className="hidden"
                    id={`image-${index}`}
                  />
                  <label htmlFor={`image-${index}`} className="cursor-pointer">
                    {reading.image ? (
                      <div className="space-y-2">
                        <CheckCircle2 className="w-6 h-6 mx-auto text-primary" />
                        <p className="text-sm font-medium text-primary">{reading.image.name}</p>
                        <p className="text-xs text-muted-foreground">Click to change</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <ImageIcon className="w-6 h-6 mx-auto text-muted-foreground" />
                        <p className="text-sm font-medium text-muted-foreground">Upload from device</p>
                        <p className="text-xs text-muted-foreground">JPEG, PNG, WEBP supported</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Temperature Reading (°C)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={reading.reading}
                  onChange={(e) => handleReadingChange(index, e.target.value)}
                  placeholder="Enter temperature"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3">
        <Button onClick={handleAddReading} variant="outline" className="flex-1 gap-2">
          <Plus className="w-4 h-4" />
          Add Another Reading
        </Button>
        <Button onClick={handleComplete} className="flex-1 gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Biochar Production Completed
        </Button>
      </div>
    </div>
  );
}
