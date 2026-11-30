import React, { useState, useEffect } from 'react';
import { ModuleLoading } from '../components/ui/ModuleLoading.js';
import {
  Settings as SettingsIcon,
  Save,
  Download,
  Upload,
  Coins,
  Building,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { api, getBaseCurrency, getLocalDateInputValue } from '../services/api.js';
import { notify } from '../services/notifications.js';
import { Button, Field, Input, Textarea, PageHeader } from '../components/ui/index.js';

export const SettingsPage: React.FC = () => {
  const [org, setOrg] = useState<any>({});

  const [currencies, setCurrencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await api.getSettings();
      setOrg(res.organization || {});
      if (res.currencies) setCurrencies(res.currencies);
    } catch (err) {
      console.error('Failed to load settings', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org.id) return;
    try {
      await api.updateSettings(org);
      await loadSettings();
      setSavedSuccess(true);
      notify('Business settings saved.', 'success');
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Could not save settings', err);
    }
  };

  const handleRateChange = async (code: string, newRate: number) => {
    if (!Number.isFinite(newRate) || newRate <= 0) {
      notify('Enter an exchange rate greater than zero.', 'error');
      return;
    }
    try {
      await api.updateCurrency(code, newRate);
      loadSettings();
      notify('Exchange rate saved.', 'success');
    } catch (err) {
      console.error('Could not update exchange rate', err);
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const blob = await api.downloadBackup();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fpv-backup-${getLocalDateInputValue()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // The API request displays an error notification.
    }
  };

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const json = JSON.parse(reader.result as string);
        const res = await api.restoreBackup(json);
        notify(res.message || 'Legacy records imported.', 'success');
        window.location.reload();
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not import this backup file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  if (loading) return <ModuleLoading label="settings" />;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Enterprise Business Settings & Multi-Currency Engine"
        subtitle="Configure base location, fuel parameters, global exchange rates, and database backup / restore"
      />

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Settings successfully updated.</span>
        </div>
      )}

      {!loading && !org.id && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          No organization settings were returned for this account. Saving is disabled until the workspace is configured.
        </div>
      )}

      {/* Main Settings Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-xl shadow-xs p-5">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-4">
            <Building className="w-4 h-4 text-indigo-600" />
            <span>Organization Profile & Shoot Presets</span>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Business / Production Brand Name">
                <Input
                  type="text"
                  value={org.name || ''}
                  onChange={e => setOrg({ ...org, name: e.target.value })}
                />
              </Field>

              <Field label="Base Origin Location (Editable)">
                <Input
                  type="text"
                  value={org.base_city || ''}
                  onChange={e => setOrg({ ...org, base_city: e.target.value })}
                />
              </Field>

              <Field label={'Default Fuel Price (' + (org.currency_code || getBaseCurrency()) + ' / Litre)'}>
                <Input
                  type="number"
                  step="0.01"
                  value={org.fuel_price ?? ''}
                  onChange={e => setOrg({ ...org, fuel_price: Number(e.target.value) })}
                  className="font-mono"
                />
              </Field>

              <Field label="Default Vehicle Mileage (km / L)">
                <Input
                  type="number"
                  step="0.1"
                  value={org.default_mileage ?? ''}
                  onChange={e => setOrg({ ...org, default_mileage: Number(e.target.value) })}
                  className="font-mono"
                />
              </Field>

              <Field label="Phone / WhatsApp">
                <Input
                  type="text"
                  value={org.phone || ''}
                  onChange={e => setOrg({ ...org, phone: e.target.value })}
                />
              </Field>

              <Field label="Official Email">
                <Input
                  type="email"
                  value={org.email || ''}
                  onChange={e => setOrg({ ...org, email: e.target.value })}
                />
              </Field>

              <Field label="GSTIN / Tax Registration Number" className="sm:col-span-2">
                <Input
                  type="text"
                  value={org.gstin || ''}
                  onChange={e => setOrg({ ...org, gstin: e.target.value })}
                  className="font-mono"
                />
              </Field>

              <Field label="Registered Business Address" className="sm:col-span-2">
                <Textarea
                  rows={2}
                  value={org.address || ''}
                  onChange={e => setOrg({ ...org, address: e.target.value })}
                />
              </Field>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-200">
              <Button type="submit" icon={Save} disabled={loading || !org.id}>
                Save Business Settings
              </Button>
            </div>
          </form>
        </div>

        {/* Currency & Backup Panel */}
        <div className="space-y-6">
          {/* Multi-Currency Engine */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs p-5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-3">
              <Coins className="w-4 h-4 text-indigo-600" />
              <span>Multi-Currency Rates</span>
            </div>
            <p className="text-xs text-slate-500 mb-3">Base currency: <b className="text-indigo-600 font-bold">{org.currency_code || currencies.find(c => c.is_base)?.code || '—'}</b>. Rates are saved with each transaction.</p>

            <div className="space-y-2.5">
              {currencies.map(c => (
                <div key={c.code} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 font-mono">{c.code}</span>
                    <span className="text-slate-400 text-[11px] ml-1.5">({c.name})</span>
                  </div>
                  {c.is_base ? (
                    <span className="text-[10px] text-indigo-600 font-bold font-mono">1.00 (BASE)</span>
                  ) : (
                    <div className="flex items-center gap-1.5 font-mono">
                      <span className="text-slate-500 text-[10px]">1 {c.code} = {org.currency_code || 'base currency'}</span>
                      <input
                        type="number"
                        step="0.01"
                        defaultValue={c.default_exchange_rate}
                        onBlur={e => handleRateChange(c.code, Number(e.target.value))}
                        className="w-16 bg-white border border-slate-300 rounded px-1.5 py-0.5 text-right text-slate-900 font-semibold text-xs"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Database Backup & Restore */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs p-5 space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 text-sm">Data Backup & Migration</h3>
            <p className="text-slate-500">
              Download a snapshot of this workspace or import an older prototype JSON file.
            </p>

            <div className="space-y-2 pt-1">
              <Button
                onClick={handleDownloadBackup}
                variant="secondary"
                className="w-full"
              >
                <Download className="w-4 h-4 text-indigo-600" />
                <span>Export Full JSON Backup</span>
              </Button>

              <label className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium py-2 px-3 rounded-lg cursor-pointer transition-colors shadow-xs">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>Import Legacy JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileRestore}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
