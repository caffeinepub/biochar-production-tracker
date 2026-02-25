import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface BiocharAshMeasurement {
    weight: number;
    image: ExternalBlob;
}
export interface MoistureMeterReading {
    reading: number;
    image: ExternalBlob;
}
export interface BiomassSourcing {
    id: string;
    geolocation: string;
    acres: number;
    farmerContact: string;
    timestamp: Time;
    consentSignature?: ExternalBlob;
    farmerName: string;
}
export interface WeightMeasurement {
    weight: number;
    image: ExternalBlob;
}
export interface TemperatureReading {
    reading: number;
    timestamp: Time;
    image: ExternalBlob;
}
export interface BiocharProductionCycle {
    id: string;
    mixingBiocharManure: MixingBiocharManure;
    temperatureReadings: Array<TemperatureReading>;
    biomassSourcing: BiomassSourcing;
    biocharAshMeasurements: Array<BiocharAshMeasurement>;
    completionTimestamp: Time;
    weightMeasurements: Array<WeightMeasurement>;
    moistureMeterReadings: Array<MoistureMeterReading>;
}
export interface MixingBiocharManure {
    video: ExternalBlob;
    finalWeight: number;
    photo: ExternalBlob;
}
export interface GoogleSheetsConfig {
    spreadsheetId: string;
    apiCredentials: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBiocharProductionCycle(id: string, biomassSourcing: BiomassSourcing, moistureMeterReadings: Array<MoistureMeterReading>, weightMeasurements: Array<WeightMeasurement>, temperatureReadings: Array<TemperatureReading>, biocharAshMeasurements: Array<BiocharAshMeasurement>, mixingBiocharManure: MixingBiocharManure): Promise<void>;
    createBiomassSourcing(id: string, farmerName: string, farmerContact: string, geolocation: string, acres: number, consentSignature: ExternalBlob | null): Promise<void>;
    getBiocharProductionCycle(id: string): Promise<BiocharProductionCycle | null>;
    getBiocharProductionCycles(): Promise<Array<BiocharProductionCycle>>;
    getBiomassSourcingRecord(id: string): Promise<BiomassSourcing | null>;
    getBiomassSourcingRecords(): Promise<Array<BiomassSourcing>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getGoogleSheetsConfig(): Promise<GoogleSheetsConfig | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateGoogleSheetsConfig(spreadsheetId: string, apiCredentials: string): Promise<void>;
}
