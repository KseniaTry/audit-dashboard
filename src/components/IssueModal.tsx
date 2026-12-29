import { useTranslation } from 'react-i18next';
import { Issue, RiskLevels, ModalData } from '../types';
import { useState } from 'react';
import React from 'react';
import Input from './ui/Input';
import SelectInput from './ui/SelectInput';
import Textarea from './ui/Textarea';
import Button from './ui/Button';
import Checkbox from './ui/Checkbox';
import Switch from './ui/Switch';
import { useDispatch, useSelector } from 'react-redux';
import { addIssue, selectAllIssues, changeIssue } from '../slices/issuesSlice';
import { differenceInDays, parseISO } from 'date-fns';
import { nanoid } from '@reduxjs/toolkit';
import { deepEqual, getStatus } from '../utils';
import { twMerge } from 'tailwind-merge';
import { RootState } from '../store';
import { Dispatch, SetStateAction } from 'react';

interface IssueModalProps {
  type: 'change' | 'add';
  riskLevels: RiskLevels[];
  departments: string[];
  inspections: string[];
  persons: string[];
  onClose: () => void;
  setIssueData: Dispatch<SetStateAction<Issue>>;
  issueData: Issue;
  resetData: () => void;
}

interface ErrorsData {
  inspection?: string;
  startInspectionDate?: string;
  endInspectionDate?: string;
  violation?: string;
  recommendation?: string;
  riskLevel?: string;
  scheduledDate?: string;
  departments?: string;
  persons?: string;
  executionDate: string;
}

// стейт errors для валидации кастомных чекбоксов
const errorsInitialState = {
  inspection: '',
  startInspectionDate: '',
  endInspectionDate: '',
  violation: '',
  recommendation: '',
  riskLevel: '',
  scheduledDate: '',
  departments: '',
  persons: '',
  executionDate: '',
};

