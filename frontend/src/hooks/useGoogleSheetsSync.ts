import { useActor } from './useActor';
import { toast } from 'sonner';
import type { BiomassSourcing, BiocharProductionCycle } from '@/backend';

async function appendToSheet(
  spreadsheetId: string,
  accessToken: string,
  sheetRange: string,
  values: (string | number)[]
): Promise<void> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(sheetRange)}:append?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [values],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Google Sheets API error (${response.status}): ${errorBody}`);
  }
}

function extractAccessToken(apiCredentials: string): string {
  const trimmed = apiCredentials.trim();
  // If it looks like a JSON object, try to extract access_token field
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.access_token) return parsed.access_token;
      if (parsed.token) return parsed.token;
    } catch {
      // fall through
    }
  }
  // Otherwise treat the whole string as a bearer token
  return trimmed;
}

export function useGoogleSheetsSync() {
  const { actor } = useActor();

  const syncBiomassSourcing = async (record: BiomassSourcing): Promise<void> => {
    if (!actor) return;

    let config: { spreadsheetId: string; apiCredentials: string } | null = null;
    try {
      config = await actor.getGoogleSheetsConfig();
    } catch {
      // Not an admin or config not available — skip silently
      return;
    }

    if (!config || !config.spreadsheetId || !config.apiCredentials) {
      toast.warning('Google Sheets not configured. Record saved locally only.', {
        description: 'Go to Settings to configure Google Sheets sync.',
      });
      return;
    }

    const accessToken = extractAccessToken(config.apiCredentials);
    const consentStatus = record.consentSignature ? 'Signed' : 'Not provided';
    const timestamp = new Date(Number(record.timestamp) / 1_000_000).toISOString();

    const rowValues: (string | number)[] = [
      record.farmerName,
      record.farmerContact,
      record.geolocation,
      record.acres,
      consentStatus,
      timestamp,
    ];

    try {
      await appendToSheet(config.spreadsheetId, accessToken, 'BiomassSourcing!A:F', rowValues);
      toast.success('Record synced to Google Sheets', {
        description: 'Biomass sourcing data appended to BiomassSourcing sheet.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      toast.error('Google Sheets sync failed', {
        description: message,
      });
    }
  };

  const syncProductionCycle = async (cycle: BiocharProductionCycle): Promise<void> => {
    if (!actor) return;

    let config: { spreadsheetId: string; apiCredentials: string } | null = null;
    try {
      config = await actor.getGoogleSheetsConfig();
    } catch {
      // Not an admin or config not available — skip silently
      return;
    }

    if (!config || !config.spreadsheetId || !config.apiCredentials) {
      toast.warning('Google Sheets not configured. Record saved locally only.', {
        description: 'Go to Settings to configure Google Sheets sync.',
      });
      return;
    }

    const accessToken = extractAccessToken(config.apiCredentials);

    // Calculate biochar weight: weight after ash removal minus machine empty weight
    const machineEmptyWeight = cycle.weightMeasurements[0]?.weight ?? 0;
    const weightAfterAsh = cycle.biocharAshMeasurements[0]?.weight ?? 0;
    const biocharWeightProduced = Math.max(0, weightAfterAsh - machineEmptyWeight);

    const mixingDate = cycle.biocharAshMeasurements[0]
      ? new Date(Number(cycle.completionTimestamp) / 1_000_000).toISOString()
      : new Date(Number(cycle.completionTimestamp) / 1_000_000).toISOString();

    const timestamp = new Date(Number(cycle.completionTimestamp) / 1_000_000).toISOString();

    const rowValues: (string | number)[] = [
      cycle.id,
      biocharWeightProduced,
      cycle.moistureMeterReadings.length,
      cycle.temperatureReadings.length,
      mixingDate,
      timestamp,
    ];

    try {
      await appendToSheet(config.spreadsheetId, accessToken, 'ProductionCycles!A:F', rowValues);
      toast.success('Production cycle synced to Google Sheets', {
        description: 'Cycle data appended to ProductionCycles sheet.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      toast.error('Google Sheets sync failed', {
        description: message,
      });
    }
  };

  return { syncBiomassSourcing, syncProductionCycle };
}
