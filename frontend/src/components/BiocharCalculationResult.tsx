import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Flame, CheckCircle2 } from 'lucide-react';

interface BiocharCalculationResultProps {
  biocharWeight: number;
  onContinue: () => void;
}

export default function BiocharCalculationResult({ biocharWeight, onContinue }: BiocharCalculationResultProps) {
  return (
    <Card className="border-primary">
      <CardHeader className="text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Flame className="w-10 h-10 text-primary" />
        </div>
        <CardTitle className="text-3xl">Biochar Production Complete!</CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-6">
        <div className="bg-primary/5 rounded-xl p-8 border-2 border-primary/20">
          <p className="text-lg text-muted-foreground mb-2">Total Biochar Produced</p>
          <p className="text-5xl font-bold text-primary">{biocharWeight.toFixed(2)} kg</p>
        </div>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="w-4 h-4 text-primary" />
          <span>Calculation: Weight after ash removal - Machine empty weight</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onContinue} className="w-full" size="lg">
          Continue to Final Step
        </Button>
      </CardFooter>
    </Card>
  );
}
