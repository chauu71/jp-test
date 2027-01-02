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

function branchView(branch) {
  const item = document.createElement('details')
  item.id = branch.id
  item.classList.toggle("linked", location.hash.slice(1) === branch.id)
  const summary = element('summary', branch.title)
  const formula = document.createElement('p')
  formula.append(element('strong', branch.rule))
  item.append(summary, formula)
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
  link.href = '#' + branch.id
  item.append(link)
  item.open = reading || opened.has(branch.id) || Boolean(search.value.trim())
  item.addEventListener('toggle', () => {
    if (reading || search.value.trim() || !item.isConnected) return
    if (item.open) opened.add(branch.id)
    else opened.delete(branch.id)
  })
  return item
}

async function start() {
  const response = await fetch('./n5.json')
  if (!response.ok) throw new Error('N5')
  const groups = await response.json()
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
        const content = [group.title, branch.title, branch.rule, branch.example, branch.meaning]
        if (!content.some(value => normalize(value).includes(query))) continue
        article.append(branchView(branch))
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
    if (!id || !groups.some(group => group.branches.some(branch => branch.id === id))) return
    search.value = ''
    topic.value = ''
    opened.add(id)
    render()
    document.getElementById(id).scrollIntoView({block: 'center'})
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
