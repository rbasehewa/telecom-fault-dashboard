export interface Site {
  id: number;
  name: string;
  region: 'North' | 'South' | 'East' | 'West';
  type: 'Fibre' | '5G';
}

export interface Fault {
  id: number;
  siteId: number;
  description: string;
  severity: 'Low' | 'Major' | 'Critical';
  openedOn: string;
  closedOn?: string;
}

export interface Technician {
  id: number;
  name: string;
  contact: string;
}