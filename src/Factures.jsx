import { useEffect, useState } from 'react'
import { loadFactures, saveFactures, STORAGE_KEY } from './facturesStorage.js'

const STATUTS = {
  brouillon: 'Brouillon',
  envoyee: 'Envoyée',
  payee: 'Payée',
}

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

function formatDate(isoDate) {
  return isoDate.split('-').reverse().join('/')
}

function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function nextNumero(factures) {
  const prefix = `FAC-${new Date().getFullYear()}-`
  const used = factures
    .filter((f) => f.numero.startsWith(prefix))
    .map((f) => Number(f.numero.slice(prefix.length)))
    .filter(Number.isInteger)
  return prefix + String(Math.max(0, ...used) + 1).padStart(3, '0')
}

// crypto.randomUUID n'est pas disponible en http hors localhost.
function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function FactureForm({ facture, factures, onSave, onCancel }) {
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const numero = data.get('numero').trim()
    const client = data.get('client').trim()

    if (!numero || !client) {
      setError('Le numéro et le client sont obligatoires.')
      return
    }
    if (factures.some((f) => f.id !== facture?.id && f.numero === numero)) {
      setError(`La facture ${numero} existe déjà.`)
      return
    }

    onSave({
      id: facture?.id ?? newId(),
      numero,
      client,
      date: data.get('date'),
      montant: Number(data.get('montant')),
      statut: data.get('statut'),
    })
  }

  return (
    <form className="facture-form" onSubmit={handleSubmit}>
      <h2>{facture ? `Modifier ${facture.numero}` : 'Nouvelle facture'}</h2>
      <label>
        Numéro
        <input name="numero" required defaultValue={facture?.numero ?? nextNumero(factures)} />
      </label>
      <label>
        Client
        <input name="client" required autoFocus defaultValue={facture?.client} />
      </label>
      <label>
        Date
        <input name="date" type="date" required defaultValue={facture?.date ?? today()} />
      </label>
      <label>
        Montant (€)
        <input
          name="montant"
          type="number"
          min="0"
          step="0.01"
          required
          defaultValue={facture?.montant}
        />
      </label>
      <label>
        Statut
        <select name="statut" defaultValue={facture?.statut ?? 'brouillon'}>
          {Object.entries(STATUTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Enregistrer
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  )
}

export default function Factures() {
  const [factures, setFactures] = useState(loadFactures)
  // null : formulaire fermé, 'new' : création, sinon id de la facture modifiée
  const [editing, setEditing] = useState(null)
  const [saveFailed, setSaveFailed] = useState(false)

  // Reprend les changements faits dans un autre onglet du navigateur.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === STORAGE_KEY || event.key === null) setFactures(loadFactures())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  function update(next) {
    setFactures(next)
    setSaveFailed(!saveFactures(next))
  }

  function handleSave(facture) {
    const exists = factures.some((f) => f.id === facture.id)
    update(
      exists
        ? factures.map((f) => (f.id === facture.id ? facture : f))
        : [...factures, facture],
    )
    setEditing(null)
  }

  function handleDelete(facture) {
    if (!window.confirm(`Supprimer la facture ${facture.numero} ?`)) return
    update(factures.filter((f) => f.id !== facture.id))
    if (editing === facture.id) setEditing(null)
  }

  const sorted = [...factures].sort(
    (a, b) => b.date.localeCompare(a.date) || b.numero.localeCompare(a.numero),
  )

  return (
    <section className="factures">
      <header className="factures-header">
        <h1>Factures</h1>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          Nouvelle facture
        </button>
      </header>

      {saveFailed && (
        <p className="form-error" role="alert">
          Le navigateur n'a pas pu enregistrer : vos changements seront perdus à la fermeture.
        </p>
      )}

      {editing !== null && (
        <FactureForm
          key={editing}
          facture={factures.find((f) => f.id === editing)}
          factures={factures}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {sorted.length === 0 ? (
        <p className="factures-empty">Aucune facture pour le moment.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Numéro</th>
                <th>Client</th>
                <th>Date</th>
                <th className="amount">Montant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((f) => (
                <tr key={f.id}>
                  <td>{f.numero}</td>
                  <td>{f.client}</td>
                  <td>{formatDate(f.date)}</td>
                  <td className="amount">{euros.format(f.montant)}</td>
                  <td>
                    <span className={`statut statut-${f.statut}`}>{STATUTS[f.statut]}</span>
                  </td>
                  <td className="row-actions">
                    <button
                      className="btn"
                      aria-label={`Modifier ${f.numero}`}
                      onClick={() => setEditing(f.id)}
                    >
                      Modifier
                    </button>
                    <button
                      className="btn btn-danger"
                      aria-label={`Supprimer ${f.numero}`}
                      onClick={() => handleDelete(f)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
