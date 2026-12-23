export const STORAGE_KEY = 'git-training.factures'

export function loadFactures() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Renvoie false si le navigateur refuse l'enregistrement (stockage plein ou bloqué).
export function saveFactures(factures) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(factures))
    return true
  } catch {
    return false
  }
}
