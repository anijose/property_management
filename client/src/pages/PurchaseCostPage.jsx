import { useParams } from 'react-router-dom';
import BackLink from '../components/BackLink';
import { getPropertyById } from '../data/propertiesList';

const fmt = (n) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });

export default function PurchaseCostPage() {
  const { propertyId } = useParams();
  const property = getPropertyById(propertyId);
  if (!property) return <div className="p-8 text-red-600">Property not found.</div>;
  const { purchaseCost } = property;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <BackLink />
      <p className="text-sm text-gray-500 mb-1">{property.address}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Total Purchase Cost</h1>
      <p className="text-gray-500 mb-6">All costs incurred to acquire the property.</p>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Item</th>
              <th className="text-right px-6 py-3 text-gray-600 font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {purchaseCost.breakdown.map((row) => (
              <tr key={row.item} className="hover:bg-gray-50">
                <td className="px-6 py-3 text-gray-800">{row.item}</td>
                <td className="px-6 py-3 text-right text-gray-800">{fmt(row.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50 border-t-2 border-gray-300">
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">Total</td>
              <td className="px-6 py-4 text-right font-bold text-gray-900">{fmt(purchaseCost.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
