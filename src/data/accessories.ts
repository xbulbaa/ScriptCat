import { CatAccessoryCategory, CatAccessoryItem } from '../types';

export const CATEGORY_LABELS: Record<CatAccessoryCategory, string> = {
  hat: 'Czapka',
  socks: 'Skarpetki',
  coat: 'Płaszczyk',
};

export const CATEGORY_PLURAL_LABELS: Record<CatAccessoryCategory, string> = {
  hat: 'Czapki',
  socks: 'Skarpetki',
  coat: 'Płaszczyki',
};

export const CAT_ACCESSORIES: CatAccessoryItem[] = [
  // CZAPKI (Hats)
  {
    id: 'hat-santa',
    category: 'hat',
    name: 'Czapka Mikołaja',
    description: 'Ciepła, czerwona czapka z puszystym białym futerkiem i pomponem.',
    cost: 60,
    primaryColor: '#c93838',
    secondaryColor: '#f1f2f5',
  },
  {
    id: 'hat-grey-beanie',
    category: 'hat',
    name: 'Szara czapka wełniana',
    description: 'Klasyczna grafitowa czapka idealnie dopasowana do futerka kotka.',
    cost: 50,
    primaryColor: '#565c6b',
    secondaryColor: '#bfc5d2',
  },
  {
    id: 'hat-ushanka',
    category: 'hat',
    name: 'Zimowa uszatka',
    description: 'Puszysta czapka z nausznikami ze srebrzystego futerka.',
    cost: 110,
    primaryColor: '#3d424f',
    secondaryColor: '#dde1ea',
  },

  // SKARPETKI (Socks)
  {
    id: 'socks-festive',
    category: 'socks',
    name: 'Świąteczne skarpetki',
    description: 'Czerwono-białe prążkowane skarpetki na wszystkie cztery łapki.',
    cost: 45,
    primaryColor: '#c93838',
    secondaryColor: '#f2f3f5',
  },
  {
    id: 'socks-grey',
    category: 'socks',
    name: 'Szare wełniane skarpetki',
    description: 'Miękkie, grube skarpetki dziergane w odcieniach popielu.',
    cost: 40,
    primaryColor: '#666d7c',
    secondaryColor: '#d9dde6',
  },
  {
    id: 'socks-gold',
    category: 'socks',
    name: 'Gwiazdkowe skarpetki',
    description: 'Ciemnografitowe skarpetki z ciepłym złotym mankietem i gwiazdką.',
    cost: 90,
    primaryColor: '#2f3441',
    secondaryColor: '#f0b849',
  },

  // PŁASZCZYKI (Coats)
  {
    id: 'coat-crimson',
    category: 'coat',
    name: 'Świąteczny płaszczyk',
    description: 'Czerwony zimowy płaszczyk z białym kołnierzykiem i guziczkiem.',
    cost: 85,
    primaryColor: '#b93138',
    secondaryColor: '#f1f2f5',
  },
  {
    id: 'coat-slate',
    category: 'coat',
    name: 'Szary płaszczyk z futerkiem',
    description: 'Elegancki popielaty płaszczyk z miękkim srebrnym obszyciem.',
    cost: 80,
    primaryColor: '#4f5666',
    secondaryColor: '#d8dce6',
  },
  {
    id: 'coat-pine',
    category: 'coat',
    name: 'Leśny płaszczyk',
    description: 'Ciemnozielony świąteczny płaszczyk ze złotą zapinką przy szyi.',
    cost: 120,
    primaryColor: '#2f5a47',
    secondaryColor: '#e8b954',
  },
];

export function getAccessoryById(id: string | null): CatAccessoryItem | null {
  if (!id) return null;
  return CAT_ACCESSORIES.find((a) => a.id === id) ?? null;
}
