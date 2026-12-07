import assert from 'node:assert/strict'
import test from 'node:test'
import { freshSession, matchingFamilies, createSampleWaiver, addVisit } from '../docs/model.mjs'

test('staff can find a fictional child and assign an admission pass and add-ons', () => {
  const session = freshSession()
  const [family] = matchingFamilies(session.families, 'morgan may')
  const selection = { familyId: family.id, childId: 'maya', passId: 'hour', addonIds: ['zip', 'spider'] }
  const result = addVisit(session, selection, new Date('2026-12-07T18:40:00Z'))
  assert.deepEqual(result.visits.map(visit => [visit.name, visit.pass, visit.addons, visit.endsAt]), [
    ['Maya Morgan', '1 Hour', ['Zipline', 'Spider Jump'], '2026-12-07T19:40:00.000Z'],
  ])
  assert.equal(addVisit(result, selection), null)
  assert.equal(addVisit(session, { ...selection, childId: 'nora' }), null)
  assert.equal(addVisit(session, { ...selection, passId: 'unknown' }), null)
})

test('adding a sample waiver enables check-in and reset removes demo changes', () => {
  const base = freshSession()
  const withWaiver = createSampleWaiver(base, 'patel')
  assert.equal(matchingFamilies(withWaiver.families, 'Rina')[0].guardian, 'Sam Patel')
  assert.equal(createSampleWaiver(withWaiver, 'patel'), null)
  assert.equal(createSampleWaiver(base, 'unknown'), null)
  const result = addVisit(withWaiver, { familyId: 'patel', childId: 'rina', passId: 'day', addonIds: ['spider'] })
  assert.equal(result.visits[0].pass, 'All Day')
  assert.equal(result.visits[0].endsAt, null)
  assert.deepEqual(freshSession(), base)
  assert.equal(base.visits.length, 0)
})
