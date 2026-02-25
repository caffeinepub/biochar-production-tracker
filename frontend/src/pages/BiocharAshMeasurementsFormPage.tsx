import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ImageIcon, CheckCircle2, ChevronRight } from 'lucide-react';
import { useProductionCycle } from '@/hooks/useProductionCycle';
import { toast } from 'sonner';
import { ExternalBlob } from '@/backend';
import BiocharCalculationResult from '@/components/BiocharCalculationResult';

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif';

export default function BiocharAshMeasurementsFormPage() {
  const navigate = useNavigate();
  const { saveBiocharAshMeasurements, canAccessStep, cycleState } = useProductionCycle();
  const [currentStep, setCurrentStep] = useState(0);
  const [measurements, setMeasurements] = useState([
    { image: null as File | null, weight: '' },
    { image: null as File | null, weight: '' },
  ]);
  const [showResult, setShowResult] = useState(false);

  if (!canAccessStep('biochar')) {
    navigate({ to: '/biochar-production' });
    return null;
  }

  const steps = [
    { title: 'Final Weight with Ash', description: 'Weigh the machine with biochar and ash' },
    { title: 'Weight After Ash Removal', description: 'Weigh after removing ash to get pure biochar' },
  ];

  const currentMeasurement = measurements[currentStep];
  const allCompleted = measurements.every((m) => m.image && m.weight);

  const machineWeight = cycleState.weightMeasurements?.[0]?.weight || 0;
  const biocharWeight = allCompleted ? parseFloat(measurements[1].weight) - machineWeight : 0;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newMeasurements = [...measurements];
      newMeasurements[currentStep].image = e.target.files[0];
      setMeasurements(newMeasurements);
    }
  };

  const handleWeightChange = (value: string) => {
    const newMeasurements = [...measurements];
    newMeasurements[currentStep].weight = value;
    setMeasurements(newMeasurements);
  };

  const handleNext = () => {
    if (!currentMeasurement.image || !currentMeasurement.weight) {
      toast.error('Please upload an image and enter a weight');
      return;
    }
    if (currentStep < 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async () => {
    if (!allCompleted) {
      toast.error('Please complete both measurements');
      return;
    }

    try {
      const ashData = await Promise.all(
        measurements.map(async (m) => {
          const arrayBuffer = await m.image!.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const blob = ExternalBlob.fromBytes(uint8Array);
          return {
            image: blob,
            weight: parseFloat(m.weight),
          };
        })
      );

      saveBiocharAshMeasurements(ashData);
      setShowResult(true);
    } catch (error) {
      toast.error('Failed to save measurements');
      console.error(error);
    }
  };

  if (showResult) {
    return (
      <div className="max-w-2xl mx-auto">
        <BiocharCalculationResult
          biocharWeight={biocharWeight}
          onContinue={() => navigate({ to: '/biochar-production' })}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Biochar & Ash Measurements</h1>
        <p className="text-muted-foreground">Final weight measurements and biochar calculation</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep].title}</CardTitle>
          <CardDescription>{steps[currentStep].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="image">Weighing Machine Image</Label>
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
              <input
                id="image"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                onChange={handleImageChange}
                className="hidden"
              />
              <label htmlFor="image" className="cursor-pointer">
                {currentMeasurement.image ? (
                  <div className="space-y-2">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-primary" />
                    <p className="font-medium text-primary">{currentMeasurement.image.name}</p>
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
            <Label htmlFor="weight">Weight Reading (kg)</Label>
            <Input
              id="weight"
              type="number"
              step="0.01"
              value={currentMeasurement.weight}
              onChange={(e) => handleWeightChange(e.target.value)}
              placeholder="Enter weight in kilograms"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3">
          {currentStep < 1 ? (
            <Button onClick={handleNext} className="gap-2">
              Next Step
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!allCompleted} className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Calculate Biochar
            </Button>
          )}
        </CardFooter>
      </Card>

      <div className="flex gap-2 justify-center">
        {measurements.map((m, i) => (
          <div
            key={i}
            className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center font-medium transition-colors ${
              i === currentStep
                ? 'border-primary bg-primary text-primary-foreground'
                : m.image && m.weight
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-border bg-muted text-muted-foreground'
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  );
}
