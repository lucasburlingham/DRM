export interface NextOfKin {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export interface WillLegal {
  willExists: 'yes' | 'no' | 'unknown';
  documentLocation: string;
  executorName: string;
  executorPhone: string;
  poaName: string;
  poaPhone: string;
  attorneyName: string;
  attorneyPhone: string;
  funeralPreferences: string;
  dnrStatus: 'yes' | 'no' | 'unknown';
  notes: string;
}

export interface Technology {
  wifiSsid: string;
  wifiPassword: string;
  routerLocation: string;
  deviceNotes: string;
  techContactName: string;
  techContactPhone: string;
}

export interface HomeSafety {
  keyLocation: string;
  pets: string;
  hasAlarmCode: boolean;
  mobilityNotes: string;
  accessibilityNotes: string;
}

export interface ChurchCare {
  visitationPreferences: string;
  prayerRequests: string;
}

export interface CongregantsDecrypted {
  id: string;
  createdAt: string;
  updatedAt: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  dateOfBirth?: string;
  address?: string;
  phone?: string;
  altPhone?: string;
  email?: string;
  preferredContact?: string;
  memberStatus?: string;
  nextOfKin?: NextOfKin;
  willLegal?: WillLegal;
  technology?: Technology;
  homeSafety?: HomeSafety;
  churchCare?: ChurchCare;
  notes?: string;
}
