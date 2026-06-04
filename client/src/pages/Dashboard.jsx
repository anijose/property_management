import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { PROPERTIES } from '../data/propertiesList';
import { useParsedEntries } from '../hooks/useParsedEntries';

const fmt = (n) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 0, maximumFractionDigits: 0 });

export default function Dashboard() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Investment Properties</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {PROPERTIES.map((prop) => (
          <PropertyPanel key={prop.id} property={prop} />
        ))}
      </div>
    </div>
  );
}

function PropertyPanel({ property }) {
  const pid = property.id;
  const [marketValue, setMarketValue] = useState(null);
  const { mergedAnnualData, mergedNetCost, refetch } = useParsedEntries(pid);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    axios.get(`/api/market-value?propertyId=${pid}`)
      .then((res) => setMarketValue(res.data))
      .catch(() => setMarketValue({ value: null }));
  }, [pid]);

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden flex flex-col">
      {/* Property image */}
      <img src={property.image} alt={property.address} className="w-full h-52 object-cover" />
      <div className="px-4 py-3 border-b border-gray-100">
        <a href={property.domainUrl} target="_blank" rel="noopener noreferrer"
          className="text-base font-semibold text-blue-600 hover:text-blue-800 hover:underline">
          {property.address}
        </a>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 p-4 flex-1">
        <MetricCard title="Purchase Cost" to={`/${pid}/purchase-cost`}>
          <p className="text-lg font-bold">{fmt(property.purchaseCost.total)}</p>
        </MetricCard>

        <MetricCard title="Net Income / FY" to={`/${pid}/net-income`}>
          <div className="space-y-0.5">
            {mergedAnnualData.map((y) => (
              <div key={y.year} className="flex justify-between text-xs">
                <span className="text-gray-500">{y.year}{y.parsedOnly && y.expenseItems.length === 0 ? ' *' : ''}</span>
                <span className={`font-semibold ${y.net < 0 ? 'text-red-600' : 'text-green-600'}`}>{fmt(y.net)}</span>
              </div>
            ))}
            {mergedAnnualData.some((y) => y.parsedOnly && y.expenseItems.length === 0) && (
              <p className="text-xs text-gray-400">* Rental income only</p>
            )}
          </div>
        </MetricCard>

        <MetricCard title="Net Cost" to={`/${pid}/net-cost`}>
          <p className={`text-lg font-bold ${mergedNetCost.totalNet < 0 ? 'text-red-600' : 'text-green-600'}`}>
            {fmt(mergedNetCost.totalNet)}
          </p>
        </MetricCard>

        <MetricCard title="Value &amp; Loan" to={`/${pid}/market-value`}>
          <MarketValueSummary data={marketValue} />
        </MetricCard>
      </div>

      {/* Update button */}
      <div className="px-4 pb-4 flex justify-end">
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-gray-100 transition-colors">
          ↺ Update
        </button>
      </div>

      {showModal && (
        <UpdateModal propertyId={pid} onClose={() => setShowModal(false)} onImported={refetch} />
      )}
    </div>
  );
}

function MetricCard({ title, to, children }) {
  return (
    <Link to={to}
      className="block bg-gray-50 rounded-xl p-3 hover:bg-blue-50 hover:shadow-sm transition-all group border border-gray-100">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">{title}</p>
      <div className="text-gray-800 group-hover:text-blue-700 transition-colors">{children}</div>
      <p className="text-xs text-blue-400 mt-2 group-hover:text-blue-600">View details →</p>
    </Link>
  );
}

function MarketValueSummary({ data }) {
  if (!data) return <p className="text-gray-400 text-xs">Loading…</p>;
  return (
    <div className="space-y-1.5">
      <div>
        <p className="text-xs text-gray-400">Market Value</p>
        {data.value
          ? <p className="text-base font-bold">{fmt(data.value)}</p>
          : <p className="text-gray-400 text-xs italic">Not set</p>}
        {data.value && data.asOf && <p className="text-xs text-gray-400">As of {new Date(data.asOf).toLocaleDateString('en-AU')}</p>}
      </div>
      <div>
        <p className="text-xs text-gray-400">Current Loan</p>
        {data.loanAmount
          ? <p className="text-base font-bold text-orange-600">{fmt(data.loanAmount)}</p>
          : <p className="text-gray-400 text-xs italic">Not set</p>}
      </div>
    </div>
  );
}

