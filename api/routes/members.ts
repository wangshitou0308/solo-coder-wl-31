import { Router, type Request, type Response } from 'express'
import { randomUUID } from 'crypto'
import type { Member, PointsRecord, BorrowRecord, InventoryMovement } from '../../src/types'
import {
  members,
  orders,
  pointsRecords,
  coupons,
  borrowRecords,
  books,
  inventoryMovements,
} from '../src/data/mockData.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const { search, level, page = '1', pageSize = '20' } = req.query
  let result = [...members]

  if (search) {
    const keyword = String(search).toLowerCase()
    result = result.filter(
      (m) =>
        m.name.toLowerCase().includes(keyword) ||
        m.phone.includes(keyword) ||
        m.memberNo.toLowerCase().includes(keyword) ||
        m.email.toLowerCase().includes(keyword)
    )
  }
  if (level) {
    result = result.filter((m) => m.level === level)
  }

  result.sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime())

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
  const member = members.find((m) => m.id === req.params.id)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  const memberOrders = orders.filter((o) => o.memberId === member.id)
  const memberCoupons = coupons.filter((c) => c.memberId === member.id)
  const memberBorrows = borrowRecords.filter((b) => b.memberId === member.id)

  res.json({
    code: 0,
    data: {
      ...member,
      orderCount: memberOrders.length,
      couponCount: memberCoupons.length,
      borrowCount: memberBorrows.length,
    },
    message: 'success',
  })
})

router.post('/', (req: Request, res: Response): void => {
  const body = req.body as Partial<Member>
  const newMember: Member = {
    id: `mem-${randomUUID().slice(0, 8)}`,
    memberNo: `HY${new Date().getFullYear()}${String(members.length + 1).padStart(4, '0')}`,
    name: body.name || '',
    phone: body.phone || '',
    email: body.email || '',
    birthday: body.birthday || '',
    level: body.level || 'BRONZE',
    totalSpent: 0,
    points: 0,
    storedValue: 0,
    preferenceTags: body.preferenceTags || [],
    joinDate: new Date().toISOString().slice(0, 10),
  }
  members.push(newMember)
  res.json({ code: 0, data: newMember, message: '创建成功' })
})

router.put('/:id', (req: Request, res: Response): void => {
  const index = members.findIndex((m) => m.id === req.params.id)
  if (index === -1) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  members[index] = { ...members[index], ...req.body, id: members[index].id }
  res.json({ code: 0, data: members[index], message: '更新成功' })
})

