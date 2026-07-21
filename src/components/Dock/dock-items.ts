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

export type DockAction = 'settings' | 'contact';

export type DockItem = {
  id: string;
  icon: LucideIcon;
  labelKey: string; // key in the `Dock` i18n namespace
  href?: string; // navigation target (mutually exclusive with action)
  action?: DockAction; // stub trigger, wired in later F2 tasks
};

export const DOCK_ITEMS: DockItem[] = [
  {id: 'home', icon: Home, labelKey: 'home', href: '/'},
  {id: 'about', icon: User, labelKey: 'about', href: '/eu'},
  {id: 'cv', icon: FileText, labelKey: 'cv', href: '/cv'},
  {id: 'publications', icon: PenLine, labelKey: 'publications', href: '/publicacoes'},
  {id: 'football', icon: Volleyball, labelKey: 'football', href: '/futebol'},
  {id: 'travel', icon: Plane, labelKey: 'travel', href: '/viagens'},
  {id: 'books', icon: BookOpen, labelKey: 'books', href: '/livros'},
  {id: 'games', icon: Gamepad2, labelKey: 'games', href: '/videojogos'},
  {id: 'settings', icon: Settings, labelKey: 'settings', action: 'settings'},
  {id: 'contact', icon: Mail, labelKey: 'contact', action: 'contact'}
];
