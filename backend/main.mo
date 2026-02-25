import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";


import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";


actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type BiomassSourcing = {
    id : Text;
    farmerName : Text;
    farmerContact : Text;
    geolocation : Text;
    acres : Float;
    consentSignature : ?Storage.ExternalBlob;
    timestamp : Time.Time;
  };

  type MoistureMeterReading = {
    image : Storage.ExternalBlob;
    reading : Float;
  };

  type WeightMeasurement = {
    image : Storage.ExternalBlob;
    weight : Float;
  };

  type TemperatureReading = {
    image : Storage.ExternalBlob;
    reading : Float;
    timestamp : Time.Time;
  };

  type BiocharAshMeasurement = {
    image : Storage.ExternalBlob;
    weight : Float;
  };

  type MixingBiocharManure = {
    photo : Storage.ExternalBlob;
    video : Storage.ExternalBlob;
    finalWeight : Float;
  };

  type BiocharProductionCycle = {
    id : Text;
    biomassSourcing : BiomassSourcing;
    moistureMeterReadings : [MoistureMeterReading];
    weightMeasurements : [WeightMeasurement];
    temperatureReadings : [TemperatureReading];
    biocharAshMeasurements : [BiocharAshMeasurement];
    mixingBiocharManure : MixingBiocharManure;
    completionTimestamp : Time.Time;
  };

  module BiocharProductionCycle {
    public func compare(cycle1 : BiocharProductionCycle, cycle2 : BiocharProductionCycle) : Order.Order {
      Text.compare(cycle1.id, cycle2.id);
    };
  };

  let biomassSourcingRecords = Map.empty<Text, BiomassSourcing>();
  let biocharProductionCycles = Map.empty<Text, BiocharProductionCycle>();

  type GoogleSheetsConfig = {
    spreadsheetId : Text;
    apiCredentials : Text;
  };

  var persistentGoogleSheetsConfig : ?GoogleSheetsConfig = null;

  public shared ({ caller }) func updateGoogleSheetsConfig(spreadsheetId : Text, apiCredentials : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update Google Sheets configuration");
    };
    persistentGoogleSheetsConfig := ?{
      spreadsheetId;
      apiCredentials;
    };
  };

  public query ({ caller }) func getGoogleSheetsConfig() : async ?GoogleSheetsConfig {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view Google Sheets configuration");
    };
    persistentGoogleSheetsConfig;
  };

  public shared ({ caller }) func createBiomassSourcing(
    id : Text,
    farmerName : Text,
    farmerContact : Text,
    geolocation : Text,
    acres : Float,
    consentSignature : ?Storage.ExternalBlob,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create biomass sourcing records");
    };
    let record : BiomassSourcing = {
      id;
      farmerName;
      farmerContact;
      geolocation;
      acres;
      consentSignature;
      timestamp = Time.now();
    };

    biomassSourcingRecords.add(id, record);
  };

  public query ({ caller }) func getBiomassSourcingRecords() : async [BiomassSourcing] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view biomass sourcing records");
    };
    biomassSourcingRecords.values().toArray();
  };

  public shared ({ caller }) func createBiocharProductionCycle(
    id : Text,
    biomassSourcing : BiomassSourcing,
    moistureMeterReadings : [MoistureMeterReading],
    weightMeasurements : [WeightMeasurement],
    temperatureReadings : [TemperatureReading],
    biocharAshMeasurements : [BiocharAshMeasurement],
    mixingBiocharManure : MixingBiocharManure,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create biochar production cycles");
    };
    if (biocharProductionCycles.containsKey(id)) {
      Runtime.trap("Biochar production cycle already exists.");
    };

    let cycle : BiocharProductionCycle = {
      id;
      biomassSourcing;
      moistureMeterReadings;
      weightMeasurements;
      temperatureReadings;
      biocharAshMeasurements;
      mixingBiocharManure;
      completionTimestamp = Time.now();
    };

    biocharProductionCycles.add(id, cycle);
  };

  public query ({ caller }) func getBiocharProductionCycles() : async [BiocharProductionCycle] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view biochar production cycles");
    };
    biocharProductionCycles.values().toArray();
  };

  public query ({ caller }) func getBiocharProductionCycle(id : Text) : async ?BiocharProductionCycle {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view biochar production cycles");
    };
    biocharProductionCycles.get(id);
  };

  public query ({ caller }) func getBiomassSourcingRecord(id : Text) : async ?BiomassSourcing {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view biomass sourcing records");
    };
    biomassSourcingRecords.get(id);
  };
};
