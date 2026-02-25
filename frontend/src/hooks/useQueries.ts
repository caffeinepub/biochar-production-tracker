import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { BiomassSourcing, BiocharProductionCycle, MoistureMeterReading, WeightMeasurement, TemperatureReading, BiocharAshMeasurement, MixingBiocharManure, GoogleSheetsConfig } from '@/backend';
import { ExternalBlob } from '@/backend';

export function useBiomassSourcingRecords() {
  const { actor, isFetching } = useActor();

  return useQuery<BiomassSourcing[]>({
    queryKey: ['biomassSourcingRecords'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBiomassSourcingRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateBiomassSourcing() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      farmerName: string;
      farmerContact: string;
      geolocation: string;
      acres: number;
      consentSignature: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createBiomassSourcing(
        data.id,
        data.farmerName,
        data.farmerContact,
        data.geolocation,
        data.acres,
        data.consentSignature
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['biomassSourcingRecords'] });
    },
  });
}

export function useBiocharProductionCycles() {
  const { actor, isFetching } = useActor();

  return useQuery<BiocharProductionCycle[]>({
    queryKey: ['biocharProductionCycles'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBiocharProductionCycles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBiocharProductionCycle(id: string) {
  const { actor, isFetching } = useActor();

  return useQuery<BiocharProductionCycle | null>({
    queryKey: ['biocharProductionCycle', id],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getBiocharProductionCycle(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useCreateBiocharProductionCycle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      biomassSourcing: BiomassSourcing;
      moistureMeterReadings: MoistureMeterReading[];
      weightMeasurements: WeightMeasurement[];
      temperatureReadings: TemperatureReading[];
      biocharAshMeasurements: BiocharAshMeasurement[];
      mixingBiocharManure: MixingBiocharManure;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createBiocharProductionCycle(
        data.id,
        data.biomassSourcing,
        data.moistureMeterReadings,
        data.weightMeasurements,
        data.temperatureReadings,
        data.biocharAshMeasurements,
        data.mixingBiocharManure
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['biocharProductionCycles'] });
    },
  });
}

export function useGetGoogleSheetsConfig() {
  const { actor, isFetching } = useActor();

  return useQuery<GoogleSheetsConfig | null>({
    queryKey: ['googleSheetsConfig'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getGoogleSheetsConfig();
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useUpdateGoogleSheetsConfig() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { spreadsheetId: string; apiCredentials: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateGoogleSheetsConfig(data.spreadsheetId, data.apiCredentials);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['googleSheetsConfig'] });
    },
  });
}
