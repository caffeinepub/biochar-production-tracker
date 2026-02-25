import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Settings, CheckCircle2, ExternalLink, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useGetGoogleSheetsConfig, useUpdateGoogleSheetsConfig } from '@/hooks/useQueries';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { data: config, isLoading } = useGetGoogleSheetsConfig();
  const updateConfig = useUpdateGoogleSheetsConfig();

  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [apiCredentials, setApiCredentials] = useState('');

  useEffect(() => {
    if (config) {
      setSpreadsheetId(config.spreadsheetId || '');
      setApiCredentials(config.apiCredentials || '');
    }
  }, [config]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!spreadsheetId.trim()) {
      toast.error('Please enter a Spreadsheet ID');
      return;
    }
    if (!apiCredentials.trim()) {
      toast.error('Please enter API credentials');
      return;
    }

    try {
      await updateConfig.mutateAsync({
        spreadsheetId: spreadsheetId.trim(),
        apiCredentials: apiCredentials.trim(),
      });
      toast.success('Google Sheets configuration saved', {
        description: 'New records will now be synced to your spreadsheet.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      toast.error('Failed to save configuration', { description: message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Settings className="w-8 h-8 text-primary" />
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">Configure integrations and app preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current text-[#0F9D58]" xmlns="http://www.w3.org/2000/svg">
              <path d="M19.5 3h-15A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zm-1.5 15H6V6h12v12z" />
              <path d="M8 9h8v1.5H8zm0 3h8v1.5H8zm0 3h5v1.5H8z" />
            </svg>
            Google Sheets Sync
          </CardTitle>
          <CardDescription>
            Automatically append new records to a Google Sheets spreadsheet whenever a Biomass Sourcing record or Production Cycle is created.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSave}>
          <CardContent className="space-y-6">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Setup Instructions</AlertTitle>
              <AlertDescription className="space-y-2 text-sm">
                <p>To enable sync, you need:</p>
                <ol className="list-decimal list-inside space-y-1 ml-1">
                  <li>A Google Sheets spreadsheet with two tabs named <strong>BiomassSourcing</strong> and <strong>ProductionCycles</strong></li>
                  <li>A Google OAuth2 access token or API key with Sheets write access</li>
                  <li>The Spreadsheet ID from the URL: <code className="bg-muted px-1 rounded text-xs">docs.google.com/spreadsheets/d/<strong>[ID]</strong>/edit</code></li>
                </ol>
                <a
                  href="https://developers.google.com/sheets/api/guides/authorizing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline mt-1"
                >
                  Google Sheets API docs <ExternalLink className="w-3 h-3" />
                </a>
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="spreadsheetId">
                Spreadsheet ID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="spreadsheetId"
                value={spreadsheetId}
                onChange={(e) => setSpreadsheetId(e.target.value)}
                placeholder="e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Found in the spreadsheet URL between <code>/d/</code> and <code>/edit</code>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiCredentials">
                API Credentials (Bearer Token) <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="apiCredentials"
                value={apiCredentials}
                onChange={(e) => setApiCredentials(e.target.value)}
                placeholder='Paste your OAuth2 access token or JSON with "access_token" field'
                rows={5}
                disabled={isLoading}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Paste a valid OAuth2 access token string, or a JSON object containing an <code>access_token</code> field.
              </p>
            </div>

            {config && config.spreadsheetId && (
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="w-4 h-4" />
                <span>Google Sheets sync is currently configured</span>
              </div>
            )}
          </CardContent>

          <CardFooter>
            <Button
              type="submit"
              disabled={updateConfig.isPending || isLoading}
              className="w-full"
            >
              {updateConfig.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Configuration'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
