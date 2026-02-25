import { useNavigate } from '@tanstack/react-router';
import { Plus, MapPin, Phone, User, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useBiomassSourcingRecords } from '@/hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';

export default function BiomassSourcingListPage() {
  const navigate = useNavigate();
  const { data: records, isLoading } = useBiomassSourcingRecords();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Biomass Sourcing Records</h1>
          <p className="text-muted-foreground mt-1">Manage farmer information and biomass collection data</p>
        </div>
        <Button onClick={() => navigate({ to: '/biomass-sourcing/new' })} size="lg" className="gap-2">
          <Plus className="w-5 h-5" />
          New Record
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
                <Skeleton className="h-4 w-2/3 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : records && records.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {records.map((record) => (
            <Card key={record.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-xl flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    {record.farmerName}
                  </CardTitle>
                  {record.consentSignature && (
                    <Badge variant="outline" className="bg-primary/10">
                      Consent Signed
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{record.farmerContact}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{record.geolocation}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="text-sm">
                    <span className="font-semibold text-foreground">{record.acres}</span>
                    <span className="text-muted-foreground"> acres</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {new Date(Number(record.timestamp) / 1000000).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No biomass sourcing records yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Start by creating your first biomass sourcing record with farmer details and location information
            </p>
            <Button onClick={() => navigate({ to: '/biomass-sourcing/new' })} className="gap-2">
              <Plus className="w-4 h-4" />
              Create First Record
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
