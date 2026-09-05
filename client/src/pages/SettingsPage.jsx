import { useState } from 'react';
import { GeneralSettings } from '../components/settings/GeneralSettings.jsx';
import { CategoriesManager } from '../components/settings/CategoriesManager.jsx';

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'categories', label: 'Categories' },
];

export function SettingsPage() {
  const [tab, setTab] = useState('general');

  return (
    <div className="page">
      <h1>Settings</h1>

      <div className="tab-row">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab-button${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && <GeneralSettings />}
      {tab === 'categories' && <CategoriesManager />}
    </div>
  );
}
