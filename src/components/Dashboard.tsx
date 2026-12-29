import {
  RISK_LEVELS,
  STATUSES,
  ITEMS_PER_PAGE,
  DEFAULT_PAGE,
  PERSONS,
  DEPARTMENTS,
} from '../const';
import { mockIssues } from '../mocks';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { RootState } from '../store';
import { useEffect, useState } from 'react';
import { deleteIssue, selectIssuesWithStatuses, setAllIssues, setReportDate } from '../slices/issuesSlice';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { ModalActiveType, FilterState, Issue, FiltersData, DepartmentReportData } from '../types';
import { divideIssues, deepEqual } from '../utils';
import Analytics from './Analytics';
import Header from './Header';
import IssueModal from './IssueModal';
import DepartmentReport from './DepartmentReport';
import Modal from './ui/Modal';
import ManagementReport from './ManagementReport';
import Table from './Table';
import Filters from './Filters';
import DeleteModal from './DeleteModal';

const getFilteredIssues = (issues: Issue[], filters: FilterState): Issue[] => {
  const result = issues.filter((issue: Issue) => {
    if (filters.departments.length > 0) {
      const departmentsMatches = issue.responsibleDepartment.filter((item) =>
        filters.departments.includes(item),
      );
      if (departmentsMatches.length === 0) return false;
    }

    if (filters.persons.length > 0) {
      const personsMatches = issue.responsiblePerson.filter((item) =>
        filters.persons.includes(item),
      );
      if (personsMatches.length === 0) return false;
    }

    if (filters.inspections.length > 0) {
      if (!filters.inspections.includes(issue.inspection)) return false;
    }

    if (filters.inspectionYears.length > 0) {
      const issueYear = format(new Date(issue.startInspectionDate), 'yyyy');
      if (!filters.inspectionYears.includes(issueYear)) return false;
    }

    if (filters.riskLevels.length > 0) {
      const risk = issue.riskLevel;
      if (risk === '' || !filters.riskLevels.includes(risk)) return false;
    }

    if (issue.status && filters.statuses.length > 0) {
      if (!filters.statuses.includes(issue.status)) return false;
    }

    if (filters.search !== '') {
      const searchText = filters.search.toLowerCase();
      const searchMatches =
        issue.auditViolation.toLowerCase().includes(searchText) ||
        issue.recommendation.toLowerCase().includes(searchText) ||
        issue.inspection.toLowerCase().includes(searchText);
      if (!searchMatches) return false;
    }

    return true;
  });

  return result;
};

