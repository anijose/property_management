import { useState } from 'react';
import { useParams } from 'react-router-dom';
import BackLink from '../components/BackLink';
import { useParsedEntries } from '../hooks/useParsedEntries';
import { getPropertyById } from '../data/propertiesList';

const fmt = (n) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });

function TransactionTable({ items, type }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-4">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left px-4 py-2 text-gray-600 font-medium">Date</th>
            <th className="text-left px-4 py-2 text-gray-600 font-medium">Description</th>
            <th className="text-right px-4 py-2 text-gray-600 font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50">
              <td className="px-4 py-2 text-gray-500 whitespace-nowrap">{row.date}</td>
              <td className="px-4 py-2 text-gray-800">{row.description}</td>
              <td className={`px-4 py-2 text-right font-medium ${type === 'income' ? 'text-green-700' : 'text-red-700'}`}>
                {fmt(row.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function NetIncomePage() {
  const { propertyId } = useParams();
  const property = getPropertyById(propertyId);
  const { mergedAnnualData } = useParsedEntries(propertyId);
  const [activeTab, setActiveTab] = useState(null);

  if (!property) return <div className="p-8 text-red-600">Property not found.</div>;

  const activeYear = activeTab ?? mergedAnnualData[0]?.year;
  const year = mergedAnnualData.find((y) => y.year === activeYear) ?? mergedAnnualData[0];

  if (!year) return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <BackLink />
      <p className="text-sm text-gray-500 mb-1">{property.address}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Net Income by Year</h1>
      <p className="text-gray-500">No data yet. Use the Update button on the dashboard to import rental statements.</p>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <BackLink />
      <p className="text-sm text-gray-500 mb-1">{property.address}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Net Income by Financial Year</h1>
      <p className="text-gray-500 mb-6">Rental income and tax returns vs. ongoing property expenses. Financial year: 1 July – 30 June.</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {mergedAnnualData.map((y) => (
          <button key={y.year} onClick={() => setActiveTab(y.year)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeYear === y.year ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}>
            {y.year}
          </button>
        ))}
      </div>

      {year.parsedOnly && year.expenseItems.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4 text-sm text-amber-700">
          Rental income only — mortgage interest and other expenses not yet recorded for this year.
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[['Gross Income', year.totalIncome, 'text-green-700'], ['Gross Expenses', year.totalExpenses, 'text-red-700'], ['Net', year.net, year.net < 0 ? 'text-red-600' : 'text-green-600']].map(([label, val, cls]) => (
          <div key={label} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
            <p className={`text-lg font-bold mt-1 ${cls}`}>{fmt(val)}</p>
          </div>
        ))}
      </div>

      <h2 className="text-base font-semibold text-gray-700 mt-4">Income</h2>
      <TransactionTable items={year.incomeItems} type="income" />

      {year.expenseItems.length > 0 && (
        <>
          <h2 className="text-base font-semibold text-gray-700 mt-6">Expenses</h2>
          <TransactionTable items={year.expenseItems} type="expense" />
        </>
      )}
    </div>
  );
}