router.get('/:id/orders', (req: Request, res: Response): void => {
  const { page = '1', pageSize = '20' } = req.query
  const member = members.find((m) => m.id === req.params.id)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  let result = orders.filter((o) => o.memberId === member.id)
  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  const listWithBooks = list.map((o) => ({
    ...o,
    itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
  }))

  res.json({
    code: 0,
    data: { list: listWithBooks, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.get('/:id/points', (req: Request, res: Response): void => {
  const { page = '1', pageSize = '20' } = req.query
  const member = members.find((m) => m.id === req.params.id)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  let result = pointsRecords.filter((p) => p.memberId === member.id)
  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  const totalEarned = pointsRecords
    .filter((p) => p.memberId === member.id && p.type === 'EARN')
    .reduce((s, p) => s + p.points, 0)
  const totalSpent = pointsRecords
    .filter((p) => p.memberId === member.id && p.type === 'SPEND')
    .reduce((s, p) => s + p.points, 0)

  res.json({
    code: 0,
    data: {
      list,
      total,
      page: pageNum,
      pageSize: size,
      balance: member.points,
      totalEarned,
      totalSpent,
    },
    message: 'success',
  })
})

router.post('/:id/points', (req: Request, res: Response): void => {
  const { points, type = 'EARN', source = '管理员调整' } = req.body as {
    points?: number
    type?: 'EARN' | 'SPEND'
    source?: string
  }
  const member = members.find((m) => m.id === req.params.id)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  const p = Number(points) || 0
  if (p <= 0) {
    res.json({ code: 1, data: null, message: '积分数量必须大于0' })
    return
  }
  if (type === 'SPEND' && member.points < p) {
    res.json({ code: 1, data: null, message: '积分不足' })
    return
  }

  member.points = type === 'EARN' ? member.points + p : member.points - p

  const record: PointsRecord = {
    id: randomUUID(),
    memberId: member.id,
    points: p,
    type,
    source,
    createdAt: new Date().toISOString(),
  }
  pointsRecords.push(record)

  res.json({ code: 0, data: { member, record }, message: '积分调整成功' })
})

router.get('/:id/borrows', (req: Request, res: Response): void => {
  const { status, page = '1', pageSize = '20' } = req.query
  const member = members.find((m) => m.id === req.params.id)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  let result = borrowRecords.filter((b) => b.memberId === member.id)
  if (status) {
    result = result.filter((b) => b.status === status)
  }
  result.sort((a, b) => new Date(b.borrowDate).getTime() - new Date(a.borrowDate).getTime())

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  const listWithBook = list.map((b) => {
    const book = books.find((bk) => bk.id === b.bookId)
    return { ...b, bookTitle: book?.title, bookIsbn: book?.isbn, coverUrl: book?.coverUrl }
  })

  res.json({
    code: 0,
    data: { list: listWithBook, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.get('/:id/coupons', (req: Request, res: Response): void => {
  const member = members.find((m) => m.id === req.params.id)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  const result = coupons.filter((c) => c.memberId === member.id)
  res.json({ code: 0, data: result, message: 'success' })
})

router.post('/borrows', (req: Request, res: Response): void => {
  const { memberId, bookId, deposit, borrowDays = 30 } = req.body as {
    memberId?: string
    bookId?: string
    deposit?: number
    borrowDays?: number
  }

  const member = members.find((m) => m.id === memberId)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  const book = books.find((b) => b.id === bookId)
  if (!book) {
    res.json({ code: 1, data: null, message: '图书不存在' })
    return
  }
  if (!book.borrowable) {
    res.json({ code: 1, data: null, message: '该图书不可借阅' })
    return
  }
  if (book.stock <= 0) {
    res.json({ code: 1, data: null, message: '库存不足' })
    return
  }

  const borrowDate = new Date().toISOString().slice(0, 10)
  const dueDate = new Date(Date.now() + borrowDays * 86400000).toISOString().slice(0, 10)

  const stockBefore = book.stock
  book.stock -= 1
  const movement: InventoryMovement = {
    id: randomUUID(),
    bookId: book.id,
    type: 'OUT',
    quantity: 1,
    stockBefore,
    stockAfter: book.stock,
    operator: '管理员',
    remark: `借阅出库（会员：${member.name}）`,
    createdAt: new Date().toISOString(),
  }
  inventoryMovements.push(movement)

  const record: BorrowRecord = {
    id: randomUUID(),
    memberId: member.id,
    bookId: book.id,
    deposit: Number(deposit) || 0,
    borrowDate,
    dueDate,
    returnDate: null,
    overdueFee: 0,
    status: 'BORROWED',
  }
  borrowRecords.push(record)

  res.json({ code: 0, data: record, message: '借阅成功' })
})

router.post('/borrows/:id/return', (req: Request, res: Response): void => {
  const record = borrowRecords.find((b) => b.id === req.params.id)
  if (!record) {
    res.json({ code: 1, data: null, message: '借阅记录不存在' })
    return
  }
  if (record.status === 'RETURNED') {
    res.json({ code: 1, data: null, message: '该借阅已归还' })
    return
  }

  const book = books.find((b) => b.id === record.bookId)
  if (book) {
    const stockBefore = book.stock
    book.stock += 1
    const movement: InventoryMovement = {
      id: randomUUID(),
      bookId: book.id,
      type: 'RETURN',
      quantity: 1,
      stockBefore,
      stockAfter: book.stock,
      operator: '管理员',
      remark: '借阅归还入库',
      createdAt: new Date().toISOString(),
    }
    inventoryMovements.push(movement)
  }

  const returnDate = new Date().toISOString().slice(0, 10)
  const due = new Date(record.dueDate).getTime()
  const now = new Date(returnDate).getTime()
  let overdueFee = 0
  if (now > due) {
    const overdueDays = Math.ceil((now - due) / 86400000)
    overdueFee = overdueDays * 1
  }

  record.returnDate = returnDate
  record.overdueFee = overdueFee
  record.status = overdueFee > 0 && record.status === 'OVERDUE' ? 'OVERDUE' : 'RETURNED'
  if (overdueFee === 0) {
    record.status = 'RETURNED'
  }

  res.json({ code: 0, data: record, message: '归还成功' })
})

export default router