const Dashboard = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const initialFiltersState: FilterState = {
    search: '',
    inspections: [],
    persons: [],
    departments: [],
    inspectionYears: [],
    statuses: [],
    riskLevels: [],
  };
  const initialData: Issue = {
    id: '',
    inspection: '',
    startInspectionDate: '',
    endInspectionDate: '',
    auditViolation: '',
    recommendation: '',
    riskLevel: '',
    responsibleDepartment: [],
    responsiblePerson: [],
    scheduledDate: '',
    executionDate: '',
    isRemoved: false,
  };

  const departmentReportInitialData: DepartmentReportData = {
    department: '',
  };

  const currentDate = format(new Date(), 'yyyy-MM-dd');
  const [modalActive, setModalActive] = useState<ModalActiveType>(null);
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFiltersState);
  const [currentPage, setCurrentPage] = useState<number>(DEFAULT_PAGE);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const isFilterActive = !deepEqual(filters, initialFiltersState);
  const [issueData, setIssueData] = useState<Issue>(initialData);
  const [departmentReportData, setDepartmentReportData] = useState<DepartmentReportData>(
    departmentReportInitialData,
  );
  const reportDate = useSelector((state: RootState) => state.issues.reportDate);

  useEffect(() => {
    dispatch(setAllIssues(mockIssues));
    dispatch(setReportDate(currentDate));
  }, [dispatch, currentDate]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setCurrentPage(DEFAULT_PAGE);
    };
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // DEPARTMENT MODAL
  const updateDepartmentReportData = (key: keyof DepartmentReportData, newValue: string) => {
    setDepartmentReportData((prev) => ({ ...prev, [key]: newValue }));
  };

  // закрытие модалок с отчетами
  const handleReportClose = () => {
    setModalActive(null);
    dispatch(setReportDate(currentDate));
  };

  // сброс данных
  const resetIssueData = () => setIssueData(initialData);

  // ДЛЯ ФИЛЬТРОВ
  // добавление в объект с результатами фильтрации
  const handleFiltersState = (key: keyof FilterState, value: FiltersData | string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
  // сброс фильтров
  const handleFiltersReset = () => {
    setFilters(initialFiltersState);
  };

  const allIssues = useSelector(selectIssuesWithStatuses);
  const allInspections = allIssues.map((issue) => issue.inspection);
  const allPersons = allIssues.map((issue) => issue.responsiblePerson);
  const allYears = allIssues.map((issue) => format(new Date(issue.startInspectionDate), 'yyyy'));
  const inspections = [...new Set(allInspections)];
  const persons = [...new Set(allPersons.flat())];
  const departments = useSelector((state: RootState) => state.issues.departments);
  const years = [...new Set(allYears)];
  const filteredIssues = getFilteredIssues(allIssues, filters); // данные после фильтра
  const filteredIssuesByReportDate = filteredIssues.filter(
    (issue) =>
      differenceInCalendarDays(parseISO(reportDate), parseISO(issue.endInspectionDate)) >= 0,
  );
  const departmentReportIssues = allIssues.filter((issue) =>
    issue.responsibleDepartment.includes(departmentReportData.department),
  );

  // МОДАЛКИ
  // клик по карточке для модалки
  const onIssueClick = (id: string | null) => {
    const activeIssue = allIssues.find((issue) => issue.id === id);
    if (!activeIssue) return;
    // для модалки change modal при клике на карточку для редактирования
    setActiveIssueId(id);
    setIssueData({
      ...activeIssue,
      executionDate: activeIssue.executionDate ?? '',
      isRemoved: activeIssue.isRemoved ?? false,
    });
    setModalActive('change');
  };

  const isIssueModalOpen = modalActive === 'add' || (modalActive === 'change' && Boolean(activeIssueId));

  const handleCloseIssueModal = () => {
    setModalActive(null);
    setActiveIssueId(null);
    resetIssueData();
  };

  // УДАЛЕНИЕ ISSUE
  const handleDeleteIssue = () => {
    dispatch(deleteIssue(activeIssueId))
    setModalActive(null);
    setActiveIssueId(null);
  }

  const handleCloseDeleteModal = () => {
    setModalActive(null);
    setActiveIssueId(null);
  }

  const handleDeleteModalClick = (id: string | null) => {
    const activeIssue = allIssues.find((issue) => issue.id === id);
    if (!activeIssue) return;
    setActiveIssueId(id);
    setModalActive('delete')
  }

  // ДЛЯ ТАБЛИЦЫ ПАГИНАЦИЯ
  const totalPages = Math.ceil(allIssues.length / ITEMS_PER_PAGE);
  // для десктопа
  const handlePaginationClick = (page: number) => {
    setCurrentPage(page);
  };
  // для мобилки и планшета
  const handleShowMoreClick = () => {
    const newCurrentPage = currentPage === totalPages ? currentPage : currentPage + 1;
    setCurrentPage(newCurrentPage);
  };

  const visibleIssues = isMobile
    ? filteredIssuesByReportDate.slice(0, ITEMS_PER_PAGE * currentPage)
    : divideIssues(filteredIssuesByReportDate, ITEMS_PER_PAGE)[currentPage - 1];

  // СТИЛИ
  const titleWrapperClass = 'flex flex-wrap flex-col-reverse px-4 mt-4';
  const titleClass = 'md:text-[40px] w-full text-[20px]';
  const secondTitleClass =
    'md:text-[13px] tracking-widest uppercase font-semibold text-accent text-[10px]';

  return (
    <>
      <Header onModalOpen={(type: ModalActiveType) => setModalActive(type)} />
      <div className={titleWrapperClass}>
        <h1 className={titleClass}>{t('mainTitle')}</h1>
        <h2 className={secondTitleClass}>{t('secondTitle')}</h2>
      </div>
      <Analytics
        riskLevels={RISK_LEVELS}
        statuses={STATUSES}
        years={years}
        issues={filteredIssuesByReportDate}
        isFilterActive={isFilterActive}
      />
      <Filters
        filters={filters}
        onFiltersChange={handleFiltersState}
        onReset={handleFiltersReset}
        inspections={inspections}
        persons={persons}
        statuses={STATUSES}
        riskLevels={RISK_LEVELS}
        departments={departments}
        years={years}
      />
      <Table
        issues={visibleIssues}
        onIssueClick={(id) => onIssueClick(id)}
        onDeleteModalClick={(id) => handleDeleteModalClick(id)}
        onShowMoreClick={handleShowMoreClick}
        onPaginationClick={handlePaginationClick}
        currentPage={currentPage}
        totalPages={totalPages}
        totalIssues={filteredIssuesByReportDate.length}
        isMobile={isMobile}
      />
      {/* МОДАЛКИ */}
      {modalActive === 'managementReport' ? (
        <Modal
          isOpen={modalActive === 'managementReport'}
          onClose={handleReportClose}
          title={t('managementReport.title')}
          modalType="report"
          position="bottom"
        >
          <ManagementReport statuses={STATUSES} riskLevels={RISK_LEVELS} onClose={handleReportClose} />
        </Modal>
      ) : (
        ''
      )}

      {modalActive === 'departmentReport' ? (
        <Modal
          isOpen={modalActive === 'departmentReport'}
          onClose={handleReportClose}
          title={t('departmentReport.title')}
          modalType="report"
          position="bottom"
        >
          <DepartmentReport
            departments={departments}
            onClose={handleReportClose}
            issues={departmentReportIssues}
            departmentReportData={departmentReportData}
            updateDepartmentReportData={updateDepartmentReportData}
          />
        </Modal>
      ) : (
        ''
      )}

      {isIssueModalOpen && (
        <Modal
          isOpen={isIssueModalOpen}
          onClose={handleCloseIssueModal}
          title={modalActive === 'change' ? t('changeModal.title') : t('addModal.title')}
          modalType={modalActive}
          position="bottom"
          size='full'
        >
          <IssueModal
            type={modalActive}
            riskLevels={RISK_LEVELS}
            departments={DEPARTMENTS}
            inspections={inspections}
            persons={PERSONS}
            onClose={handleCloseIssueModal}
            setIssueData={setIssueData}
            issueData={issueData}
            resetData={resetIssueData}
          />
        </Modal>
      )}

      <Modal
        isOpen={modalActive === 'delete'}
        onClose={handleCloseDeleteModal}
        title={t('deleteModal.title')}
        modalType='delete'
        position='bottom'
        size='dynamic'>
        <DeleteModal
          onDeleteClick={handleDeleteIssue}
          onClose={handleCloseDeleteModal} />
      </Modal>
    </>
  );
};

export default Dashboard;
