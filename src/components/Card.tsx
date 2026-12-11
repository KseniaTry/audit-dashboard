import { Issue } from '../types';
import { useTranslation } from 'react-i18next';
import Button from './ui/Button';
import { Variants } from '../types';
import { twMerge } from 'tailwind-merge';
import Edit from './icons/Edit';
import { format, parseISO } from 'date-fns';
import Delete from './icons/Delete';

interface CardsData {
  issue: Issue;
  onIssueClick: (id: string | null) => void;
  onDeleteClick: (id: string | null) => void;
  isMobile: boolean;
}

const Card = ({ issue, onIssueClick, onDeleteClick, isMobile }: CardsData) => {
  const { t } = useTranslation();

  const cardsClass = `group 
            grid grid-cols-4 gap-[10px] text-[10px] p-[15px] w-full mx-auto bg-[#FFFFFF] 
            border border-border-warm shadow-sm break-words border-l-4 border-l-accent
            md:hover:bg-table-header/5
            md:grid-cols-[40px_120px_90px_90px_180px_180px_110px_100px_120px_120px_100px_100px] 
            md:gap-2 md:w-max md:p-4 md:m-0 md:break-words
            md:text-xs md:text-gray-700 md:bg-card-bg
            md:rounded-none md:shadow-none md:border-l-accent
            md:border-r-0 md:border-t md:border-b md:border-border-warm cursor-pointer animate-[fadeIn_0.2s_ease-in-out]`;
  const labelClass =
    'md:hidden mb-[5px] max-[360px]:text-[9px] text-[10px] text-text-muted font-medium uppercase block tracking-wider';
  const inspectionDatesClass = 'flex gap-[5px] items-center';
  const recommendationClass = 'mb-[5px] text-[13px] md:text-[12px] md:mb-0';
  const violationClass = 'md:font-normal md:mb-0 font-bold mb-[5px] text-[12px]';
  const borderClass = 'border-t border-border-warm pt-4 md:border-none md:pt-0';
  const resetMdClass = 'md:col-auto md:row-auto';

  const statusVariants: Record<string, Variants> = {
    open: 'warning',
    closed: 'success',
    removed: 'neutral',
    overdue: 'danger',
  };

  const riskLevelVariants: Record<string, Variants> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
  };

  const baseBadgeClass = 'p-1 uppercase border border-none font-bold rounded-xl text-center';
  const colorClasses = {
    warning: 'bg-warning/10 text-warning',
    danger: ' bg-danger/10 text-danger',
    success: 'bg-success/10 text-success',
    neutral: 'bg-neutral/10 text-neutral',
  };

  if (!issue.status) {
    throw new Error();
  }

  const statusVariant = statusVariants[issue.status];
  const riskLevelVariant = riskLevelVariants[issue.riskLevel];

  return (
    <div
      key={issue.id}
      className={cardsClass}
      tabIndex={0}
      onClick={() => {
        if (!isMobile && !window.getSelection()?.toString()) {
          onIssueClick(issue.id);
        }
      }}
    >

      {/* ОБЁРТКА ДЛЯ КАРТОЧКИ НА МОБИЛКЕ (№ и название проверки вплотную) */}
      <div className="flex items-baseline gap-2 col-start-1 col-end-4 row-start-1 md:contents">
        <div className="font-bold text-gray-400 md:col-start-1 md:row-start-1">
          <p>
            <span className="md:hidden">{t('table.number')}</span>
            {issue.number}
          </p>
        </div>
        <div className="md:col-start-2 md:row-start-1">
          <p className="md:text-text-main md:text-[13px] text-text-muted text-[14px] font-semibold tracking-tight leading-snug">
            {issue.inspection}
          </p>
        </div>
      </div>

      {/* КНОПКИ "РЕДАКТИРОВАТЬ" И "УДАЛИТЬ" */}
      <div className="flex gap-2 justify-end p-1 h-min col-start-4 row-start-1 md:flex-col md:items-start md:justify-start md:p-0 md:col-start-1 md:row-start-1 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
        <Button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onIssueClick(issue.id);
          }}
          className="border-accent p-0 flex items-center justify-center rounded-sm w-[25px] h-[25px]"
          aria-label={t('edit')}
        >
          <Edit className="text-accent w-4 h-4" />
        </Button>
        <Button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDeleteClick(issue.id);
          }}
          className="border-accent p-0 flex items-center justify-center rounded-sm w-[25px] h-[25px]"
          aria-label={t('delete')}
        >
          <Delete className="text-accent w-4 h-4" />
        </Button>
      </div>

      {/* остальные колонки */}
      {/* ПОДПИСЬ НА МОБИЛКЕ */}
      <div className="md:hidden min-[400px]:col-span-full col-start-1 md:col-end-2 row-start-2">
        <p className={twMerge(labelClass, 'self-center mb-0')}>{t('table.inspectionPeriod')}</p>
      </div>
      {/* ДАТА НАЧАЛА ПРОВЕРКИ */}
      <div
        className={twMerge(
          resetMdClass,
          inspectionDatesClass,
          'justify-center col-start-2 row-start-2',
        )}
      >
        <p className="md:hidden">c</p>
        <p className="whitespace-nowrap">
          {format(parseISO(issue.startInspectionDate), 'dd.MM.yy')}
        </p>
      </div>
      {/* ДАТА ОКОНЧАНИЯ ПРОВЕРКИ */}
      <div
        className={twMerge(
          resetMdClass,
          inspectionDatesClass,
          'justify-start m-auto col-start-3 row-start-2',
        )}
      >
        <p className="md:hidden">по</p>
        <p className="whitespace-nowrap">
          {issue.endInspectionDate === null
            ? '-'
            : format(parseISO(issue.endInspectionDate), 'dd.MM.yy')}
        </p>
      </div>
      {/* НАРУШЕНИЕ */}
      <div className={twMerge(resetMdClass, 'px-1 col-start-1 col-end-5 row-start-3')}>
        <p className={violationClass}>{issue.auditViolation}</p>
      </div>
      {/* РЕКОМЕНДАЦИЯ */}
      <div
        className={twMerge(
          borderClass,
          resetMdClass,
          recommendationClass,
          'col-start-1 col-end-5 row-start-5',
        )}
      >
        <p className={labelClass}>{t('table.recommendation')}</p>
        <p>{issue.recommendation}</p>
      </div>
      {/* СТАТУСЫ */}
      <div
        className={twMerge(
          resetMdClass,
          'max-w-[100px] max-[400px]:col-end-3 col-start-1 col-end-2 row-start-4',
        )}
      >
        <p className={twMerge(baseBadgeClass, colorClasses[statusVariant])}>
          {t(`statuses.${issue.status}`)}
        </p>
      </div>
      {/* РИСКИ */}
      <div
        className={twMerge(
          resetMdClass,
          'max-w-[90px] max-[400px]:col-start-3 col-start-2 col-end-3 row-start-4',
        )}
      >
        <p className={twMerge(baseBadgeClass, colorClasses[riskLevelVariant], 'w-max')}>
          {t(`riskLevels.${issue.riskLevel}`)}
          <span className="md:hidden"> риск</span>
        </p>
      </div>
      {/* ОТВЕТСТВЕННОЕ ПОДРАЗДЕЛЕНИЕ */}
      <div className={twMerge(resetMdClass, 'col-start-1 col-end-3 row-start-6')}>
        <p className={labelClass}>{t('table.responsibleDepartment')}</p>
        {issue.responsibleDepartment.map((department) => {
          return (
            <p key={department} className="text-xs md:mb-2">
              {department}
            </p>
          );
        })}
      </div>
      {/* ОТВЕТСТВЕННОЕ ЛИЦО */}
      <div className={twMerge(resetMdClass, 'col-start-3 col-end-5 row-start-6')}>
        <p className={labelClass}>{t('table.responsiblePerson')}</p>
        {issue.responsiblePerson.map((person) => {
          return (
            <div key={person} className="text-xs md:mb-2">
              {person}
            </div>
          );
        })}
      </div>
      {/* ПЛАНОВАЯ ДАТА ИСПОЛНЕНИЯ */}
      <div className={twMerge(resetMdClass, 'col-start-1 col-end-3 row-start-7')}>
        <p className={labelClass}>{t('table.scheduledDate')}</p>
        <p> {format(parseISO(issue.scheduledDate), 'dd.MM.yy')}</p>
      </div>
      {/* ФАКТИЧЕСКАЯ ДАТА ИСПОЛНЕНИЯ */}
      <div className={twMerge(resetMdClass, 'col-start-3 col-end-5 row-start-7')}>
        <p className={labelClass}>{t('table.executionDate')}</p>
        <p>
          {issue.executionDate === null ? '-' : format(parseISO(issue.executionDate), 'dd.MM.yy')}
        </p>
      </div>
    </div>
  );
};

export default Card;
