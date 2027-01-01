import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// On a phone the token is kept in the system keystore. The web build is only for
// development: there the token lives in memory and is lost when the page reloads.
const KEY = 'session-token';
const inMemory = Platform.OS === 'web';
let memoryToken: string | null = null;

export async function loadToken(): Promise<string | null> {
  return inMemory ? memoryToken : SecureStore.getItemAsync(KEY);
}

export async function saveToken(token: string): Promise<void> {
  if (inMemory) memoryToken = token;
  else await SecureStore.setItemAsync(KEY, token);
}

export async function clearToken(): Promise<void> {
  if (inMemory) memoryToken = null;
  else await SecureStore.deleteItemAsync(KEY);
}
