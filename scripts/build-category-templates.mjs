import fs from 'node:fs/promises'
import path from 'node:path'
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool'

const root = path.resolve(import.meta.dirname, '..')
const items = JSON.parse(await fs.readFile(path.join(root, 'category-templates/manifest.json'), 'utf8'))

for (const item of items) {
  const workbook = Workbook.create()
  const sheet = workbook.worksheets.add(item.name.slice(0, 31))
  sheet.showGridLines = false
  sheet.freezePanes.freezeRows(3)

  sheet.getRange('A1:L1').merge()
  sheet.getRange('A1').values = [[`${item.name}巡查底表导入模板`]]
  sheet.getRange('A1:L1').format = {
    fill: '#173F35',
    font: { bold: true, color: '#FFFDF5', size: 16 },
    rowHeight: 30,
    horizontalAlignment: 'center',
    verticalAlignment: 'center',
  }

  sheet.getRange('A2:L2').merge()
  sheet.getRange('A2').values = [[`类别编码：${item.code}　编号格式：${item.prefix}-数字　频率：${item.frequency}`]]
  sheet.getRange('A2:L2').format = {
    fill: '#E8EFEA',
    font: { color: '#315E50', size: 10 },
    rowHeight: 23,
    horizontalAlignment: 'left',
    verticalAlignment: 'center',
  }

  const headers = ['事件编号（仅填数字）', '名称', '村/社区', '办事处', '地址', '联系人', '联系电话', '原始登记字段', '负责人号码', '最新一次巡查日期', '重要程度', '要求图片', '类别编码']
  sheet.getRange('A3:M3').values = [headers]
  sheet.getRange('A3:M3').format = {
    fill: '#D8E9F2',
    font: { bold: true, color: '#173F35' },
    rowHeight: 28,
    wrapText: true,
    horizontalAlignment: 'center',
    verticalAlignment: 'center',
    borders: { preset: 'inside', style: 'thin', color: '#BAD2DC' },
  }

  sheet.getRange('A4:M4').values = [[1, `${item.name}示例`, '锦安社区', '示范办事处', '示范路 1 号', '张三', '13800000000', '请替换为原表对应字段', 'AQ-000128', new Date('2026-08-01'), '一般', '否', item.code]]
  sheet.getRange('A4:M4').format = {
    fill: '#FFFDF5',
    font: { color: '#425B53' },
    rowHeight: 25,
    verticalAlignment: 'center',
    borders: { preset: 'inside', style: 'thin', color: '#DFE8E2' },
  }
  sheet.getRange('J4:J1000').setNumberFormat('yyyy-mm-dd')
  sheet.getRange('K4:K1000').dataValidation = { rule: { type: 'list', values: ['紧急', '高', '中', '一般'] } }
  sheet.getRange('L4:L1000').dataValidation = { rule: { type: 'list', values: ['是', '否'] } }
  sheet.getRange('M4:M1000').values = Array.from({ length: 997 }, () => [item.code])

  const widths = [18, 24, 15, 18, 28, 15, 16, 28, 17, 19, 13, 13, 28]
  widths.forEach((width, index) => {
    sheet.getRangeByIndexes(0, index, 1000, 1).format.columnWidth = width
  })

  const output = await SpreadsheetFile.exportXlsx(workbook)
  await output.save(path.join(root, decodeURIComponent(item.file.replace(/^\//, ''))))
}

console.log(`Generated ${items.length} category templates.`)
