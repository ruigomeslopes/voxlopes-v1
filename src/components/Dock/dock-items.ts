import {
  BookOpen,
  FileText,
  Gamepad2,
  Home,
  Mail,
  PenLine,
  Plane,
  Settings,
  User,
  Volleyball,
  type LucideIcon
} from 'lucide-react';
import {CATEGORIES, CATEGORY_META, type Category} from '@/sanity/category';

export type DockAction = 'settings' | 'contact';

export type DockItem = {
  id: string;
  icon: LucideIcon;
  labelKey: string; // key in the `Dock` i18n namespace
  href?: string; // navigation target (mutually exclusive with action)
  action?: DockAction; // stub trigger, wired in later F2 tasks
  category?: Category; // set only for the 4 "world" items; drives Dock icon colour
};

/** Joins a Dock item to its world via the shared `labelKey` (both namespaces
 * reuse the same `Dock` i18n keys for a category's label) — avoids a second,
 * hand-rolled id→category table drifting from `CATEGORY_META`. */
function categoryForLabelKey(labelKey: string): Category | undefined {
  return CATEGORIES.find((c) => CATEGORY_META[c].labelKey === labelKey);
}

export const DOCK_ITEMS: DockItem[] = [
  {id: 'home', icon: Home, labelKey: 'home', href: '/'},
  {id: 'about', icon: User, labelKey: 'about', href: '/eu'},
  {id: 'cv', icon: FileText, labelKey: 'cv', href: '/cv'},
  {id: 'publications', icon: PenLine, labelKey: 'publications', href: '/publicacoes'},
  {
    id: 'books',
    icon: BookOpen,
    labelKey: 'books',
    href: '/livros',
    category: categoryForLabelKey('books')
  },
  {
    id: 'games',
    icon: Gamepad2,
    labelKey: 'games',
    href: '/videojogos',
    category: categoryForLabelKey('games')
  },
  {
    id: 'football',
    icon: Volleyball,
    labelKey: 'football',
    href: '/futebol',
    category: categoryForLabelKey('football')
  },
  {
    id: 'travel',
    icon: Plane,
    labelKey: 'travel',
    href: '/viagens',
    category: categoryForLabelKey('travel')
  },
  {id: 'settings', icon: Settings, labelKey: 'settings', action: 'settings'},
  {id: 'contact', icon: Mail, labelKey: 'contact', action: 'contact'}
];
