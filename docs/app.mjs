import { passes, addons, sampleFamilies, freshSession, matchingFamilies, createSampleWaiver, addVisit } from './model.mjs?v=2'

const byId = id => document.getElementById(id)
const form = byId('check-in-form')
const dialog = byId('waiver-dialog')
const search = byId('search')
const checkInButton = byId('check-in-button')
const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
let session = freshSession()
let familyId = session.families[0].id
let noticeTimeout

function element(tag, className = '', text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function say(message) {
  clearTimeout(noticeTimeout)
  byId('notification').textContent = message
  noticeTimeout = setTimeout(() => { byId('notification').textContent = '' }, 4500)
}

function choice({ type = 'radio', name, value, title, detail, color, icon, disabled }) {
  const label = element('label', 'choice')
  const input = element('input')
  Object.assign(input, { type, name, value, disabled: Boolean(disabled) })
  const body = element('span', 'choice-content')
  if (icon) {
    const graphic = element('span', 'choice-icon ' + color, icon)
    graphic.setAttribute('aria-hidden', 'true')
    body.append(graphic)
  }
  const copy = element('span')
  copy.append(element('span', 'choice-title', title))
  if (detail) copy.append(element('small', 'choice-helper', detail))
  const indicator = element('span', 'indicator')
  indicator.setAttribute('aria-hidden', 'true')
  body.append(copy, indicator)
  label.append(input, body)
  return label
}

function renderFamilies() {
  const matches = matchingFamilies(session.families, search.value)
  byId('result-count').textContent = String(matches.length)
  const buttons = matches.map(family => {
    const button = element('button', 'family-button')
    button.type = 'button'
    button.setAttribute('aria-pressed', String(familyId === family.id))
    const avatar = element('span', 'avatar ' + family.color, family.name.slice(0, 2).toUpperCase())
    avatar.setAttribute('aria-hidden', 'true')
    const label = element('span', 'family-wording')
    label.append(element('strong', '', family.name), element('small', '', family.children.map(child => child.name.split(' ')[0]).join(' · ')))
    const chevron = element('span', 'chevron', '›')
    chevron.setAttribute('aria-hidden', 'true')
    button.append(avatar, label, chevron)
    button.addEventListener('click', () => {
      if (familyId !== family.id) {
        familyId = family.id
        render()
      }
      const nextChild = form.querySelector('input[name="child"]:enabled')
      if (nextChild) nextChild.focus()
      else checkInHeading.focus()
    })
    return button
  })
  byId('families').replaceChildren(...(buttons.length ? buttons : [element('p', 'empty-search', 'No sample waivers match. Try another name or create one below.')]))
  byId('new-waiver').disabled = sampleFamilies.every(family => session.families.some(saved => saved.id === family.id))
}

const checkInHeading = byId('check-in-title')
checkInHeading.tabIndex = -1

function renderCheckIn() {
  const family = session.families.find(record => record.id === familyId)
  checkInHeading.textContent = family.name
  byId('guardian').textContent = 'Guardian: ' + family.guardian
  byId('children').replaceChildren(...family.children.map(child => {
    const checkedIn = session.visits.some(visit => visit.childId === child.id)
    return choice({ name: 'child', value: child.id, title: child.name, detail: checkedIn ? 'Checked in' : undefined, disabled: checkedIn })
  }))
  byId('passes').replaceChildren(...passes.map(pass => choice({
    name: 'pass', value: pass.id, title: pass.name, detail: pass.description, icon: pass.icon, color: pass.color,
  })))
  byId('addons').replaceChildren(...addons.map(addon => choice({
    type: 'checkbox', name: 'addons', value: addon.id, title: addon.name, icon: addon.icon, color: addon.color,
  })))
  renderSummary()
}

function selected() {
  const data = new FormData(form)
  return { familyId, childId: data.get('child'), passId: data.get('pass'), addonIds: data.getAll('addons') }
}

function renderSummary() {
  const selection = selected()
  const family = session.families.find(record => record.id === familyId)
  const child = family.children.find(record => record.id === selection.childId)
  const pass = passes.find(record => record.id === selection.passId)
  const allCheckedIn = family.children.every(record => session.visits.some(visit => visit.childId === record.id))
  const extras = addons.filter(addon => selection.addonIds.includes(addon.id)).map(addon => addon.name)
  checkInButton.disabled = !child || !pass
  let summary = 'Select a child and an admission pass.'
  if (allCheckedIn) summary = 'Everyone in this family is checked in.'
  else if (child) summary = child.name + ' · ' + (pass ? [pass.name, ...extras].join(' + ') : 'Choose a pass')
  byId('summary').textContent = summary
}

function renderVisits() {
  const count = session.visits.length
  byId('visit-count').textContent = count + (count === 1 ? ' visit' : ' visits')
  if (!count) {
    byId('visits').replaceChildren(element('p', 'activity-empty', 'Completed check-ins will show up here.'))
    return
  }
  const list = element('ul', 'visits-list')
  for (const visit of session.visits) {
    const item = element('li', 'visit')
    const person = element('div')
    person.append(element('strong', '', visit.name), element('small', '', visit.family))
    const pass = element('div', 'visit-pass')
    pass.append(element('span', 'visit-badge ' + visit.color, visit.pass))
    if (visit.addons.length) pass.append(element('small', '', visit.addons.join(' + ')))
    const timestamp = element('time', '', time.format(new Date(visit.startedAt)))
    timestamp.dateTime = visit.startedAt
    if (visit.endsAt) timestamp.append(element('small', '', 'Ends ' + time.format(new Date(visit.endsAt))))
    item.append(person, pass, timestamp)
    list.append(item)
  }
  byId('visits').replaceChildren(list)
}

function render() {
  renderFamilies()
  renderCheckIn()
  renderVisits()
}

search.addEventListener('input', renderFamilies)
form.addEventListener('change', renderSummary)
form.addEventListener('submit', event => {
  event.preventDefault()
  const next = addVisit(session, selected())
  if (!next) return
  session = next
  render()
  checkInHeading.focus()
  say(session.visits[0].name + ' is checked in.')
})

byId('new-waiver').addEventListener('click', () => {
  const available = sampleFamilies.filter(family => !session.families.some(saved => saved.id === family.id))
  const options = available.map(family => choice({
    name: 'sample', value: family.id, title: family.name,
    detail: family.children.map(child => child.name).join(' · '),
  }))
  if (!options.length) return
  options[0].querySelector('input').checked = true
  byId('waiver-choices').replaceChildren(...options)
  dialog.showModal()
})
byId('close-waiver').addEventListener('click', () => dialog.close())
byId('waiver-form').addEventListener('submit', event => {
  event.preventDefault()
  const id = new FormData(event.currentTarget).get('sample')
  const next = createSampleWaiver(session, id)
  if (!next) return
  session = next
  familyId = id
  search.value = ''
  dialog.close()
  render()
  form.querySelector('input[name="child"]:enabled')?.focus()
  say('Sample waiver created. Choose a child to check in.')
})
byId('reset').addEventListener('click', () => {
  session = freshSession()
  familyId = session.families[0].id
  search.value = ''
  if (dialog.open) dialog.close()
  render()
  say('Demo reset. Start with a sample family or create a waiver.')
})
render()
