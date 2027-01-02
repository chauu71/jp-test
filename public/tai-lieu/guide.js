const tree = document.querySelector('.tree')
const topic = document.querySelector('#topic')
const search = document.querySelector('#search')
const mapButton = document.querySelector('#map')
const readButton = document.querySelector('#read')
const status = document.querySelector('.root')
const opened = new Set()
let reading = false

function normalize(text) {
  return text.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f\s]/g, '').replaceAll('đ', 'd')
}

function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

function branchView(branch, path, patterns = []) {
  const item = document.createElement('details')
  item.id = path
  item.classList.toggle("linked", location.hash.slice(1) === path)
  const summary = element('summary', branch.title)
  if (patterns.length) summary.append(element('small', patterns.length + ' mẫu liên quan'))
  const formula = document.createElement('p')
  formula.append(element('strong', branch.rule))
  item.append(summary)
  if (path.includes('/')) summary.append(element('small', branch.rule))
  else item.append(formula)
  const meanings = branch.meaning.split('|')
  const labels = ['Hiện tại / tương lai', 'Phủ định', 'Quá khứ', 'Phủ định quá khứ']
  branch.example.split('|').forEach((sentence, index) => {
    const line = element('p', meanings.length > 1 ? labels[index] : '')
    const example = element('b', sentence)
    example.lang = 'ja'
    line.append(example, meanings[index])
    item.append(line)
  })
  const link = element('a', 'Liên kết đến mẫu này')
  link.href = '#' + path
  item.append(link)
  item.open = reading || opened.has(path) || Boolean(search.value.trim())
  item.addEventListener('toggle', () => {
    if (reading || search.value.trim() || !item.isConnected) return
    if (item.open) opened.add(path)
    else opened.delete(path)
  })
  if (patterns.length) {
    const nested = document.createElement('div')
    nested.className = 'patterns'
    for (const pattern of patterns) {
      const child = branchView(pattern, path + '/' + pattern.id)
      nested.append(child)
    }
    item.append(nested)
  }
  return item
}

async function start() {
  const response = await fetch('./n5.json')
  if (!response.ok) throw new Error('N5')
  const groups = await response.json()
  const branches = new Map(groups.flatMap(group => group.branches.map(b => [b.id, b])))
  const paths = new Set()
  const canonical = new Map()
  for (const branch of branches.values()) {
    paths.add(branch.id)
    canonical.set(branch.id, branch.id)
    branch.patterns = (branch.patterns || []).map(entry => {
      const pattern = typeof entry === 'string' ? branches.get(entry) : entry
      const path = branch.id + '/' + pattern.id
      paths.add(path)
      if (!branches.has(pattern.id)) canonical.set(pattern.id, path)
      return pattern
    })
  }
  topic.add(new Option('Tất cả chủ đề', ''))
  for (const group of groups) {
    topic.add(new Option(group.title, group.title))
    for (const branch of group.branches.slice(0, 2)) opened.add(branch.id)
  }

  function render() {
    tree.replaceChildren()
    const query = normalize(search.value)
    let count = 0
    for (const group of groups) {
      if (topic.value && topic.value !== group.title) continue
      const section = document.createElement('section')
      const article = document.createElement('article')
      for (const branch of group.branches) {
        const matches = entry => [entry.title, entry.rule, entry.example, entry.meaning]
          .some(value => normalize(value).includes(query))
        const showAll = normalize(group.title).includes(query) || matches(branch)
        const patterns = showAll ? branch.patterns : branch.patterns.filter(matches)
        if (!showAll && !patterns.length) continue
        article.append(branchView(branch, branch.id, patterns))
        count++
      }
      if (article.childElementCount) {
        section.append(element('h2', group.title), article)
        tree.append(section)
      }
    }
    status.textContent = count ? count + ' nhánh ngữ pháp' : 'Chưa tìm thấy mẫu phù hợp'
    tree.classList.toggle('single', tree.childElementCount === 1)
  }

  function changeMode(value) {
    reading = value
    document.body.classList.toggle('read', reading)
    mapButton.setAttribute('aria-pressed', String(!reading))
    readButton.setAttribute('aria-pressed', String(reading))
    render()
  }

  function followLink() {
    const id = location.hash.slice(1)
    const path = canonical.get(id) || id
    if (!paths.has(path)) return
    search.value = ''
    topic.value = ''
    opened.add(path.split('/')[0])
    opened.add(path)
    render()
    const target = document.getElementById(path)
    target.classList.add('linked')
    target.scrollIntoView({block: 'start'})
  }

  mapButton.onclick = () => changeMode(false)
  readButton.onclick = () => changeMode(true)
  topic.onchange = render
  search.oninput = render
  window.addEventListener('hashchange', followLink)
  render()
  followLink()
}

start().catch(() => {
  status.textContent = 'Không tải được tài liệu. Hãy tải lại trang.'
})
