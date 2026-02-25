import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Flame, Eye } from 'lucide-react';
import { useBiocharProductionCycles } from '@/hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductionCycleListPage() {
  const navigate = useNavigate();
  const { data: cycles, isLoading } = useBiocharProductionCycles();

  const calculateBiocharProduced = (cycle: any) => {
    if (cycle.biocharAshMeasurements.length >= 2 && cycle.weightMeasurements.length >= 1) {
      const machineWeight = cycle.weightMeasurements[0].weight;
      const afterAshRemoval = cycle.biocharAshMeasurements[1].weight;
      return (afterAshRemoval - machineWeight).toFixed(2);
    }
    return '0';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Production History</h1>
          <p className="text-muted-foreground mt-1">View all completed biochar production cycles</p>
        </div>
        <Button onClick={() => navigate({ to: '/biochar-production' })} size="lg">
          New Production Cycle
        </Button>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : cycles && cycles.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {cycles.map((cycle) => (
            <Card key={cycle.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">Production Cycle</CardTitle>
                  <Badge className="bg-primary">Completed</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(Number(cycle.completionTimestamp) / 1000000).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-primary" />
                    <span className="font-semibold text-foreground">{calculateBiocharProduced(cycle)} kg</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-muted rounded p-2">
                    <p className="text-muted-foreground">Moisture Readings</p>
                    <p className="font-semibold">{cycle.moistureMeterReadings.length}</p>
                  </div>
                  <div className="bg-muted rounded p-2">
                    <p className="text-muted-foreground">Temp Readings</p>
                    <p className="font-semibold">{cycle.temperatureReadings.length}</p>
                  </div>
                </div>

                <Button
                  onClick={() => navigate({ to: `/production-cycles/${cycle.id}` })}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Flame className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No production cycles yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Start your first biochar production cycle to track the complete process from moisture readings to final mixing
            </p>
            <Button onClick={() => navigate({ to: '/biochar-production' })}>
              Start First Production Cycle
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
