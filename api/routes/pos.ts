import { Router, type Request, type Response } from 'express'
import { randomUUID } from 'crypto'
import type { Order, OrderItem, Payment, PointsRecord, InventoryMovement } from '../../src/types'
import { books, orders, payments, pointsRecords, members, inventoryMovements } from '../src/data/mockData.js'

const router = Router()

router.post('/orders', (req: Request, res: Response): void => {
  const { memberId = null, items: cartItems = [], couponAmount = 0, paymentMethod = 'WECHAT' } = req.body as {
    memberId?: string | null
    items?: Array<{ bookId: string; quantity: number }>
    couponAmount?: number
    paymentMethod?: 'CASH' | 'WECHAT' | 'ALIPAY' | 'CARD' | 'STORED'
  }

  if (!cartItems || cartItems.length === 0) {
    res.json({ code: 1, data: null, message: '购物车为空' })
    return
  }

  const orderItems: OrderItem[] = []
  let totalAmount = 0

  for (const ci of cartItems) {
    const book = books.find((b) => b.id === ci.bookId)
    if (!book) {
      res.json({ code: 1, data: null, message: `图书不存在: ${ci.bookId}` })
      return
    }
    if (book.stock < ci.quantity) {
      res.json({ code: 1, data: null, message: `库存不足: ${book.title}` })
      return
    }
    const unitPrice = Math.round(book.sellingPrice * (book.discount ?? 1) * 100) / 100
    const subtotal = Math.round(unitPrice * ci.quantity * 100) / 100
    orderItems.push({
      id: randomUUID(),
      bookId: ci.bookId,
      quantity: ci.quantity,
      unitPrice,
      subtotal,
    })
    totalAmount += subtotal
  }

  totalAmount = Math.round(totalAmount * 100) / 100
  const discountAmount = 0
  const payAmount = Math.round((totalAmount - discountAmount - couponAmount) * 100) / 100

  const order: Order = {
    id: randomUUID(),
    orderNo: `DD${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(orders.length + 1).padStart(4, '0')}`,
    memberId,
    items: orderItems,
    totalAmount,
    discountAmount,
    couponAmount,
    payAmount,
    status: 'PAID',
    createdAt: new Date().toISOString(),
  }
  orders.unshift(order)

  const payment: Payment = {
    id: randomUUID(),
    orderId: order.id,
    method: paymentMethod,
    amount: payAmount,
    status: 'SUCCESS',
    paidAt: order.createdAt,
  }
  payments.push(payment)

  for (const oi of orderItems) {
    const book = books.find((b) => b.id === oi.bookId)
    if (book) {
      const stockBefore = book.stock
      book.stock -= oi.quantity
      const movement: InventoryMovement = {
        id: randomUUID(),
        bookId: book.id,
        type: 'OUT',
        quantity: oi.quantity,
        stockBefore,
        stockAfter: book.stock,
        operator: '收银',
        remark: `销售出库 ${order.orderNo}`,
        createdAt: order.createdAt,
      }
      inventoryMovements.push(movement)
    }
  }

  if (memberId) {
    const member = members.find((m) => m.id === memberId)
    if (member) {
      member.totalSpent += payAmount
      const earnedPoints = Math.floor(payAmount)
      member.points += earnedPoints
      if (earnedPoints > 0) {
        const pr: PointsRecord = {
          id: randomUUID(),
          memberId,
          points: earnedPoints,
          type: 'EARN',
          source: `订单消费 ${order.orderNo}`,
          createdAt: order.createdAt,
        }
        pointsRecords.push(pr)
      }
    }
  }

  res.json({ code: 0, data: { order, payment }, message: '下单成功' })
})

