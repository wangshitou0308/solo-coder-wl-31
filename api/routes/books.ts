import { Router, type Request, type Response } from 'express'
import { randomUUID } from 'crypto'
import type { Book, InventoryMovement } from '../../src/types'
import { books, inventoryMovements } from '../src/data/mockData.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const { search, categoryId, page = '1', pageSize = '10' } = req.query
  let result = [...books]

  if (search) {
    const keyword = String(search).toLowerCase()
    result = result.filter(
      (b) =>
        b.title.toLowerCase().includes(keyword) ||
        b.author.toLowerCase().includes(keyword) ||
        b.isbn.includes(keyword) ||
        b.publisher.toLowerCase().includes(keyword)
    )
  }

  if (categoryId) {
    result = result.filter((b) => b.categoryId === categoryId)
  }

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  res.json({
    code: 0,
    data: { list, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.get('/:id', (req: Request, res: Response): void => {
  const book = books.find((b) => b.id === req.params.id)
  if (!book) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  res.json({ code: 0, data: book, message: 'success' })
})

router.get('/isbn/:isbn', (req: Request, res: Response): void => {
  const book = books.find((b) => b.isbn === req.params.isbn)
  if (!book) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  res.json({ code: 0, data: book, message: 'success' })
})

router.post('/', (req: Request, res: Response): void => {
  const body = req.body as Partial<Book>
  const newBook: Book = {
    id: `book-${randomUUID().slice(0, 8)}`,
    isbn: body.isbn || '',
    title: body.title || '',
    author: body.author || '',
    publisher: body.publisher || '',
    categoryId: body.categoryId || '',
    supplierId: body.supplierId || '',
    purchasePrice: body.purchasePrice || 0,
    sellingPrice: body.sellingPrice || 0,
    discount: body.discount ?? 1,
    shelfLocation: body.shelfLocation || '',
    stock: body.stock || 0,
    safetyStock: body.safetyStock || 0,
    borrowable: body.borrowable ?? true,
    coverUrl: body.coverUrl || '',
    createdAt: new Date().toISOString(),
  }
  books.push(newBook)
  res.json({ code: 0, data: newBook, message: '创建成功' })
})

router.put('/:id', (req: Request, res: Response): void => {
  const index = books.findIndex((b) => b.id === req.params.id)
  if (index === -1) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  books[index] = { ...books[index], ...req.body, id: books[index].id }
  res.json({ code: 0, data: books[index], message: '更新成功' })
})

router.delete('/:id', (req: Request, res: Response): void => {
  const index = books.findIndex((b) => b.id === req.params.id)
  if (index === -1) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  const [deleted] = books.splice(index, 1)
  res.json({ code: 0, data: deleted, message: '删除成功' })
})

router.post('/:id/stock-in', (req: Request, res: Response): void => {
  const book = books.find((b) => b.id === req.params.id)
  if (!book) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  const { quantity, remark = '图书入库', operator = '管理员' } = req.body
  const qty = Number(quantity) || 0
  const stockBefore = book.stock
  book.stock += qty
  const movement: InventoryMovement = {
    id: randomUUID(),
    bookId: book.id,
    type: 'IN',
    quantity: qty,
    stockBefore,
    stockAfter: book.stock,
    operator,
    remark,
    createdAt: new Date().toISOString(),
  }
  inventoryMovements.push(movement)
  res.json({ code: 0, data: { book, movement }, message: '入库成功' })
})

router.post('/:id/stock-out', (req: Request, res: Response): void => {
  const book = books.find((b) => b.id === req.params.id)
  if (!book) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  const { quantity, remark = '图书出库', operator = '管理员' } = req.body
  const qty = Number(quantity) || 0
  if (book.stock < qty) {
    res.json({ code: 1, data: null, message: '库存不足' })
    return
  }
  const stockBefore = book.stock
  book.stock -= qty
  const movement: InventoryMovement = {
    id: randomUUID(),
    bookId: book.id,
    type: 'OUT',
    quantity: qty,
    stockBefore,
    stockAfter: book.stock,
    operator,
    remark,
    createdAt: new Date().toISOString(),
  }
  inventoryMovements.push(movement)
  res.json({ code: 0, data: { book, movement }, message: '出库成功' })
})

export default router
