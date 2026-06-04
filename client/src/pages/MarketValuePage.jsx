import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import BackLink from '../components/BackLink';
import { getPropertyById } from '../data/propertiesList';

const fmt = (n) =>
  n?.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 0, maximumFractionDigits: 0 }) ?? '—';

export default function MarketValuePage() {
  const { propertyId } = useParams();
  const property = getPropertyById(propertyId);
  const [saved, setSaved]     = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({ value: '', asOf: '', notes: '', loanAmount: '' });
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    if (!property) return;
    axios.get(`/api/market-value?propertyId=${propertyId}`).then((res) => {
      setSaved(res.data);
      setForm({ value: res.data.value ?? '', asOf: res.data.asOf ?? '', notes: res.data.notes ?? '', loanAmount: res.data.loanAmount ?? '' });
      if (!res.data.value && !res.data.loanAmount) setEditing(true);
    });
  }, [propertyId]);

  if (!property) return <div className="p-8 text-red-600">Property not found.</div>;

  const handleSave = async () => {
    setSaving(true);
    const res = await axios.post(`/api/market-value?propertyId=${propertyId}`, form);
    setSaved(res.data);
    setEditing(false);
    setSaving(false);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <BackLink />
      <p className="text-sm text-gray-500 mb-1">{property.address}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Market Value &amp; Loan</h1>
      <p className="text-gray-500 mb-6">Manually updated from domain.com.au or your own estimate.</p>

      {!editing && (saved?.value || saved?.loanAmount) && (
        <div className="bg-white rounded-2xl shadow-md p-6 mb-4 space-y-4">
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-wide mb-1">Estimated Market Value</p>
            {saved.value
              ? <p className="text-4xl font-bold text-gray-900">{fmt(saved.value)}</p>
              : <p className="text-gray-400 italic">Not set</p>}
            {saved.asOf && (
              <p className="text-gray-500 mt-1 text-sm">
                As of {new Date(saved.asOf).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            )}
            {saved.notes && <p className="text-gray-600 mt-2 text-sm">{saved.notes}</p>}
          </div>
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500 uppercase tracking-wide mb-1">Current Loan Amount</p>
            {saved.loanAmount
              ? <p className="text-4xl font-bold text-orange-600">{fmt(saved.loanAmount)}</p>
              : <p className="text-gray-400 italic">Not set</p>}
          </div>
          {saved.value && saved.loanAmount && (
            <div className="border-t border-gray-100 pt-4">
              <p className="text-sm text-gray-500 uppercase tracking-wide mb-1">Equity</p>
              <p className={`text-2xl font-bold ${saved.value - saved.loanAmount >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                {fmt(saved.value - saved.loanAmount)}
              </p>
            </div>
          )}
          <button onClick={() => setEditing(true)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Update →
          </button>
        </div>
      )}

      {editing && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="font-semibold text-gray-700 mb-4">{saved?.value ? 'Update Market Value' : 'Set Market Value'}</h2>
          <div className="space-y-4">
            {[
              { label: 'Estimated Market Value (AUD)', key: 'value', type: 'number', placeholder: 'e.g. 750000' },
              { label: 'As of Date', key: 'asOf', type: 'date', placeholder: '' },
              { label: 'Notes (optional)', key: 'notes', type: 'text', placeholder: 'e.g. Domain.com.au estimate' },
              { label: 'Current Loan Amount (AUD)', key: 'loanAmount', type: 'number', placeholder: 'e.g. 500000' },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
                <input type={type} value={form[key]} placeholder={placeholder}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            ))}
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} disabled={!form.value || saving}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-40 transition-colors">
                {saving ? 'Saving…' : 'Save'}
              </button>
              {saved?.value && (
                <button onClick={() => setEditing(false)} className="text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg font-medium">Cancel</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
