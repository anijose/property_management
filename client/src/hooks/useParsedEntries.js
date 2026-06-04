import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getPropertyById } from '../data/propertiesList';

export function useParsedEntries(propertyId) {
  const [parsedIncome, setParsedIncome] = useState([]);
  const [parsedExpenses, setParsedExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = useCallback(() => {
    setLoading(true);
    Promise.all([
      axios.get(`/api/parsed-entries?propertyId=${propertyId}`),
      axios.get(`/api/parsed-expenses?propertyId=${propertyId}`),
    ])
      .then(([incRes, expRes]) => {
        setParsedIncome(incRes.data);
        setParsedExpenses(expRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [propertyId]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const prop = getPropertyById(propertyId);
  const baseAnnualData = prop?.annualData ?? [];
  const baseNetCost    = prop?.netCost    ?? { years: [], totalExpenses: 0, totalIncome: 0, totalNet: 0 };

  const mergedAnnualData = buildMergedAnnualData(baseAnnualData, parsedIncome, parsedExpenses);
  const mergedNetCost    = buildMergedNetCost(baseNetCost, mergedAnnualData);

  return { mergedAnnualData, mergedNetCost, loading, refetch: fetchEntries };
}

function buildMergedAnnualData(base, incomeEntries, expenseEntries) {
  const yearMap = new Map(
    base.map((y) => [y.year, { ...y, incomeItems: [...y.incomeItems], expenseItems: [...y.expenseItems] }])
  );

  for (const entry of incomeEntries) {
    const item = { date: entry.month, description: entry.description, amount: entry.amount };
    if (yearMap.has(entry.year)) {
      const yr = yearMap.get(entry.year);
      yr.incomeItems.push(item);
      yr.totalIncome = +(yr.totalIncome + entry.amount).toFixed(2);
      yr.net = +(yr.totalIncome - yr.totalExpenses).toFixed(2);
    } else {
      yearMap.set(entry.year, {
        year: entry.year, totalIncome: entry.amount, totalExpenses: 0, net: entry.amount,
        incomeItems: [item], expenseItems: [], parsedOnly: true,
      });
    }
  }

  for (const entry of expenseEntries) {
    const item = { date: entry.month, description: entry.description, amount: entry.amount };
    if (yearMap.has(entry.year)) {
      const yr = yearMap.get(entry.year);
      yr.expenseItems.push(item);
      yr.totalExpenses = +(yr.totalExpenses + entry.amount).toFixed(2);
      yr.net = +(yr.totalIncome - yr.totalExpenses).toFixed(2);
    } else {
      yearMap.set(entry.year, {
        year: entry.year, totalIncome: 0, totalExpenses: entry.amount, net: -entry.amount,
        incomeItems: [], expenseItems: [item], parsedOnly: true,
      });
    }
  }

  const baseYears = base.map((y) => yearMap.get(y.year));
  const newYears  = [...yearMap.values()]
    .filter((y) => !base.some((b) => b.year === y.year))
    .sort((a, b) => a.year.localeCompare(b.year));

  return [...baseYears, ...newYears];
}

function buildMergedNetCost(base, mergedAnnualData) {
  const annualMap = new Map(mergedAnnualData.map((y) => [y.year, y]));

  const updatedBaseYears = base.years.map((baseYear) => {
    const match = annualMap.get(baseYear.period);
    if (!match) return baseYear;
    return { period: baseYear.period, expenses: match.totalExpenses, income: match.totalIncome, net: match.net };
  });

  const basePeriods = new Set(base.years.map((y) => y.period));
  const newYears = mergedAnnualData
    .filter((y) => y.parsedOnly && !basePeriods.has(y.year))
    .map((y) => ({ period: y.year, expenses: y.totalExpenses, income: y.totalIncome, net: y.net }));

  const allYears     = [...updatedBaseYears, ...newYears];
  const totalIncome  = +allYears.reduce((s, y) => s + y.income, 0).toFixed(2);
  const totalExpenses= +allYears.reduce((s, y) => s + y.expenses, 0).toFixed(2);

  return { ...base, years: allYears, totalIncome, totalExpenses, totalNet: +(totalIncome - totalExpenses).toFixed(2) };
}