router.get('/orders', (req: Request, res: Response): void => {
  const { memberId, status, page = '1', pageSize = '20' } = req.query
  let result = [...orders]

  if (memberId) {
    result = result.filter((o) => o.memberId === memberId)
  }
  if (status) {
    result = result.filter((o) => o.status === status)
  }

  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  const listWithDetails = list.map((o) => {
    const member = members.find((m) => m.id === o.memberId)
    const itemsWithBook = o.items.map((item) => {
      const book = books.find((b) => b.id === item.bookId)
      return { ...item, bookTitle: book?.title, bookIsbn: book?.isbn }
    })
    return { ...o, memberName: member?.name, memberPhone: member?.phone, items: itemsWithBook }
  })

  res.json({
    code: 0,
    data: { list: listWithDetails, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.get('/orders/:id', (req: Request, res: Response): void => {
  const order = orders.find((o) => o.id === req.params.id)
  if (!order) {
    res.json({ code: 1, data: null, message: '订单不存在' })
    return
  }
  const orderPayment = payments.find((p) => p.orderId === order.id)
  const member = members.find((m) => m.id === order.memberId)
  const itemsWithBook = order.items.map((item) => {
    const book = books.find((b) => b.id === item.bookId)
    return { ...item, bookTitle: book?.title, bookIsbn: book?.isbn, coverUrl: book?.coverUrl }
  })
  res.json({
    code: 0,
    data: { ...order, payment: orderPayment, memberName: member?.name, memberPhone: member?.phone, items: itemsWithBook },
    message: 'success',
  })
})

router.post('/orders/:id/refund', (req: Request, res: Response): void => {
  const { itemIds, reason = '顾客申请退款' } = req.body as { itemIds?: string[]; reason?: string }
  const order = orders.find((o) => o.id === req.params.id)

  if (!order) {
    res.json({ code: 1, data: null, message: '订单不存在' })
    return
  }
  if (order.status === 'REFUNDED') {
    res.json({ code: 1, data: null, message: '订单已全额退款' })
    return
  }

  const refundItems = itemIds && itemIds.length > 0
    ? order.items.filter((i) => itemIds.includes(i.id))
    : order.items

  if (refundItems.length === 0) {
    res.json({ code: 1, data: null, message: '没有可退款的商品' })
    return
  }

  const refundAmount = refundItems.reduce((sum, i) => sum + i.subtotal, 0)
  const isFullRefund = refundItems.length === order.items.length

  for (const ri of refundItems) {
    const book = books.find((b) => b.id === ri.bookId)
    if (book) {
      const stockBefore = book.stock
      book.stock += ri.quantity
      const movement: InventoryMovement = {
        id: randomUUID(),
        bookId: book.id,
        type: 'RETURN',
        quantity: ri.quantity,
        stockBefore,
        stockAfter: book.stock,
        operator: '管理员',
        remark: `退货入库 ${order.orderNo} - ${reason}`,
        createdAt: new Date().toISOString(),
      }
      inventoryMovements.push(movement)
    }
  }

  if (order.memberId) {
    const member = members.find((m) => m.id === order.memberId)
    if (member) {
      member.totalSpent = Math.max(0, member.totalSpent - refundAmount)
      const refundPoints = Math.floor(refundAmount)
      member.points = Math.max(0, member.points - refundPoints)
      if (refundPoints > 0) {
        const pr: PointsRecord = {
          id: randomUUID(),
          memberId: order.memberId,
          points: refundPoints,
          type: 'SPEND',
          source: `退款返还积分 ${order.orderNo}`,
          createdAt: new Date().toISOString(),
        }
        pointsRecords.push(pr)
      }
    }
  }

  order.status = isFullRefund ? 'REFUNDED' : 'PARTIAL_REFUNDED'

  res.json({ code: 0, data: { order, refundAmount, refundItems }, message: '退款成功' })
})

router.get('/reports', (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query
  let filteredOrders = [...orders]

  if (startDate) {
    const start = new Date(String(startDate)).getTime()
    filteredOrders = filteredOrders.filter((o) => new Date(o.createdAt).getTime() >= start)
  }
  if (endDate) {
    const end = new Date(String(endDate)).getTime() + 86400000
    filteredOrders = filteredOrders.filter((o) => new Date(o.createdAt).getTime() < end)
  }

  const paidOrders = filteredOrders.filter((o) => o.status !== 'REFUNDED')
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.payAmount, 0)
  const totalOrders = paidOrders.length
  const totalBooks = paidOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0)
  const avgOrderValue = totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0

  const memberOrders = paidOrders.filter((o) => o.memberId)
  const memberRevenue = memberOrders.reduce((sum, o) => sum + o.payAmount, 0)
  const memberSpendRatio = totalRevenue > 0 ? Math.round((memberRevenue / totalRevenue) * 10000) / 100 : 0

  const paymentStats: Record<string, { count: number; amount: number }> = {}
  for (const o of paidOrders) {
    const p = payments.find((pm) => pm.orderId === o.id)
    if (p) {
      if (!paymentStats[p.method]) {
        paymentStats[p.method] = { count: 0, amount: 0 }
      }
      paymentStats[p.method].count += 1
      paymentStats[p.method].amount += o.payAmount
    }
  }

  const dailyMap = new Map<string, { date: string; revenue: number; orders: number; books: number }>()
  for (const o of paidOrders) {
    const date = o.createdAt.slice(0, 10)
    if (!dailyMap.has(date)) {
      dailyMap.set(date, { date, revenue: 0, orders: 0, books: 0 })
    }
    const d = dailyMap.get(date)!
    d.revenue += o.payAmount
    d.orders += 1
    d.books += o.items.reduce((s, i) => s + i.quantity, 0)
  }
  const dailyStats = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date))

  const bookSalesMap = new Map<string, { bookId: string; title: string; quantity: number; revenue: number }>()
  for (const o of paidOrders) {
    for (const item of o.items) {
      if (!bookSalesMap.has(item.bookId)) {
        const book = books.find((b) => b.id === item.bookId)
        bookSalesMap.set(item.bookId, {
          bookId: item.bookId,
          title: book?.title || '',
          quantity: 0,
          revenue: 0,
        })
      }
      const bs = bookSalesMap.get(item.bookId)!
      bs.quantity += item.quantity
      bs.revenue += item.subtotal
    }
  }
  const topBooks = Array.from(bookSalesMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10)

  res.json({
    code: 0,
    data: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      totalBooks,
      avgOrderValue,
      memberSpendRatio,
      paymentStats,
      dailyStats,
      topBooks,
    },
    message: 'success',
  })
})

export default router
