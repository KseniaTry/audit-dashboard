import { RiskLevels, Statuses, Variants } from './types';

export const RISK_LEVELS: RiskLevels[] = ['low', 'medium', 'high'];
export const STATUSES: Statuses[] = ['open', 'overdue', 'closed', 'removed'];
export const DEPARTMENTS: string[] = [
  'IT-отдел',
  'АХО',
  'Группа регистрации',
  'Департамент изъятого имущества',
  'Департамент казначейства',
  'Департамент мониторинга рисков',
  'Маркетинг и PR-служба',
  'Отдел взыскания задолженности',
  'Отдел кадрового учета и подбора персонала (HR)',
  'Отдел клиентского сервиса и контроля качества',
  'Отдел логистики и оценки имущества',
  'Отдел страхования',
  'Служба внутреннего аудита',
  'Служба комплаенс-контроля',
  'Сопровождение сделок',
  'Управление безопасности',
  'Управление бухгалтерского учета и отчетности',
  'Управление продаж и партнерских программ',
  'Управление риск-менеджмента',
  'Управление фондирования и связей с инвесторами',
  'Финансово-аналитический департамент',
  'Юридический департамент',
].sort();
export const PERSONS: string[] = [
  'Васильев Н.О.',
  'Григорьев Д.А.',
  'Дмитриева М.В.',
  'Иванов И.И.',
  'Козлов В.П.',
  'Кузнецов Е.В.',
  'Морозов К.Э.',
  'Павлова Е.Д.',
  'Петрова А.В.',
  'Сидоров С.С.',
  'Смирнов Ю.Б.',
  'Тихонов И.А.',
  'Федоров А.М.',
  'Яковлев С.Н.',
  'Алексеева О.В.',
  'Белов Р.С.',
  'Волкова Т.М.',
  'Голубев А.П.',
  'Егорова Н.И.',
  'Зайцев Д.В.',
  'Киселева М.А.',
  'Лебедев П.Г.',
  'Макарова Е.С.',
  'Новиков В.А.',
  'Орлова К.Д.',
  'Попов С.М.',
  'Романова И.В.',
  'Соколов А.Н.',
  'Тарасова Л.Ю.',
  'Чернов О.Б.',
].sort();

// pagination
export const ITEMS_PER_PAGE = 10;
export const PAGINATION_STUB = '...';
export const DEFAULT_PAGE = 1;

// цвета (унифицировано для всего проекта) 
export const STATUS_VARIANTS: Record<Statuses, Variants> = {
  open: 'warning',
  closed: 'success',
  removed: 'neutral',
  overdue: 'danger',
};

export const RISK_VARIANTS: Record<RiskLevels, Variants> = {
  low: 'success',
  medium: 'warning',
  high: 'danger',
};

export const VARIANT_STYLES: Record<Variants, {
  badge: string;      // для Card и Table (bg-warning/10 text-warning)
  pill: string;       // для Analytics с рамкой (text-warning bg-warning/30 border-warning)
  modalBadge: string; // для плашки статуса в IssueModal (с рамкой border-warning и т.д.)
  text: string;       // для цифр в ManagementReport (text-warning, text-success...)
  dot: string;        // для точек рисков и прогресс-баров (bg-warning, bg-success...)
  hex: string;        // для диаграмм в exportToPptx ('cba135', '166534'...)
}> = {
  warning: {
    badge: 'bg-warning/10 text-warning',
    pill: 'text-warning bg-warning/30 border-warning',
    modalBadge: 'bg-warning/10 text-warning border border-warning',
    text: 'text-warning',
    dot: 'bg-warning',
    hex: 'cba135',
  },
  danger: {
    badge: 'bg-danger/10 text-danger',
    pill: 'text-danger bg-danger/30 border-danger',
    modalBadge: 'bg-danger/10 text-danger border border-danger',
    text: 'text-danger',
    dot: 'bg-danger',
    hex: 'b91c1c',
  },
  success: {
    badge: 'bg-success/10 text-success',
    pill: 'text-success bg-success/30 border-success',
    modalBadge: 'bg-success/10 text-success border border-success',
    text: 'text-success',
    dot: 'bg-success',
    hex: '166534',
  },
  neutral: {
    badge: 'bg-neutral/10 text-neutral',
    pill: 'text-neutral bg-neutral/30 border-neutral',
    modalBadge: 'bg-neutral/10 text-neutral border border-neutral',
    text: 'text-text-main', // для removed в ManagementReport
    dot: 'bg-neutral',
    hex: '6b7280',
  },
};
