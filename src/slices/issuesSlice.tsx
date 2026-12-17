import { createEntityAdapter, createSlice, createSelector } from '@reduxjs/toolkit';
import { DEPARTMENTS } from '../const';
import { RootState } from '../store';
import { getStatus } from '../utils';
import { Issue } from '../types';

const issuesAdapter = createEntityAdapter<Issue>();

const issuesSlice = createSlice({
  name: 'issues',
  initialState: issuesAdapter.getInitialState({
    error: null,
    loadingStatus: false,
    departments: DEPARTMENTS,
    reportDate: '',
  }),
  reducers: {
    setAllIssues: (state, action) => {
      const newIssues = action.payload.map((issue: Issue, index: number) => ({
        ...issue,
        number: issue.number ?? index + 1,
      }));
      issuesAdapter.setAll(state, newIssues);
    },
    deleteIssue: (state, action) => {
      issuesAdapter.removeOne(state, action.payload);
    },
    addIssue: (state, action) => {
      const issues = Object.values(state.entities);
      const numbers = issues.map((issue) => issue.number ?? 0);
      const maxNumber = Math.max(0, ...numbers);
      const newIssue = { ...action.payload, number: maxNumber + 1 };
      issuesAdapter.addOne(state, newIssue);
    },
    setReportDate: (state, action) => {
      state.reportDate = action.payload;
    },
    changeIssue: (state, action) => {
      const { inspection, startInspectionDate, endInspectionDate } = action.payload.changes
      const { id } = action.payload
      const oldInspectionData = state.entities[id]
      if (!oldInspectionData) return;
      // автоматическое обновление названия проверки и даты начала и окончания проверки при изменении этих данных один раз
      if (inspection !== oldInspectionData.inspection ||
        startInspectionDate !== oldInspectionData.startInspectionDate ||
        endInspectionDate !== oldInspectionData.endInspectionDate) {
        const allInspections = Object.values(state.entities).filter((issue) => issue.inspection === oldInspectionData.inspection && issue.id !== id)
        const changes = allInspections.map((issue) => ({ id: issue.id, changes: { inspection, startInspectionDate, endInspectionDate } }))
        issuesAdapter.updateMany(state, changes)
      }
      issuesAdapter.updateOne(state, action.payload);
    },
  },
});

export const { deleteIssue, addIssue, setAllIssues, setReportDate, changeIssue } =
  issuesSlice.actions;
export default issuesSlice.reducer;

const baseSelectors = issuesAdapter.getSelectors((state: RootState) => state.issues);

export const {
  selectAll: selectAllIssues, // Возвращает МАССИВ всех рекомендаций (уже готовый для .map)
  selectById: selectIssueById,
  selectTotal: selectTotalIssues,
} = baseSelectors;

// 1. Простые селекторы для получения "сырых" данных из стейта
const selectReportDate = (state: RootState) => state.issues.reportDate;

// 2. Умный мемоизированный селектор (компоненты будут вызывать его)
export const selectIssuesWithStatuses = createSelector(
  [selectAllIssues, selectReportDate],
  (allIssues, reportDate) => {
    // Этот код сработает ТОЛЬКО если изменился массив allIssues или изменилась reportDate.
    // В остальное время React Redux будет мгновенно отдавать готовый кэшированный результат.
    return allIssues.map((issue) => ({
      ...issue,
      status: getStatus(
        issue.scheduledDate,
        issue.executionDate,
        reportDate,
        issue.isRemoved ?? false,
      ), // рассчитываем статус для каждой задачи
    }));
  },
);
