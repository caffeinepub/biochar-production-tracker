import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Lock, Circle, Droplets, Weight, Thermometer, Flame, Blend } from 'lucide-react';
import { useProductionCycle } from '@/hooks/useProductionCycle';

export default function BiocharProductionPage() {
  const navigate = useNavigate();
  const { cycleState, isStepCompleted, canAccessStep } = useProductionCycle();

  const steps = [
    {
      id: 'moisture',
      title: 'Moisture Meter Reading',
      description: '20 photo-reading pairs to measure biomass moisture content',
      icon: Droplets,
      path: '/biochar-production/moisture-meter',
    },
    {
      id: 'weights',
      title: 'Biomass & Machine Weight',
      description: '3 weight measurements: empty machine, with biomass, after feeding',
      icon: Weight,
      path: '/biochar-production/weight-measurements',
    },
    {
      id: 'temperature',
      title: 'Temperature Readings',
      description: 'Unlimited temp readings until production completion',
      icon: Thermometer,
      path: '/biochar-production/temperature-readings',
    },
    {
      id: 'biochar',
      title: 'Biochar & Ash Measurements',
      description: 'Final weight measurements and biochar calculation',
      icon: Flame,
      path: '/biochar-production/biochar-ash',
    },
    {
      id: 'mixing',
      title: 'Mixing with Manure',
      description: 'Photo, video, and final weight of biochar-manure mix',
      icon: Blend,
      path: '/biochar-production/mixing',
    },
  ];

  const getStepStatus = (stepId: string) => {
    if (isStepCompleted(stepId)) return 'completed';
    if (canAccessStep(stepId)) return 'available';
    return 'locked';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Biochar Production Cycle</h1>
        <p className="text-muted-foreground">
          Complete all 5 stages sequentially to finish one production cycle
        </p>
      </div>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(step.id);
          const Icon = step.icon;

          return (
            <Card
              key={step.id}
              className={`transition-all ${
                status === 'completed'
                  ? 'border-primary/50 bg-primary/5'
                  : status === 'available'
                  ? 'border-primary hover:shadow-md'
                  : 'opacity-60'
              }`}
            >
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      status === 'completed'
                        ? 'bg-primary text-primary-foreground'
                        : status === 'available'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {status === 'completed' ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : status === 'locked' ? (
                      <Lock className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <Badge variant="outline" className="font-mono">
                        Step {index + 1}
                      </Badge>
                      {status === 'completed' && (
                        <Badge className="bg-primary">Completed</Badge>
                      )}
                      {status === 'locked' && (
                        <Badge variant="secondary">Locked</Badge>
                      )}
                    </div>
                    <CardTitle className="text-xl">{step.title}</CardTitle>
                    <CardDescription className="mt-1">{step.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => navigate({ to: step.path })}
                  disabled={status === 'locked'}
                  className="w-full"
                  variant={status === 'completed' ? 'outline' : 'default'}
                >
                  {status === 'completed' ? 'View Details' : status === 'locked' ? 'Complete Previous Steps' : 'Start This Step'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {cycleState.allStepsCompleted && (
        <Card className="border-primary bg-primary/5">
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Production Cycle Complete!</h3>
            <p className="text-muted-foreground mb-4">
              All stages have been completed. View your production history to see the results.
            </p>
            <Button onClick={() => navigate({ to: '/production-cycles' })}>
              View Production History
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
