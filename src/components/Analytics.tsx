import { Issue, RiskLevels, Statuses } from '../types';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import Button from './ui/Button';
import { useState } from 'react';
import { format } from 'date-fns';
import { calculateCount, calculatePercents } from '../utils';
import { STATUS_VARIANTS, RISK_VARIANTS, VARIANT_STYLES } from '../const';

// блок аналитика показывает:
// 1. общую картину по статусам и рискам по всем выданным поручениям за выбранный год.
// также можно посмотреть, какие поручения сейчас находятся на контроле (статус "в работе" и "просрочено")
// 2. отфильтрованные поручения. если пользователь выбрал хоть один фильтр, автоматически данные в палени аналитики переключаются на отфильтрованные,
// при этом видно общее количество таких поручений (допустим 2/ 10)
interface AnalyticsProps {
  riskLevels: RiskLevels[];
  statuses: Statuses[];
  years: string[];
  issues: Issue[];
  isFilterActive?: boolean;
}

const Analytics = ({ riskLevels, statuses, years, issues, isFilterActive }: AnalyticsProps) => {
  const { t } = useTranslation();
  const [activeYear, setActiveYear] = useState<null | string>(null);
  const [tabActive, setTabActive] = useState<'all' | 'active'>('all');
  let targetIssues: Issue[]; // все issues
  let yearIssues: Issue[]; // фильтрованный список по годам

  // получаем данные по году если включен соответствующий фильтр в аналитике (по годам)
  if (activeYear !== null && !isFilterActive) {
    yearIssues = issues.filter(
      (issue) => format(new Date(issue.startInspectionDate), 'yyyy') === activeYear,
    );
  } else {
    yearIssues = issues;
  }

  // получаем только активные issues по статусу open и overdue
  const activeIssues = yearIssues.filter(
    (issue) => issue.status === 'open' || issue.status === 'overdue',
  );

  // формируем целевой массив issues исходя из включенного фильтра (Filters) и (или) таба active / all
  if (isFilterActive) {
    targetIssues = issues;
  } else if (tabActive === 'active') {
    targetIssues = activeIssues;
  } else {
    targetIssues = yearIssues;
  }

  const totalIssues = yearIssues.length;
  const totalActiveIssues = activeIssues.length; // активные поручения в зависимости от выбранного таба

  const statusesCounts = calculateCount(targetIssues, 'status');
  const risksCounts = calculateCount(targetIssues, 'riskLevel');
  const statusesPercents = calculatePercents(statuses, statusesCounts, targetIssues.length);
  const risksPercents = calculatePercents(riskLevels, risksCounts, targetIssues.length);

  // стили
  const blockWrapperClass = 'w-full flex flex-wrap gap-[0px]';
  const titleClass = 'uppercase tracking-widest font-bold text-[12px] mb-3';
  const cardClass = 'w-full h-[130px] p-2 rounded-xl shadow-sm bg-surface max-[450px]:w-[48%]';
  const cardsWrapperClass = 'flex gap-2 flex-nowrap w-full';
  const cardsWrapperMobileClass =
    'max-[450px]:flex-wrap max-[450px]:gap-1 max-[450px]:justify-between'; // отдельный класс для того чтобы применить перенос карточек только для статусов, а для рисков - оставить
  const cardTitleClass = 'font-bold uppercase tracking-widest text-[10px] md:text-[16px]';
  const violationCountClass = 'md:text-[27px] tracking-widest text-[20px] font-bold';
  const stripeWrapperClass = 'flex h-[7px] rounded-full overflow-hidden mt-1 w-full';

  return (
    <section className="p-4 flex flex-wrap gap-[20px] w-full">
      <div className="flex flex-col gap-2">
        {/* ГОДЫ */}
        <div className="flex w-full gap-2 flex-wrap whitespace-normal">
          <Button
            type="button"
            isActive={activeYear === null}
            onClick={() => setActiveYear(null)}
            className="md:text-[12px] text-[10px]"
            disabled={isFilterActive}
          >
            {t('filters.allYears')}
          </Button>
          {years.map((year) => {
            return (
              <Button
                type="button"
                key={year}
                isActive={activeYear === year}
                onClick={() => setActiveYear(year)}
                className="md:text-[12px] text-[10px]"
                disabled={isFilterActive}
              >
                {year}
              </Button>
            );
          })}
        </div>
        {/* ТАБЫ */}
        <div className="flex gap-3">
          <Button
            type="button"
            isActive={tabActive === 'all'}
            onClick={() => setTabActive('all')}
            className="md:text-[12px] text-[10px]"
            disabled={isFilterActive}
          >
            {t('analytics.totalIssues')} <span>({totalIssues})</span>
          </Button>
          <Button
            type="button"
            isActive={tabActive === 'active'}
            onClick={() => setTabActive('active')}
            className="md:text-[12px] text-[10px]"
            disabled={isFilterActive}
          >
            {t('analytics.totalActiveIssues')} <span>({totalActiveIssues})</span>
          </Button>
        </div>
      </div>

      {/* ВСЕ РИСКИ */}
      <div className={blockWrapperClass}>
        {/* блоки */}
        <h2 className={titleClass}>
          {isFilterActive ? t('analytics.filteredRisks') : t('analytics.allRisks')}
        </h2>
        <div className={cardsWrapperClass}>
          {riskLevels.map((riskLevel) => {
            const variant = RISK_VARIANTS[riskLevel];
            const riskLevelCount = risksCounts[riskLevel] ?? 0;
            return (
              <div key={riskLevel} className={twMerge(cardClass)}>
                <h3 className={cardTitleClass}>{t(`riskLevels.${riskLevel}`)}</h3>
                <p className={twMerge(violationCountClass, VARIANT_STYLES[variant].pill, 'bg-surface')}>
                  {riskLevelCount}
                  {isFilterActive ? (
                    <span className="text-[18px] text-text-main">/ {totalIssues}</span>
                  ) : (
                    ''
                  )}
                </p>
              </div>
            );
          })}
        </div>
        {/* полоса */}
        <div className={stripeWrapperClass}>
          {riskLevels.map((riskLevel) => {
            const variant = RISK_VARIANTS[riskLevel];
            return (
              <div
                key={riskLevel}
                style={{ width: `${risksPercents[riskLevel]}%` }}
                className={twMerge(VARIANT_STYLES[variant].pill, 'h-full')}
              ></div>
            );
          })}
        </div>
      </div>

      {/* ВСЕ СТАТУСЫ */}
      <div className={blockWrapperClass}>
        {/* блоки */}
        <h2 className={titleClass}>
          {isFilterActive ? t('analytics.filteredStatuses') : t('analytics.allStatuses')}
        </h2>
        <div className={twMerge(cardsWrapperClass, cardsWrapperMobileClass)}>
          {statuses.map((status) => {
            const variant = STATUS_VARIANTS[status];
            const statusCount = statusesCounts[status] ?? 0;
            return (
              <div
                key={status}
                className={twMerge(
                  cardClass,
                  VARIANT_STYLES[variant].pill,
                  'border-l-2 bg-surface text-text-dark h-[80px]',
                )}
              >
                <h4 className={cardTitleClass}> {t(`statuses.${status}`)}</h4>
                <p
                  className={twMerge(violationCountClass, VARIANT_STYLES[variant].pill, 'bg-transparent')}
                >
                  {statusCount}
                  {isFilterActive ? (
                    <span className="text-[18px] text-text-main">/ {totalIssues}</span>
                  ) : (
                    ''
                  )}
                </p>
              </div>
            );
          })}
        </div>
        {/* полоса */}
        <div className={stripeWrapperClass}>
          {statuses.map((status) => {
            const variant = STATUS_VARIANTS[status];
            return (
              <div
                key={status}
                style={{ width: `${statusesPercents[status]}%` }}
                className={twMerge(VARIANT_STYLES[variant].pill, 'h-full')}
              ></div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Analytics;
