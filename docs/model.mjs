export const passes = [
  { id: 'hour', name: '1 Hour', description: 'Timed play', color: 'violet', icon: '◷' },
  { id: 'day', name: 'All Day', description: 'Open play', color: 'mint', icon: '☀' },
  { id: 'ultimate', name: 'Ultimate', description: 'Admission tier', color: 'peach', icon: '◆' },
  { id: 'unlimited', name: 'Unlimited', description: 'Admission tier', color: 'blue', icon: '∞' },
]

export const addons = [
  { id: 'zip', name: 'Zipline', icon: '↗', color: 'mint' },
  { id: 'spider', name: 'Spider Jump', icon: '✧', color: 'peach' },
]

const seeds = [
  { id: 'morgan', name: 'Morgan family', guardian: 'Avery Morgan', color: 'violet', children: [{ id: 'maya', name: 'Maya Morgan' }, { id: 'leo', name: 'Leo Morgan' }] },
  { id: 'chen', name: 'Chen family', guardian: 'Jordan Chen', color: 'mint', children: [{ id: 'nora', name: 'Nora Chen' }] },
  { id: 'rivera', name: 'Rivera family', guardian: 'Alex Rivera', color: 'peach', children: [{ id: 'eli', name: 'Eli Rivera' }, { id: 'tess', name: 'Tess Rivera' }] },
]

export const sampleFamilies = [
  { id: 'patel', name: 'Patel family', guardian: 'Sam Patel', color: 'blue', children: [{ id: 'rina', name: 'Rina Patel' }, { id: 'dev', name: 'Dev Patel' }] },
  { id: 'brooks', name: 'Brooks family', guardian: 'Jamie Brooks', color: 'peach', children: [{ id: 'milo', name: 'Milo Brooks' }] },
  { id: 'park', name: 'Park family', guardian: 'Taylor Park', color: 'mint', children: [{ id: 'luna', name: 'Luna Park' }] },
]

export function freshSession() {
  return { families: structuredClone(seeds), visits: [] }
}

export function matchingFamilies(families, query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return families.filter(family => {
    const searchable = [family.name, family.guardian, ...family.children.map(child => child.name)].join(' ').toLowerCase()
    return words.every(word => searchable.includes(word))
  })
}

export function createSampleWaiver(session, familyId) {
  const family = sampleFamilies.find(record => record.id === familyId)
  if (!family || session.families.some(record => record.id === familyId)) return null
  return { ...session, families: [...session.families, structuredClone(family)] }
}

export function addVisit(session, selection, now = new Date()) {
  const family = session.families.find(record => record.id === selection.familyId)
  const child = family?.children.find(record => record.id === selection.childId)
  const pass = passes.find(record => record.id === selection.passId)
  if (!child || !pass || session.visits.some(visit => visit.childId === child.id)) return null
  const selectedAddons = addons.filter(addon => selection.addonIds.includes(addon.id)).map(addon => addon.name)
  const visit = {
    childId: child.id,
    name: child.name,
    family: family.name,
    pass: pass.name,
    color: pass.color,
    addons: selectedAddons,
    startedAt: now.toISOString(),
    endsAt: pass.id === 'hour' ? new Date(now.getTime() + 3600000).toISOString() : null,
  }
  return { ...session, visits: [visit, ...session.visits] }
}
