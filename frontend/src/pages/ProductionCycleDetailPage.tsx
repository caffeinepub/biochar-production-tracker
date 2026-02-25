import { useParams, useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Droplets, Weight, Thermometer, Flame, Blend } from 'lucide-react';
import { useBiocharProductionCycle } from '@/hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductionCycleDetailPage() {
  const { cycleId } = useParams({ from: '/production-cycles/$cycleId' });
  const navigate = useNavigate();
  const { data: cycle, isLoading } = useBiocharProductionCycle(cycleId);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!cycle) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <h2 className="text-2xl font-bold mb-4">Production cycle not found</h2>
        <Button onClick={() => navigate({ to: '/production-cycles' })}>
          Back to Production History
        </Button>
      </div>
    );
  }

  const calculateBiocharProduced = () => {
    if (cycle.biocharAshMeasurements.length >= 2 && cycle.weightMeasurements.length >= 1) {
      const machineWeight = cycle.weightMeasurements[0].weight;
      const afterAshRemoval = cycle.biocharAshMeasurements[1].weight;
      return (afterAshRemoval - machineWeight).toFixed(2);
    }
    return '0';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/production-cycles' })}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Production Cycle Details</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{new Date(Number(cycle.completionTimestamp) / 1000000).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <Card className="border-primary bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-primary" />
            Biochar Produced
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-primary">{calculateBiocharProduced()} kg</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="w-5 h-5" />
            Moisture Meter Readings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {cycle.moistureMeterReadings.map((reading, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-center">
                <Badge variant="outline" className="mb-2">#{i + 1}</Badge>
                <p className="font-semibold">{reading.reading.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Weight className="w-5 h-5" />
            Weight Measurements
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cycle.weightMeasurements.map((measurement, i) => (
            <div key={i} className="flex items-center justify-between bg-muted rounded-lg p-3">
              <span className="text-sm text-muted-foreground">
                {i === 0 ? 'Empty Machine' : i === 1 ? 'With Biomass' : 'After Feeding'}
              </span>
              <span className="font-semibold">{measurement.weight.toFixed(2)} kg</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Thermometer className="w-5 h-5" />
            Temperature Readings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {cycle.temperatureReadings.map((reading, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-center">
                <Badge variant="outline" className="mb-2">#{i + 1}</Badge>
                <p className="font-semibold">{reading.reading.toFixed(1)}°C</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Blend className="w-5 h-5" />
            Mixing with Manure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Final Weight</p>
            <p className="text-2xl font-bold">{cycle.mixingBiocharManure.finalWeight.toFixed(2)} kg</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
