import { useNavigate } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Sprout, Factory, History } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold text-foreground">Biochar Production Tracker</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Manage biomass sourcing and track complete biochar production cycles from moisture readings to final mixing
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
          <CardHeader>
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
              <Sprout className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Biomass Sourcing</CardTitle>
            <CardDescription className="text-base">
              Record farmer details, geolocation, acreage, and consent signatures for biomass collection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => navigate({ to: '/biomass-sourcing' })}
              className="w-full"
              size="lg"
            >
              Manage Biomass Records
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
          <CardHeader>
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
              <Factory className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Biochar Production</CardTitle>
            <CardDescription className="text-base">
              Complete 5-stage production cycle: moisture readings, weight measurements, temperature monitoring, and mixing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => navigate({ to: '/biochar-production' })}
              className="w-full"
              size="lg"
            >
              Start Production Cycle
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
              <History className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-xl">Production History</CardTitle>
              <CardDescription>View all completed biochar production cycles</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => navigate({ to: '/production-cycles' })}
            variant="outline"
            className="w-full"
          >
            View Production History
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
