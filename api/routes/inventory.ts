import { Router, type Request, type Response } from 'express'
import { randomUUID } from 'crypto'
import type { InventoryMovement } from '../../src/types'
import { books, inventoryMovements } from '../src/data/mockData.js'

const router = Router()

interface StocktakeItem {
  bookId: string
  systemStock: number
  actualStock: number
  diff: number
}

interface Stocktake {
  id: string
  stocktakeNo: string
  title: string
  items: StocktakeItem[]
  status: 'PENDING' | 'COMPLETED'
  operator: string
  createdAt: string
  completedAt: string | null
  remark: string
}

const stocktakes: Stocktake[] = []

router.get('/movements', (req: Request, res: Response): void => {
  const { bookId, type, page = '1', pageSize = '20' } = req.query
  let result = [...inventoryMovements]

  if (bookId) {
    result = result.filter((m) => m.bookId === bookId)
  }
  if (type) {
    result = result.filter((m) => m.type === type)
  }

  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  const listWithBook = list.map((m) => {
    const book = books.find((b) => b.id === m.bookId)
    return { ...m, bookTitle: book?.title, bookIsbn: book?.isbn }
  })

  res.json({
    code: 0,
    data: { list: listWithBook, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.get('/alerts', (req: Request, res: Response): void => {
  const alerts = books
    .filter((b) => b.stock <= b.safetyStock)
    .map((b) => ({
      bookId: b.id,
      isbn: b.isbn,
      title: b.title,
      author: b.author,
      stock: b.stock,
      safetyStock: b.safetyStock,
      shortage: b.safetyStock - b.stock,
      shelfLocation: b.shelfLocation,
    }))

  res.json({
    code: 0,
    data: alerts,
    message: 'success',
  })
})

router.post('/stocktake', (req: Request, res: Response): void => {
  const { title, operator = '管理员', remark = '', bookIds } = req.body
  let items: StocktakeItem[] = []

  if (bookIds && Array.isArray(bookIds) && bookIds.length > 0) {
    items = bookIds.map((bookId: string) => {
      const book = books.find((b) => b.id === bookId)
      return {
        bookId,
        systemStock: book?.stock || 0,
        actualStock: book?.stock || 0,
        diff: 0,
      }
    })
  } else {
    items = books.map((b) => ({
      bookId: b.id,
      systemStock: b.stock,
      actualStock: b.stock,
      diff: 0,
    }))
  }

  const stocktake: Stocktake = {
    id: `st-${randomUUID().slice(0, 8)}`,
    stocktakeNo: `PD${Date.now()}`,
    title: title || `盘点单-${new Date().toLocaleDateString()}`,
    items,
    status: 'PENDING',
    operator,
    createdAt: new Date().toISOString(),
    completedAt: null,
    remark,
  }
  stocktakes.unshift(stocktake)

  res.json({ code: 0, data: stocktake, message: '创建盘点单成功' })
})

router.get('/stocktake', (req: Request, res: Response): void => {
  const { page = '1', pageSize = '10' } = req.query
  const total = stocktakes.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = stocktakes.slice(start, start + size)

  res.json({
    code: 0,
    data: { list, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.post('/stocktake/:id/complete', (req: Request, res: Response): void => {
  const { items, operator = '管理员' } = req.body as { items?: StocktakeItem[]; operator?: string }
  const stocktake = stocktakes.find((s) => s.id === req.params.id)

  if (!stocktake) {
    res.json({ code: 1, data: null, message: '盘点单不存在' })
    return
  }

  if (items && Array.isArray(items)) {
    for (const item of items) {
      const idx = stocktake.items.findIndex((si) => si.bookId === item.bookId)
      if (idx !== -1) {
        stocktake.items[idx] = {
          ...stocktake.items[idx],
          actualStock: item.actualStock,
          diff: item.actualStock - stocktake.items[idx].systemStock,
        }
      }
    }
  }

  for (const item of stocktake.items) {
    const book = books.find((b) => b.id === item.bookId)
    if (book && item.diff !== 0) {
      const movement: InventoryMovement = {
        id: randomUUID(),
        bookId: book.id,
        type: item.diff > 0 ? 'IN' : 'OUT',
        quantity: Math.abs(item.diff),
        stockBefore: book.stock,
        stockAfter: item.actualStock,
        operator,
        remark: `盘点调整（${stocktake.stocktakeNo}）`,
        createdAt: new Date().toISOString(),
      }
      book.stock = item.actualStock
      inventoryMovements.push(movement)
    }
  }

  stocktake.status = 'COMPLETED'
  stocktake.completedAt = new Date().toISOString()

  res.json({ code: 0, data: stocktake, message: '盘点完成' })
})

export default router
