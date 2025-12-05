import AsyncStorage from "@react-native-async-storage/async-storage";

const EMERGENCY_CONTACTS_KEY = "@safeher_emergency_contacts";
const LOCATION_KEY = "@safeher_last_location";

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export async function getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
  try {
    const data = await AsyncStorage.getItem(`${EMERGENCY_CONTACTS_KEY}_${userId}`);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting emergency contacts:", error);
    return [];
  }
}

export async function saveEmergencyContact(userId: string, contact: Omit<EmergencyContact, "id">): Promise<EmergencyContact> {
  try {
    const contacts = await getEmergencyContacts(userId);
    const newContact: EmergencyContact = {
      ...contact,
      id: Date.now().toString(),
    };
    contacts.push(newContact);
    await AsyncStorage.setItem(`${EMERGENCY_CONTACTS_KEY}_${userId}`, JSON.stringify(contacts));
    return newContact;
  } catch (error) {
    console.error("Error saving emergency contact:", error);
    throw error;
  }
}

export async function deleteEmergencyContact(userId: string, contactId: string): Promise<void> {
  try {
    const contacts = await getEmergencyContacts(userId);
    const filtered = contacts.filter(c => c.id !== contactId);
    await AsyncStorage.setItem(`${EMERGENCY_CONTACTS_KEY}_${userId}`, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting emergency contact:", error);
    throw error;
  }
}

export async function saveLocation(location: Location): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(location));
  } catch (error) {
    console.error("Error saving location:", error);
  }
}

export async function getLastLocation(): Promise<Location | null> {
  try {
    const data = await AsyncStorage.getItem(LOCATION_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Error getting last location:", error);
    return null;
  }
}

export async function clearAllData(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const safeherKeys = keys.filter(key => key.startsWith("@safeher_"));
    await AsyncStorage.multiRemove(safeherKeys);
  } catch (error) {
    console.error("Error clearing data:", error);
  }
}
