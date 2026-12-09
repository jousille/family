import { UsersRound, HeartPulse, CalendarDays, Gift, BookOpen, ShoppingBasket, FolderClosed, Plane, CarFront } from 'lucide-react';
export const modules = [
  { id: 'family', label: 'Моя семья', icon: UsersRound, description: 'Близкие и питомцы' },
  { id: 'health', label: 'Здоровье', icon: HeartPulse, description: 'Здоровье и аптечка' },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays, description: 'Семейное расписание' },
  { id: 'celebrations', label: 'Праздники и подарки', icon: Gift, description: 'Праздники и идеи' },
  { id: 'recipes', label: 'Рецепты', icon: BookOpen, description: 'Семейная кулинарная книга' },
  { id: 'shopping', label: 'Списки покупок', icon: ShoppingBasket, description: 'Покупки для дома' },
  { id: 'documents', label: 'Документы', icon: FolderClosed, description: 'Важное под рукой' },
  { id: 'trips', label: 'Поездки', icon: Plane, description: 'Планы и путешествия' },
  { id: 'vehicles', label: 'Автомобили', icon: CarFront, description: 'Паспорт и расходы' },
] as const;
export type ModuleId = (typeof modules)[number]['id'];
