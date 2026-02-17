
import { User, UserRole, Part } from './types';

export const USERS: User[] = [
  { id: '1', username: 'carparts1', name: 'Sotuvchi', role: UserRole.SELLER },
  { id: '2', username: 'carparts2', name: 'Muhammadsodiq', role: UserRole.PARTNER, sharePercent: 50 },
  { id: '3', username: 'carparts3', name: 'Muhiddin', role: UserRole.PARTNER, sharePercent: 50 },
];

export const CATEGORIES = [
  'Motor',
  'Tormoz tizimi',
  'Hodovoy',
  'Elektronika',
  'Kuzov',
  'Moylar',
  'Filtrlar'
];

export const INITIAL_PARTS: Part[] = [];
