import React, { useState } from 'react';
import { leadsApi } from '../../services/api';
import { FileSpreadsheet, Upload, CheckCircle2, AlertTriangle, X, Download, FileCheck } from 'lucide-react';

export const CSVImportModal = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [file, setFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState(null);

  const sampleCsvContent = `name,phone,email,company,source,priority
Vikram Singhania,+1 415-555-0211,vikram@singhaniagroup.com,Singhania Enterprises,Inbound,HIGH
Pooja Hegde,+1 415-555-0212,pooja@summithomes.in,Summit Real Estate,Website,HIGH
Rahul Dravid,+1 415-555-0213,rahul@dravidacademy.org,Dravid Sports,Referral,MEDIUM
Kavita Desai,+1 415-555-0214,kavita@desaimedia.com,Desai Media Works,Cold Call,LOW`;

  const downloadSampleTemplate = () => {
    const blob = new Blob([sampleCsvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'callpulse_sample_leads.csv';
    a.click();
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setResult(null);

    // Read and parse preview client side
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length > 1) {
        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        const rows = lines.slice(1, 10).map((line, idx) => {
          const vals = line.split(',').map((v) => v.trim());
          const obj = { id: idx + 1 };
          headers.forEach((h, i) => {
            obj[h] = vals[i] || '';
          });
          obj.isValid = !!(obj.name && obj.phone);
          return obj;
        });
        setPreviewRows(rows);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await leadsApi.importCsv(formData);
      setResult(res.data);
      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      console.error('CSV import failed', err);
      alert('Failed to upload and import CSV file. Please check format.');
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-gray-900 dark:text-white flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-700 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-xs">
              <FileSpreadsheet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Import Leads via CSV / Excel</h3>
              <p className="text-xs text-emerald-100 dark:text-slate-400">
                Bulk upload prospective customer lists into CallPulse AI
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Download Sample & Upload Zone */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40">
            <div>
              <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-300">Supported Headers</h4>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                <code>name</code>, <code>phone</code>, <code>email</code>, <code>company</code>, <code>source</code>, <code>priority</code>
              </p>
            </div>
            <button
              onClick={downloadSampleTemplate}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-semibold flex items-center space-x-1.5 shadow-xs hover:bg-emerald-50 dark:hover:bg-slate-700 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sample CSV</span>
            </button>
          </div>

          {/* File Picker Drag & Drop Box */}
          <div className="border-2 border-dashed border-gray-300 dark:border-slate-700 hover:border-emerald-500 rounded-3xl p-6 text-center transition-colors">
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileChange}
              className="hidden"
              id="csv-file-input"
            />
            <label htmlFor="csv-file-input" className="cursor-pointer flex flex-col items-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Upload className="w-6 h-6 animate-bounce" />
              </div>
              <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                {file ? file.name : 'Click to upload or drag & drop CSV file'}
              </p>
              <p className="text-[10px] text-gray-500 dark:text-slate-400">
                UTF-8 encoded .csv files up to 10MB
              </p>
            </label>
          </div>

          {/* Preview Table */}
          {previewRows.length > 0 && !result && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-emerald-500" />
                  Preview (First {previewRows.length} rows)
                </span>
                <span className="text-[11px] text-gray-500 dark:text-slate-400">
                  {previewRows.filter(r => r.isValid).length} Valid • {previewRows.filter(r => !r.isValid).length} Invalid
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-slate-800 max-h-48">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                    <tr>
                      <th className="p-2">Status</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Phone</th>
                      <th className="p-2">Company</th>
                      <th className="p-2">Email</th>
                      <th className="p-2">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-slate-800 bg-white dark:bg-slate-900/60">
                    {previewRows.map((r, i) => (
                      <tr key={i} className={!r.isValid ? 'bg-rose-50/50 dark:bg-rose-950/20' : ''}>
                        <td className="p-2">
                          {r.isValid ? (
                            <span className="text-emerald-500 font-semibold">Valid</span>
                          ) : (
                            <span className="text-rose-500 font-semibold">Missing Name/Phone</span>
                          )}
                        </td>
                        <td className="p-2 font-medium">{r.name || '-'}</td>
                        <td className="p-2">{r.phone || '-'}</td>
                        <td className="p-2">{r.company || '-'}</td>
                        <td className="p-2 text-gray-400">{r.email || '-'}</td>
                        <td className="p-2">{r.source || 'CSV'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Import Result Screen */}
          {result && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
              <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Import Successfully Completed!</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-slate-300">
                Added <strong className="text-emerald-600 dark:text-emerald-400">{result.imported_count} new leads</strong> to your database.
                {result.failed_count > 0 && ` (${result.failed_count} failed records)`}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 dark:bg-slate-950 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {result ? 'Close' : 'Cancel'}
          </button>
          {!result && (
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{isUploading ? 'Validating & Importing...' : 'Import Leads into Database'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
