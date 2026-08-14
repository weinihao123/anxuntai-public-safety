import fs from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const manifest = JSON.parse(await fs.readFile(path.join(root, 'category-templates/manifest.json'), 'utf8'))
const source = await fs.readFile(path.join(root, '.reference/index.js'), 'utf8')

const orgs = [
  { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', code: 'AY-001', name: '示范办事处', region: '示范辖区', address: '示范路 1 号', contact_name: '陈安宁', contact_phone: '13800000000' },
  { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', code: 'MC-002', name: '马村街道办事处', region: '马村区', address: '文昌路 369 号', contact_name: '李平安', contact_phone: '13800000001' },
  { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', code: 'DF-003', name: '待王街道办事处', region: '马村区', address: '待王路 89 号', contact_name: '王守正', contact_phone: '13800000002' },
]

const people = [
  { id: '11111111-1111-4111-8111-111111111111', organization_id: orgs[0].id, employee_code: 'AQ-000128', login_email: 'aq-000128@local.demo', full_name: '陈安宁', role: 'admin', department: '第一巡查组', phone: '13800000000', responsible_area: '示范辖区', is_active: true, is_platform_admin: true },
  { id: '22222222-2222-4222-8222-222222222222', organization_id: orgs[1].id, employee_code: 'AQ-000129', login_email: 'aq-000129@local.demo', full_name: '李平安', role: 'supervisor', department: '第二巡查组', phone: '13800000001', responsible_area: '马村区', is_active: true, is_platform_admin: false },
  { id: '33333333-3333-4333-8333-333333333333', organization_id: orgs[2].id, employee_code: 'AQ-000130', login_email: 'aq-000130@local.demo', full_name: '王守正', role: 'inspector', department: '第三巡查组', phone: '13800000002', responsible_area: '待王街道', is_active: true, is_platform_admin: false },
]

const categories = manifest.map((item, index) => ({
  id: `category-${String(index + 1).padStart(2, '0')}`,
  code: item.code,
  name: item.name,
  domain: item.domain,
  is_active: true,
}))

const known = [
  ['ZSR-001', '裴战胜', '未设置地点', 'PER-MENTAL-INCIDENT-RISK'],
  ['DC-003', '雅度电动车', '安阳城街道办事处罗庄村', 'PLC-EV-SALES-REPAIR'],
  ['DC-013', '马村区雅度电动车', '焦作市马村区马村街道办事处文昌路369号', 'PLC-EV-SALES-REPAIR'],
  ['DC-022', '台铃电动车', '河南省焦作市马村区待王街道办事处待王路89号', 'PLC-EV-SALES-REPAIR'],
  ['DC-014', '台铃电动车', '焦作市马村区马村街道办事处源丰路13号', 'PLC-EV-SALES-REPAIR'],
  ['DC-023', '盛奥电动车', '河南省焦作市马村区待王街道办事处待王路98号', 'PLC-EV-SALES-REPAIR'],
  ['DC-024', '金箭电动车', '马村区待王街道示范路', 'PLC-EV-SALES-REPAIR'],
]

const registry = Array.from({ length: 261 }, (_, index) => {
  const knownRow = known[index]
  const category = knownRow ? categories.find(c => c.code === knownRow[3]) : categories[index % categories.length]
  const org = orgs[index % orgs.length]
  const serial = String(Math.floor(index / categories.length) + 1).padStart(3, '0')
  const prefix = manifest.find(item => item.code === category.code).prefix
  const eventCode = knownRow?.[0] ?? `${prefix}-${serial}`
  const subject = knownRow?.[1] ?? `${category.name}巡查对象 ${serial}`
  const address = knownRow?.[2] ?? `${org.region}${org.address}`
  return {
    id: `entity-${String(index + 1).padStart(3, '0')}`,
    organization_id: org.id,
    category_id: category.id,
    event_code: eventCode,
    subject_name: subject,
    address,
    latest_inspected_at: index % 4 ? new Date(Date.now() - (index % 30 + 1) * 864e5).toISOString() : null,
    due_at: index % 4 ? new Date(Date.now() + (index % 21 - 5) * 864e5).toISOString() : null,
    frequency_label: manifest.find(item => item.code === category.code).frequency,
    is_scheduling_enabled: index % 4 !== 0,
    is_active: true,
    details: { '名称': subject, '地址': address, '联系人': `联系人${index + 1}`, '联系电话': `138${String(index + 1).padStart(8, '0')}` },
    organization: { name: org.name },
    category: { name: category.name, domain: category.domain },
  }
})

const extraTasks = registry.slice(0, 258).map((entity, index) => {
  const category = categories.find(c => c.id === entity.category_id)
  const org = orgs.find(o => o.id === entity.organization_id)
  const assignee = people[index % people.length]
  const domainName = category.domain === 'place' ? '重点行业定期检查' : category.domain === 'person' ? '重点人员走访' : '安全隐患排查'
  const due = entity.due_at ?? new Date(Date.now() + (index % 30 + 1) * 864e5).toISOString()
  const status = new Date(due) < new Date() ? 'overdue' : index % 7 === 0 ? 'in_progress' : 'pending'
  return {
    id: `demo-task-${String(index + 1).padStart(3, '0')}`,
    organization_id: org.id,
    organization_name: org.name,
    inspection_item_id: `item-${index + 10}`,
    entity_id: entity.id,
    category_id: category.id,
    category_code: category.code,
    category_name: category.name,
    category_domain: category.domain,
    event_code: entity.event_code,
    title: entity.subject_name,
    description: `${category.name}现场巡查与安全情况确认。`,
    module: domainName,
    location: entity.address,
    scope: 'person',
    assignee_id: assignee.id,
    assignee_name: assignee.full_name,
    priority: index % 31 === 0 ? 'critical' : index % 9 === 0 ? 'high' : index % 3 === 0 ? 'medium' : 'normal',
    status,
    starts_at: new Date(Date.now() - 864e5).toISOString(),
    due_at: due,
    completed_at: null,
    require_photo: index % 2 === 0,
    frequency_label: entity.frequency_label,
    frequency_value: 1,
    frequency_unit: 'month',
    last_inspected_at: entity.latest_inspected_at,
    entity_details: entity.details,
  }
})

const injected = `var ANXUN_DEMO_ORGANIZATIONS=${JSON.stringify(orgs)},ANXUN_DEMO_PEOPLE=${JSON.stringify(people)},ANXUN_DEMO_CATEGORIES=${JSON.stringify(categories)},ANXUN_DEMO_REGISTRY=${JSON.stringify(registry)},ANXUN_DEMO_TASKS=${JSON.stringify(extraTasks)};`

let output = source
output = output.replace(/Ox=typeof window<`u`&&window\.location\.origin\?window\.location\.origin:`https:\/\/api\.mcpafw\.com`,kx=/, 'Ox=``,kx=')
output = output.replace('function Rx({mode:e,tasks:t,', `${injected}function Rx({mode:e,tasks:t,`)
output = output.replace('let[a,o]=(0,c.useState)([]),[s,l]=(0,c.useState)([]),[u,d]=(0,c.useState)([]),[f,p]=(0,c.useState)([]),[m,h]=(0,c.useState)([]),[g,_]=', 'let[a,o]=(0,c.useState)(ANXUN_DEMO_ORGANIZATIONS),[s,l]=(0,c.useState)(ANXUN_DEMO_PEOPLE),[u,d]=(0,c.useState)(ANXUN_DEMO_CATEGORIES),[f,p]=(0,c.useState)([]),[m,h]=(0,c.useState)(ANXUN_DEMO_REGISTRY),[g,_]=')
output = output.replace('}],Kx=[{id:`hazard-1`', '},...ANXUN_DEMO_TASKS],Kx=[{id:`hazard-1`')
output = output.replace('full_name:`陈安宁`,role:`inspector`,department:', 'full_name:`陈安宁`,role:`admin`,is_platform_admin:!0,organization_name:`市级管理中心`,department:')
output = output.replace('Xx={dashboard:`/dashboard`,tasks:`/tasks`,records:`/records`,hazards:`/hazards`,organization:`/organization`,account:`/account`,"app-release":`/app-release`}', 'ANXUN_BASE=window.location.hostname.endsWith(`github.io`)?`/anxuntai-public-safety`:"",Xx={dashboard:`${ANXUN_BASE}/dashboard`,tasks:`${ANXUN_BASE}/tasks`,records:`${ANXUN_BASE}/records`,hazards:`${ANXUN_BASE}/hazards`,organization:`${ANXUN_BASE}/organization`,account:`${ANXUN_BASE}/account`,"app-release":`${ANXUN_BASE}/app-release`}')
output = output.replace('fetch(`/category-templates/manifest.json`)', 'fetch(`${ANXUN_BASE}/category-templates/manifest.json`)')
output = output.replace('href:e.file,download:!0', 'href:`${ANXUN_BASE}${e.file}`,download:!0')

for (const filename of ['index-CHZPWMbQ.js', 'admin-demo.js']) {
  await fs.writeFile(path.join(root, 'assets', filename), output)
}

console.log(`Patched 45 categories, ${registry.length} registry rows, and ${extraTasks.length + 4} tasks.`)