const IssueModal = ({
  type,
  riskLevels,
  departments,
  inspections,
  persons,
  onClose,
  setIssueData,
  issueData,
  resetData,
}: IssueModalProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const allIssues = useSelector(selectAllIssues);
  const reportDate = useSelector((state: RootState) => state.issues.reportDate);
  const [checkboxOpen, setCheckboxOpen] = useState<string | null>(null);
  const [errors, setErrors] = useState<ErrorsData>(errorsInitialState);
  const [inspectionType, setInspectionType] = useState<'existed' | 'new'>('new');

  const updateIssueData = (key: keyof Issue, value: ModalData) => {
    setIssueData((prev) => ({ ...prev, [key]: value }));
  };

  const activeStatus = getStatus(
    issueData.scheduledDate,
    issueData.executionDate,
    reportDate,
    issueData.isRemoved ?? false,
  );

  const validateForm = () => {
    const startDate = parseISO(issueData.startInspectionDate);
    const endDate = parseISO(issueData.endInspectionDate);
    const scheduledDate = parseISO(issueData.scheduledDate);
    const newErrors: ErrorsData = { ...errorsInitialState };

    if (issueData.inspection.trim() === '') {
      newErrors.inspection = t('errors.inspection');
    }
    if (issueData.startInspectionDate === '') {
      newErrors.startInspectionDate = t('errors.startInspectionDate');
    }
    if (issueData.endInspectionDate === '') {
      newErrors.endInspectionDate = t('errors.endInspectionDate');
    }
    if (
      issueData.startInspectionDate !== '' &&
      issueData.endInspectionDate !== '' &&
      differenceInDays(endDate, startDate) < 0
    ) {
      newErrors.endInspectionDate = t('errors.endInspectionDateLength');
    }
    if (issueData.auditViolation.trim() === '') {
      newErrors.violation = t('errors.violation');
    }
    if (issueData.recommendation.trim() === '') {
      newErrors.recommendation = t('errors.recommendation');
    }
    if (issueData.riskLevel === '') {
      newErrors.riskLevel = t('errors.riskLevel');
    }
    if (issueData.scheduledDate === '') {
      newErrors.scheduledDate = t('errors.scheduledDate');
    }
    if (
      issueData.scheduledDate !== '' &&
      issueData.endInspectionDate !== '' &&
      differenceInDays(scheduledDate, endDate) < 0
    ) {
      newErrors.scheduledDate = t('errors.scheduledDateLength');
    }
    if (issueData.responsibleDepartment.length === 0) {
      newErrors.departments = t('errors.departments');
    }
    if (issueData.responsiblePerson.length === 0) {
      newErrors.persons = t('errors.persons');
    }

    // ВАЛИДАЦИЯ ДАННЫХ ИЗ РЕЖИМА "change"
    // проверяем, нормально ли будет изменить дату окончания проверки, так как от нее зависит еще плановая дата исполнения и фактическая дата (они не должны быть раньше окончания проверки)
    // не даем поменять дату окончания если есть хотя бы одна рекомендация, которая не соответствует условиям, описанным выше
    if (type === 'change' && issueData.endInspectionDate !== '') {
      const currentIssue = allIssues.find((issue) => issue.id === issueData.id) // находим current issue в сторе так как данные могут поменяться и тогда сравнение с issueData по inspection может дать ложную информацию
      const allInspectionsData = allIssues
        .filter((issue) => issue.inspection === currentIssue?.inspection && issue.id !== issueData.id) // исключаем текущий id так как данные могут поменяться пользователем и в фильтр попадет некорректная информация по старым данным. по текущей задаче и так сработает валидация
        .some((issue) => issue.scheduledDate < issueData.endInspectionDate || ((issue.executionDate) && issue.executionDate < issueData.endInspectionDate))
      if (allInspectionsData) {
        newErrors.endInspectionDate = t('errors.endInspectionDateScheduledDate')
      }
    }
    if (type === 'change' && issueData.executionDate) {
      const executionDate = parseISO(issueData.executionDate);
      if (differenceInDays(executionDate, endDate) < 0) {
        newErrors.executionDate = t('errors.executionDateLength');
      }
    }

    setErrors(newErrors);
    return deepEqual(newErrors, errorsInitialState);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const formattedIssue = {
        ...issueData,
        executionDate: issueData.executionDate === '' ? null : issueData.executionDate,
      };
      if (type === 'add') {
        dispatch(addIssue({ ...issueData, id: nanoid() }));
      }

      if (type === 'change') {
        const { id, number: _number, ...changes } = formattedIssue;
        dispatch(changeIssue({ id, changes }));
      }

      resetData();
      onClose();
    }
  };

  const handleInspectionType = (type: 'new' | 'existed') => {
    setInspectionType(type);
    updateIssueData('inspection', '');
    updateIssueData('startInspectionDate', '');
    updateIssueData('endInspectionDate', '');
    setErrors((prev) => ({
      ...prev,
      inspection: '',
      startInspectionDate: '',
      endInspectionDate: '',
    }));
  };

  const inspectionButtonClass = 'p-1 text-[10px] md:text-[12px]';
  const textSizeClass = 'text-[11px] md:text-[12px]';
  const modalButtonClass = 'text-[10px] md:text-[13px]';
  const borderClass = 'border border-border-warm bg-surface-subtle p-4';
  const titleClass = 'tracking-widest uppercase text-[11px] md:text-[12px]';
  const statusStyles = {
    open: 'p-1 bg-warning/10 text-status-warning border border-open uppercase',
    closed: 'p-1 bg-success/10 border border-success text-success uppercase',
    removed: 'p-1 bg-neutral/10 text-neutral line-through-none uppercase',
    overdue: 'p-1 bg-danger/10 text-danger border border-danger uppercase',
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-wrap justify-between items-center p-4 gap-3">
        {/* ПРОВЕРКА */}
        {type === 'add' ? (
          <div className="flex flex-wrap gap-2 p-1">
            <Button
              type="button"
              onClick={() => handleInspectionType('existed')}
              className={inspectionButtonClass}
              isActive={inspectionType === 'existed'}
              disabled={allIssues.length === 0}
            >
              {t('addModal.existedInspection')}
            </Button>
            <Button
              type="button"
              onClick={() => handleInspectionType('new')}
              className={inspectionButtonClass}
              isActive={inspectionType === 'new'}
            >
              {t('addModal.newInspection')}
            </Button>
          </div>
        ) : (
          ''
        )}
        {inspectionType === 'new' ? (
          <Input
            type={'text'}
            labelText={t('table.inspection')}
            id={'inspection'}
            value={issueData.inspection}
            onChange={(e) => {
              updateIssueData('inspection', e.target.value);
              setErrors((prev) => ({ ...prev, inspection: '' }));
            }}
            wrapperExtraClass="w-full"
            placeholder={t('addModal.inspectionPlaceholder')}
            required={true}
            errorText={errors.inspection}
            className={'normal-case'}
            labelClass={textSizeClass}
          />
        ) : (
          <SelectInput
            labelText={t('table.inspection')}
            name={'inspection'}
            optionsArrayData={inspections}
            placeholder={t('addModal.addInspection')}
            value={issueData.inspection}
            onChange={(e) => {
              updateIssueData('inspection', e.target.value);
              setErrors((prev) => ({
                ...prev,
                inspection: '',
                startInspectionDate: '',
                endInspectionDate: '',
              }));
              const inspectionData = allIssues.find(
                (issue: Issue) => issue.inspection === e.target.value,
              );
              updateIssueData('startInspectionDate', inspectionData?.startInspectionDate ?? '');
              updateIssueData('endInspectionDate', inspectionData?.endInspectionDate ?? '');
            }}
            required={true}
            errorText={errors.inspection}
            labelClass={textSizeClass}
            className={textSizeClass}
          />
        )}

        {/* ДАТА НАЧАЛА ПРОВЕРКИ */}
        <Input
          type={'date'}
          labelText={t('table.startInspectionDate')}
          id={'date-start'}
          value={issueData.startInspectionDate}
          onChange={(e) => {
            updateIssueData('startInspectionDate', e.target.value);
            setErrors((prev) => ({ ...prev, startInspectionDate: '', endInspectionDate: '' }));
          }}
          wrapperExtraClass={'md:w-[45%] w-full'}
          required={true}
          errorText={errors.startInspectionDate}
          disabled={inspectionType === 'existed'}
          labelClass={textSizeClass}
          className={textSizeClass}
        />

        {/* ДАТА ОКОНЧАНИЯ ПРОВЕРКИ */}
        <Input
          type={'date'}
          labelText={t('table.endInspectionDate')}
          id={'date-end'}
          value={issueData.endInspectionDate}
          onChange={(e) => {
            updateIssueData('endInspectionDate', e.target.value);
            setErrors((prev) => ({
              ...prev,
              endInspectionDate: '',
              scheduledDate: '',
              executionDate: '',
            }));
          }}
          wrapperExtraClass={'md:w-[45%] w-full'}
          required={true}
          errorText={errors.endInspectionDate}
          disabled={inspectionType === 'existed'}
          labelClass={textSizeClass}
          className={textSizeClass}
        />
        {type === 'change' ?
          <p className='w-full text-[10px] md: text-[11px] text-accent'>{t('changeModal.warning')}</p> : ''
        }
        {/* НАРУШЕНИЕ */}
        <Textarea
          labelText={t('table.violation')}
          name={'violation'}
          placeholder={t('addModal.violationPlaceholder')}
          value={issueData.auditViolation}
          onChange={(e) => {
            updateIssueData('auditViolation', e.target.value);
            setErrors((prev) => ({ ...prev, violation: '' }));
          }}
          rows={5}
          required={true}
          widthClass={'w-full'}
          className={twMerge('normal-case', textSizeClass)}
          errorText={errors.violation}
          labelClass={textSizeClass}
        />

        {/* РЕКОМЕНДАЦИЯ */}
        <Textarea
          labelText={t('table.recommendation')}
          name={'recommendation'}
          placeholder={t('addModal.recommendationPlaceholder')}
          value={issueData.recommendation}
          onChange={(e) => {
            updateIssueData('recommendation', e.target.value);
            setErrors((prev) => ({ ...prev, recommendation: '' }));
          }}
          rows={5}
          required={true}
          widthClass={'w-full'}
          className={twMerge('normal-case', textSizeClass)}
          errorText={errors.recommendation}
          labelClass={textSizeClass}
        />

        {/* УРОВНИ РИСКА */}
        <SelectInput
          labelText={t('table.riskLevel')}
          name={'risk-level'}
          optionsArrayData={riskLevels}
          placeholder={t('riskLevels.none')}
          value={issueData.riskLevel}
          onChange={(e) => {
            updateIssueData('riskLevel', e.target.value);
            setErrors((prev) => ({ ...prev, riskLevel: '' }));
          }}
          widthClass={'md:w-[45%] w-full'}
          translateFn={(word) => t(`riskLevels.${word}`)}
          required={true}
          errorText={errors.riskLevel}
          labelClass={textSizeClass}
          className={textSizeClass}
        />

        {/* ПЛАНОВАЯ ДАТА */}
        <Input
          type={'date'}
          labelText={t('table.scheduledDate')}
          id={'sheduled-date'}
          value={issueData.scheduledDate}
          onChange={(e) => {
            updateIssueData('scheduledDate', e.target.value);
            setErrors((prev) => ({ ...prev, scheduledDate: '' }));
          }}
          wrapperExtraClass={'md:w-[45%] w-full'}
          required={true}
          errorText={errors.scheduledDate}
          labelClass={textSizeClass}
          className={textSizeClass}
        />

        {/* ОТВЕТСТВЕННОЕ ССП */}
        <Checkbox
          id={'departments'}
          options={departments}
          placeholder={t('addModal.addDepartment')}
          className={textSizeClass}
          value={issueData.responsibleDepartment}
          onChange={(data: string[]) => {
            updateIssueData('responsibleDepartment', data);
            setErrors((prev) => ({ ...prev, departments: '' }));
          }}
          isOpen={checkboxOpen === 'departments'}
          labelText={t('table.responsibleDepartment')}
          setCheckboxOpen={setCheckboxOpen}
          isBottom={true}
          isHeightFitContent={true}
          isRequired={true}
          errorText={errors.departments}
          labelClass={textSizeClass}
        />

        {/* ОТВЕТСТВЕННОЕ ЛИЦО */}
        <Checkbox
          id={'person'}
          options={persons}
          placeholder={t('addModal.addPerson')}
          className={textSizeClass}
          value={issueData.responsiblePerson}
          onChange={(data: string[]) => {
            updateIssueData('responsiblePerson', data);
            setErrors((prev) => ({ ...prev, persons: '' }));
          }}
          labelText={t('table.responsiblePerson')}
          isOpen={checkboxOpen === 'person'}
          setCheckboxOpen={setCheckboxOpen}
          isBottom={true}
          isHeightFitContent={true}
          isRequired={true}
          errorText={errors.persons}
          labelClass={textSizeClass}
        />
        {/* ЕСЛИ РЕЖИМ CHANGE */}
        {/* ДАТА ИСПОЛНЕНИЯ */}
        {type === 'change' ? (
          <>
            <Input
              type={'date'}
              labelText={t('table.executionDateFull')}
              id={'execution-date'}
              value={issueData.executionDate ?? ''}
              onChange={(e) => {
                updateIssueData('executionDate', e.target.value);
                setErrors((prev) => ({ ...prev, executionDate: '' }));
              }}
              wrapperExtraClass={' w-full'}
              labelClass={textSizeClass}
              className={textSizeClass}
              errorText={errors.executionDate}
            />
            {/* ПЕРЕКЛЮЧЕНИЕ НА СТАТУС "СНЯТО" */}
            <div className={twMerge(borderClass, 'bg-surface w-full flex flex-col gap-3')}>
              <p className={titleClass}>
                {t('status')} "{t('statuses.removed')}"
              </p>
              <Switch
                text={t('changeModal.switchToRemoved')}
                id={'removed-switch'}
                name={'removed-switch'}
                onChange={(e) => updateIssueData('isRemoved', e.target.checked)}
                checked={issueData.isRemoved ?? false}
                labelClass={textSizeClass}
              />
            </div>
            {/* ПОКАЗ ТЕКУЩЕГО СТАТУСА */}
            <div className={twMerge(borderClass, 'flex gap-2 w-full justify-start items-center')}>
              <p className={twMerge(titleClass)}>{t('changeModal.currentStatus')}</p>
              <span className={twMerge(statusStyles[activeStatus], 'text-[11px] md:text-[12px]')}>
                {t(`statuses.${activeStatus}`)}
              </span>
            </div>
          </>
        ) : (
          ''
        )}
      </div>

      {/* ФУТЕР: КНОПКИ */}
      <footer className="flex justify-end items-center gap-3 border-t border-border-warm p-4">
        <Button
          type="button"
          className={modalButtonClass}
          onClick={() => {
            resetData();
            onClose();
          }}
        >
          {t('cancel')}
        </Button>
        <Button type="submit" className={modalButtonClass} variant="secondary">
          {t('save')}
        </Button>
      </footer>
    </form>
  );
};

export default IssueModal;
