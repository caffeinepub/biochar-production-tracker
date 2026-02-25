import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MoistureMeterReading, WeightMeasurement, TemperatureReading, BiocharAshMeasurement } from '@/backend';

interface ProductionCycleState {
  moistureMeterReadings: MoistureMeterReading[] | null;
  weightMeasurements: WeightMeasurement[] | null;
  temperatureReadings: TemperatureReading[] | null;
  biocharAshMeasurements: BiocharAshMeasurement[] | null;
  allStepsCompleted: boolean;
}

interface ProductionCycleStore extends ProductionCycleState {
  saveMoistureReadings: (readings: MoistureMeterReading[]) => void;
  saveWeightMeasurements: (measurements: WeightMeasurement[]) => void;
  saveTemperatureReadings: (readings: TemperatureReading[]) => void;
  saveBiocharAshMeasurements: (measurements: BiocharAshMeasurement[]) => void;
  resetCycle: () => void;
}

const initialState: ProductionCycleState = {
  moistureMeterReadings: null,
  weightMeasurements: null,
  temperatureReadings: null,
  biocharAshMeasurements: null,
  allStepsCompleted: false,
};

const useProductionCycleStore = create<ProductionCycleStore>()(
  persist(
    (set) => ({
      ...initialState,
      saveMoistureReadings: (readings) =>
        set({ moistureMeterReadings: readings }),
      saveWeightMeasurements: (measurements) =>
        set({ weightMeasurements: measurements }),
      saveTemperatureReadings: (readings) =>
        set({ temperatureReadings: readings }),
      saveBiocharAshMeasurements: (measurements) =>
        set({ biocharAshMeasurements: measurements }),
      resetCycle: () => set(initialState),
    }),
    {
      name: 'production-cycle-storage',
    }
  )
);

export function useProductionCycle() {
  const store = useProductionCycleStore();

  const isStepCompleted = (step: string): boolean => {
    switch (step) {
      case 'moisture':
        return store.moistureMeterReadings !== null && store.moistureMeterReadings.length === 20;
      case 'weights':
        return store.weightMeasurements !== null && store.weightMeasurements.length === 3;
      case 'temperature':
        return store.temperatureReadings !== null && store.temperatureReadings.length > 0;
      case 'biochar':
        return store.biocharAshMeasurements !== null && store.biocharAshMeasurements.length === 2;
      case 'mixing':
        return store.allStepsCompleted;
      default:
        return false;
    }
  };

  const canAccessStep = (step: string): boolean => {
    switch (step) {
      case 'moisture':
        return true;
      case 'weights':
        return isStepCompleted('moisture');
      case 'temperature':
        return isStepCompleted('weights');
      case 'biochar':
        return isStepCompleted('temperature');
      case 'mixing':
        return isStepCompleted('biochar');
      default:
        return false;
    }
  };

  return {
    cycleState: store,
    isStepCompleted,
    canAccessStep,
    saveMoistureReadings: store.saveMoistureReadings,
    saveWeightMeasurements: store.saveWeightMeasurements,
    saveTemperatureReadings: store.saveTemperatureReadings,
    saveBiocharAshMeasurements: store.saveBiocharAshMeasurements,
    resetCycle: store.resetCycle,
  };
}
