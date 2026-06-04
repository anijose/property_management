import { useParams } from 'react-router-dom';
import BackLink from '../components/BackLink';
import { useParsedEntries } from '../hooks/useParsedEntries';
import { getPropertyById } from '../data/propertiesList';

const fmt = (n) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 0, maximumFractionDigits: 0 });

export default function NetCostPage() {
  const { propertyId } = useParams();
  const property = getPropertyById(propertyId);
  const { mergedNetCost } = useParsedEntries(propertyId);

  if (!property) return <div className="p-8 text-red-600">Property not found.</div>;

  let runningExpenses = 0, runningIncome = 0;
  const rows = mergedNetCost.years.map((y) => {
    runningExpenses += y.expenses;
    runningIncome   += y.income;
    return { ...y, cumulativeNet: +(runningIncome - runningExpenses).toFixed(2) };
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <BackLink />
      <p className="text-sm text-gray-500 mb-1">{property.address}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Net Cost</h1>
      <p className="text-gray-500 mb-6">
        Total money spent on the property (including purchase) minus all income received.
      </p>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left  px-4 py-3 text-gray-600 font-medium">Period</th>
              <th className="text-right px-4 py-3 text-gray-600 font-medium">Expenses</th>
              <th className="text-right px-4 py-3 text-gray-600 font-medium">Income</th>
              <th className="text-right px-4 py-3 text-gray-600 font-medium">Period Net</th>
              <th className="text-right px-4 py-3 text-gray-600 font-medium">Running Net</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr key={row.period} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-800 font-medium">{row.period}</td>
                <td className="px-4 py-3 text-right text-red-700">{fmt(row.expenses)}</td>
                <td className="px-4 py-3 text-right text-green-700">{fmt(row.income)}</td>
                <td className={`px-4 py-3 text-right font-medium ${row.net < 0 ? 'text-red-600' : 'text-green-600'}`}>{fmt(row.net)}</td>
                <td className={`px-4 py-3 text-right font-semibold ${row.cumulativeNet < 0 ? 'text-red-700' : 'text-green-700'}`}>{fmt(row.cumulativeNet)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50 border-t-2 border-gray-300">
            <tr>
              <td className="px-4 py-4 font-bold text-gray-900">Total</td>
              <td className="px-4 py-4 text-right font-bold text-red-700">{fmt(mergedNetCost.totalExpenses)}</td>
              <td className="px-4 py-4 text-right font-bold text-green-700">{fmt(mergedNetCost.totalIncome)}</td>
              <td className="px-4 py-4 text-right font-bold text-red-700">{fmt(mergedNetCost.totalNet)}</td>
              <td className="px-4 py-4 text-right font-bold text-red-700">{fmt(mergedNetCost.totalNet)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
