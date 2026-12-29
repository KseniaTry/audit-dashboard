import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { RiskLevels, Statuses } from '../types';
import Input from './ui/Input';
import Button from './ui/Button';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setReportDate } from '../slices/issuesSlice';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { calculateCount, deepEqual } from '../utils';
import { selectIssuesWithStatuses } from '../slices/issuesSlice';
import { useState } from 'react';
import { exportToPptx } from '../exportReportToPptx';
import { riskLevelVariants } from '../const';

interface ManagementReportData {
  statuses: Statuses[];
  riskLevels: RiskLevels[],
  onClose: () => void;
}

interface ManagementReportErrorsData {
  reportDate: string;
}

const ManagementReport = ({ statuses, riskLevels, onClose }: ManagementReportData) => {
  const { t } = useTranslation();
  const initialManagementReportError = {
    reportDate: '',
  };
  const dispatch = useDispatch();
  const reportDate = useSelector((state: RootState) => state.issues.reportDate);
  const allIssues = useSelector(selectIssuesWithStatuses);
  const formattedReportDate = reportDate ? format(parseISO(reportDate), 'dd.MM.yyyy') : `-`;
  // пересчитываем данные если дата отчета ранее даты окончания проверки
  const modifiedIssues = reportDate
    ? allIssues.filter(
      (issue) =>
        differenceInCalendarDays(parseISO(reportDate), parseISO(issue.endInspectionDate)) >= 0,
    )
    : [];

  // считаем кол-во рекомендаций по статусам
  const statusesCounts = calculateCount(modifiedIssues, 'status');
  const totalCount = modifiedIssues.length;

  const completionPercents =
    totalCount > 0
      ? Math.round(
        (1 - ((statusesCounts.open ?? 0) + (statusesCounts.overdue ?? 0)) / totalCount) * 100,
      )
      : 0;
  const [errors, setErrors] = useState<ManagementReportErrorsData>(initialManagementReportError);

  // риски только для просрочнных рекомендаций
  const overdueIssues = modifiedIssues.filter((issue) => issue.status === 'overdue')
  const risksCounts = calculateCount(overdueIssues, 'riskLevel')

  // валидация
  const validateForm = () => {
    const newErrors: ManagementReportErrorsData = { ...initialManagementReportError };
    if (reportDate === '') {
      newErrors.reportDate = t('errors.reportDate');
    }
    setErrors(newErrors);
    return deepEqual(newErrors, initialManagementReportError);
  };

  // загрузка
  const handleDownload = () => {
    if (validateForm()) {
      const translateFn = (
        key: string,
        word: string,
        params?: Record<string, string | number>
      ) => t(`${key}.${word}`, params);
      exportToPptx({ statusesCounts, risksCounts, reportDate, overdueIssues, translateFn })
    }
  };

  // классы
  const countBaseClass = 'text-[14px] md:text-[16px] font-bold';
  const listItemClass =
    'flex justify-between flex-wrap items-center bg-surface p-2 md:p-3 border border-border-warm tracking-wide text-[12px] md:text-[14px]';
  const countClass = {
    open: 'text-status-open ',
    closed: 'text-status-closed',
    removed: 'text-text-main',
    overdue: 'text-status-overdue',
  };

  return (
    <form>
      <div className="flex flex-col flex-wrap p-5 gap-4">
        <p className="tracking-wide text-[12px] md:text-[15px]">
          {t('managementReport.text', { reportDate: formattedReportDate })}
        </p>
        <Input
          type={'date'}
          labelText={t('reportDate')}
          id={'report-date'}
          value={reportDate}
          labelClass="text-[11px] md:text-[13px]"
          className="text-[13px] md:text-[15px]"
          onChange={(e) => {
            dispatch(setReportDate(e.target.value));
            setErrors((prev) => ({ ...prev, reportDate: '' }));
          }}
          wrapperExtraClass={'w-auto'}
          required={true}
          errorText={errors.reportDate}
        />

        <div className="border border-border-warm bg-surface-subtle p-1">
          <h2 className="tracking-widest uppercase text-[12px] md:text-[14px] p-1 my-2">
            {t('managementReport.preview')}
          </h2>
          <ul>
            <li className={listItemClass}>
              <p>{t('managementReport.total')}:</p>
              <p className={countBaseClass}>{totalCount}</p>
            </li>
            {statuses.map((status) => {
              const count = statusesCounts[status] ? statusesCounts[status] : 0;
              return (
                <li key={status} className={listItemClass}>
                  <p>{t(`statuses.${status}`)}:</p>
                  <p className={twMerge(countBaseClass, countClass[status])}>{count}</p>
                  {status === 'overdue' ?
                    <div className='flex justify-between w-full mt-2'>
                      <p>Риски:</p>
                      <div className='flex gap-3'>
                        {riskLevels.map((riskLevel) => {
                          const count = risksCounts[riskLevel] ? risksCounts[riskLevel] : 0
                          return (
                            <div key={riskLevel} className='flex gap-1'>
                              <span className={`w-2 h-2 rounded-full m-auto bg-${riskLevelVariants[riskLevel]}`} />
                              <span className='lowercase'>{t(`riskLevels.${riskLevel}`)}: {count}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div> : ''}
                </li>
              );
            })}
            <li className={listItemClass}>
              <p>{t('managementReport.percents')}:</p>
              <p className={countBaseClass}>{completionPercents}%</p>
            </li>
          </ul>
        </div>
      </div>
      <footer className="flex justify-end items-center gap-3 border-t border-border-warm p-4">
        <Button type="button" className="text-[10px] md:text-[13px]" onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button
          type="button"
          className="text-[10px] md:text-[13px]"
          onClick={handleDownload}
          variant="secondary"
        >
          {t('downloadPptx')}
        </Button>
      </footer>
    </form>
  );
};

export default ManagementReport;