const fmtAmt = (n) => `$${Number(n).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function UpdateModal({ propertyId, onClose, onImported }) {
  const [statements, setStatements] = useState(null);
  const [expenses, setExpenses]     = useState(null);
  const [selectedStmts, setSelectedStmts] = useState(new Set());
  const [selectedExp, setSelectedExp]     = useState(new Set());
  const [importing, setImporting] = useState(false);
  const [result, setResult]       = useState(null);

  useEffect(() => {
    Promise.all([
      axios.get(`/api/statements?propertyId=${propertyId}`),
      axios.get(`/api/expenses?propertyId=${propertyId}`),
    ]).then(([sRes, eRes]) => {
      const newStmts = sRes.data.filter((s) => !s.processed);
      const newExp   = eRes.data.filter((e) => !e.processed);
      setStatements(newStmts);
      setExpenses(newExp);
      setSelectedStmts(new Set(newStmts.map((s) => s.filename)));
      setSelectedExp(new Set(newExp.map((e) => e.key)));
    });
  }, [propertyId]);

  const toggleStmt = (f) => setSelectedStmts((p) => { const n = new Set(p); n.has(f) ? n.delete(f) : n.add(f); return n; });
  const toggleExp  = (k) => setSelectedExp ((p) => { const n = new Set(p); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const totalSelected = selectedStmts.size + selectedExp.size;

  const handleImport = async () => {
    setImporting(true);
    const [sRes, eRes] = await Promise.all([
      selectedStmts.size > 0
        ? axios.post(`/api/statements/import?propertyId=${propertyId}`, { filenames: [...selectedStmts] })
        : Promise.resolve({ data: { imported: 0, errors: [] } }),
      selectedExp.size > 0
        ? axios.post(`/api/expenses/import?propertyId=${propertyId}`, { keys: [...selectedExp] })
        : Promise.resolve({ data: { imported: 0 } }),
    ]);
    setResult({ stmts: sRes.data, exp: eRes.data });
    setImporting(false);
    onImported();
  };

  const loading    = statements === null || expenses === null;
  const nothingNew = !loading && statements.length === 0 && expenses.length === 0;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Update Financial Data</h2>

        {result ? (
          <div>
            <p className="text-green-700 font-medium">
              {result.stmts.imported + result.exp.imported > 0
                ? `Imported ${result.stmts.imported} statement${result.stmts.imported !== 1 ? 's' : ''} and ${result.exp.imported} expense entr${result.exp.imported !== 1 ? 'ies' : 'y'}.`
                : 'Nothing was imported.'}
            </p>
            {result.stmts.errors?.length > 0 && (
              <ul className="mt-2 text-sm text-red-600">
                {result.stmts.errors.map((e) => <li key={e.filename}>{e.filename}: {e.error}</li>)}
              </ul>
            )}
            <button onClick={onClose} className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700">Done</button>
          </div>
        ) : loading ? (
          <p className="text-gray-400">Loading…</p>
        ) : nothingNew ? (
          <div>
            <p className="text-gray-500">No new data found.</p>
            <button onClick={onClose} className="mt-4 text-gray-500 hover:text-gray-700 font-medium">Close</button>
          </div>
        ) : (
          <div>
            {statements.length > 0 && (
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Rental Statements ({statements.length} new)
                </h3>
                <ul className="space-y-2">
                  {statements.map((s) => (
                    <li key={s.filename} className="flex items-center gap-3">
                      <input type="checkbox" id={`${propertyId}-${s.filename}`} checked={selectedStmts.has(s.filename)}
                        onChange={() => toggleStmt(s.filename)} className="w-4 h-4 accent-blue-600" />
                      <label htmlFor={`${propertyId}-${s.filename}`} className="text-sm text-gray-800 cursor-pointer">
                        Statement #{s.statementNumber}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {expenses.length > 0 && (
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Expenses from Excel ({expenses.length} new)
                </h3>
                <ul className="space-y-2">
                  {expenses.map((e) => (
                    <li key={e.key} className="flex items-center gap-3">
                      <input type="checkbox" id={`${propertyId}-${e.key}`} checked={selectedExp.has(e.key)}
                        onChange={() => toggleExp(e.key)} className="w-4 h-4 accent-blue-600" />
                      <label htmlFor={`${propertyId}-${e.key}`} className="text-sm text-gray-800 cursor-pointer flex justify-between w-full pr-1">
                        <span>{e.description} — {e.month}</span>
                        <span className="text-red-700 font-medium ml-2">{fmtAmt(e.amount)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex gap-3 pt-1">
              <button onClick={handleImport} disabled={totalSelected === 0 || importing}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-40">
                {importing ? 'Importing…' : `Import ${totalSelected} Selected`}
              </button>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg font-medium">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
