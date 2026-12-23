import { useState } from 'react'

const VERSION = '3.0'

const TABS = ['Clients', 'Factures', 'Formations']

export default function App() {
  const [activeTab, setActiveTab] = useState(TABS[0])

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2 className="sidebar-title">Menu</h2>
        <nav>
          {TABS.map((tab) => (
            <button
              key={tab}
              className={tab === activeTab ? 'tab active' : 'tab'}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </aside>
      <main className="app">
        <h1>{activeTab}</h1>
        <p>Version {VERSION}</p>
      </main>
    </div>
  )
}
