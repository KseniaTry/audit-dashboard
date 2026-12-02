import { useTranslation } from 'react-i18next';
import SelectInput from './ui/SelectInput';
import Button from './ui/Button';
import Input from './ui/Input';
import { deepEqual } from '../utils';
import { exportToExcel } from '../exportIssuesToExcel';
import { Issue } from '../types';
import { useState } from 'react';
import { DepartmentReportData } from '../types';
import { useDispatch, useSelector } from 'react-redux';
import { setReportDate } from '../slices/issuesSlice';
import { RootState } from '../store';

interface DepartmentReportProps {
  departments: string[];
  onClose: () => void;
  issues: Issue[],
  departmentReportData: DepartmentReportData;
  updateDepartmentReportData: (key: keyof DepartmentReportData, value: string) => void;
}

interface DepartmentReportErrorsData {
  department: string,
  reportDate: string,
}

const departmentReportErrorsInitial = {
  department: '',
  reportDate: ''
}

const DepartmentReport = ({ departments, onClose, issues, departmentReportData, updateDepartmentReportData }: DepartmentReportProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch()
  const reportDate = useSelector((state: RootState) => state.issues.reportDate);
  const [errors, setErrors] = useState<DepartmentReportErrorsData>(departmentReportErrorsInitial)

  const validateForm = () => {
    const newErrors: DepartmentReportErrorsData = { ...departmentReportErrorsInitial };
    if (departmentReportData.department === '') {
      newErrors.department = t('errors.singleDepartment')
    }
    if (reportDate === '') {
      newErrors.reportDate = t('errors.reportDate')
    }
    setErrors(newErrors);
    return deepEqual(newErrors, departmentReportErrorsInitial);
  }

  const handleDownload = async () => {
    if (validateForm()) {
      const translateFn = (key: string, word: string) => t(`${key}.${word}`)
      const fileName = `Отчет по поручениям (${departmentReportData.department})`
      await exportToExcel({ issues, fileName, translateFn })
    }
  }

  return (
    <form>
      <div className="flex flex-col flex-wrap p-5 gap-4">
        <p className="tracking-wide text-[13px] md:text-[16px]">{t('departmentReport.text')}</p>
        <Input
          type="date"
          labelText={t('reportDate')}
          value={reportDate}
          onChange={(e) => {
            setErrors((prev) => ({ ...prev, reportDate: '' }))
            dispatch(setReportDate(e.target.value))
          }}
          wrapperExtraClass="flex-row items-center flex-nowrap"
          labelClass='text-[10px] md:text-[13px]'
          className="w-auto text-[12px] md:text-[15px]"
          required={true}
          errorText={errors.reportDate}
        />
        <SelectInput
          labelText={t('table.responsibleDepartment')}
          name={'department'}
          optionsArrayData={departments}
          widthClass={'w-full'}
          labelClass='text-[10px] md:text-[13px]'
          className="text-[12px] md:text-[15px]"
          placeholder={t('filters.allDepartments')}
          value={departmentReportData.department}
          onChange={(e) => {
            updateDepartmentReportData('department', e.target.value)
            setErrors((prev) => ({ ...prev, department: '' }));
          }}
          required={true}
          errorText={errors.department}
        />
      </div>
      {/* ФУТЕР: КНОПКИ */}
      <footer className="flex justify-end items-center gap-3 border-t border-border-warm p-4">
        <Button
          type="button"
          className='text-[10px] md:text-[13px]'
          onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button
          type="button"
          className='text-[10px] md:text-[13px]'
          onClick={handleDownload}
          variant="secondary"
        >
          {t('download')}
        </Button>
      </footer>
    </form>
  );
};

export default DepartmentReport;
