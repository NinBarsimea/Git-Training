import { useState } from 'react'
import Factures from './Factures.jsx'

const VERSION = '3.0'

const TABS = ['Clients', 'Factures', 'Formations']

function ClientForm({ onCreate }) {
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [telephone, setTelephone] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!nom.trim()) return
    onCreate({ nom: nom.trim(), email: email.trim(), telephone: telephone.trim() })
    setNom('')
    setEmail('')
    setTelephone('')
  }

  return (
    <form className="client-form" onSubmit={handleSubmit}>
      <h2>Nouveau client</h2>
      <label>
        Nom
        <input
          type="text"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Nom du client"
          required
        />
      </label>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="client@exemple.com"
        />
      </label>
      <label>
        Téléphone
        <input
          type="tel"
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
          placeholder="06 12 34 56 78"
        />
      </label>
      <button type="submit">Créer le client</button>
    </form>
  )
}

function Clients() {
  const [clients, setClients] = useState([])

  return (
    <div className="clients">
      <ClientForm onCreate={(client) => setClients([...clients, client])} />
      {clients.length > 0 && (
        <ul className="client-list">
          {clients.map((client, i) => (
            <li key={i}>
              <strong>{client.nom}</strong>
              {client.email && <span> — {client.email}</span>}
              {client.telephone && <span> — {client.telephone}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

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
        {activeTab === 'Factures' ? <Factures /> : <h1>{activeTab}</h1>}
        {activeTab === 'Clients' ? <Clients /> : <p>Version {VERSION}</p>}
      </main>
    </div>
  )
}
