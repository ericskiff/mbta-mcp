// MBTA JSON:API response types

export interface MBTAResponse<T> {
  data: T[];
  included?: MBTAIncluded[];
  jsonapi: { version: string };
}

export interface MBTASchedule {
  type: "schedule";
  id: string;
  attributes: {
    arrival_time: string | null;
    departure_time: string | null;
    direction_id: 0 | 1;
    stop_sequence: number;
  };
  relationships: {
    trip: { data: { id: string; type: "trip" } };
    stop: { data: { id: string; type: "stop" } };
    route: { data: { id: string; type: "route" } };
  };
}

export interface MBTAPrediction {
  type: "prediction";
  id: string;
  attributes: {
    arrival_time: string | null;
    departure_time: string | null;
    direction_id: 0 | 1;
    schedule_relationship: string | null;
    status: string | null;
  };
  relationships: {
    trip: { data: { id: string; type: "trip" } };
    stop: { data: { id: string; type: "stop" } };
    route: { data: { id: string; type: "route" } };
    vehicle?: { data: { id: string; type: "vehicle" } | null };
  };
}

export interface MBTATrip {
  type: "trip";
  id: string;
  attributes: {
    name: string; // Train number
    headsign: string; // Destination
    direction_id: 0 | 1;
  };
}

export interface MBTAStop {
  type: "stop";
  id: string;
  attributes: {
    name: string;
    platform_name: string | null;
  };
}

export type MBTAIncluded = MBTATrip | MBTAStop;

// Processed output types
export interface TrainDeparture {
  trainNumber: string;
  destination: string;
  scheduledDeparture: string;
  predictedDeparture: string | null;
  status: string;
  track: string | null;
  isDelayed: boolean;
  delayMinutes: number | null;
}
