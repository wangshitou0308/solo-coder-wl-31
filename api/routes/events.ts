import { Router, type Request, type Response } from 'express'
import { randomUUID } from 'crypto'
import type { BookEvent, EventRegistration, EventCheckin } from '../../src/types'
import {
  bookEvents,
  eventRegistrations,
  eventCheckins,
  members,
  books,
} from '../src/data/mockData.js'

const router = Router()

const genCheckinCode = () => Math.random().toString(36).substring(2, 8).toUpperCase()

router.get('/', (req: Request, res: Response): void => {
  const { status, theme, search, page = '1', pageSize = '20' } = req.query
  let result = [...bookEvents]

  if (status) {
    result = result.filter((e) => e.status === status)
  }
  if (theme) {
    result = result.filter((e) => e.theme === theme)
  }
  if (search) {
    const keyword = String(search).toLowerCase()
    result = result.filter(
      (e) => e.title.toLowerCase().includes(keyword) || e.description.toLowerCase().includes(keyword)
    )
  }

  result.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())

  const total = result.length
  const pageNum = parseInt(String(page), 10)
  const size = parseInt(String(pageSize), 10)
  const start = (pageNum - 1) * size
  const list = result.slice(start, start + size)

  const listWithDetails = list.map((e) => {
    const book = books.find((b) => b.id === e.bookId)
    const regCount = eventRegistrations.filter((r) => r.eventId === e.id).length
    const checkinCount = eventCheckins.filter((c) => {
      const reg = eventRegistrations.find((r) => r.id === c.registrationId)
      return reg?.eventId === e.id
    }).length
    return {
      ...e,
      bookTitle: book?.title,
      bookCover: book?.coverUrl,
      registrationCount: regCount,
      checkinCount,
    }
  })

  res.json({
    code: 0,
    data: { list: listWithDetails, total, page: pageNum, pageSize: size },
    message: 'success',
  })
})

router.get('/calendar', (req: Request, res: Response): void => {
  const { start, end } = req.query
  let result = [...bookEvents]

  if (start && String(start)) {
    const s = new Date(String(start)).getTime()
    result = result.filter((e) => new Date(e.startTime).getTime() >= s)
  }
  if (end) {
    const e = new Date(String(end)).getTime() + 86400000
    result = result.filter((ev) => new Date(ev.startTime).getTime() < e)
  }

  const calendarData = result.map((e) => ({
    id: e.id,
    title: e.title,
    start: e.startTime,
    end: e.endTime,
    status: e.status,
    theme: e.theme,
    location: e.location,
  }))

  res.json({ code: 0, data: calendarData, message: 'success' })
})

router.get('/:id', (req: Request, res: Response): void => {
  const event = bookEvents.find((e) => e.id === req.params.id)
  if (!event) {
    res.json({ code: 1, data: null, message: '活动不存在' })
    return
  }
  const book = books.find((b) => b.id === event.bookId)
  const registrations = eventRegistrations.filter((r) => r.eventId === event.id)
  const regDetails = registrations.map((r) => {
    const member = members.find((m) => m.id === r.memberId)
    const checkin = eventCheckins.find((c) => c.registrationId === r.id)
    return {
      ...r,
      memberName: member?.name,
      memberPhone: member?.phone,
      memberLevel: member?.level,
      checkedIn: !!checkin,
      checkinTime: checkin?.checkinTime,
    }
  })

  res.json({
    code: 0,
    data: {
      ...event,
      bookTitle: book?.title,
      bookIsbn: book?.isbn,
      bookCover: book?.coverUrl,
      registrations: regDetails,
      registrationCount: registrations.length,
      checkinCount: regDetails.filter((r) => r.checkedIn).length,
    },
    message: 'success',
  })
})

router.post('/', (req: Request, res: Response): void => {
  const body = req.body as Partial<BookEvent>
  const newEvent: BookEvent = {
    id: `evt-${randomUUID().slice(0, 8)}`,
    title: body.title || '',
    theme: body.theme || '',
    bookId: body.bookId || null,
    startTime: body.startTime || new Date().toISOString(),
    endTime: body.endTime || new Date(Date.now() + 3600000).toISOString(),
    location: body.location || '',
    capacity: body.capacity || 20,
    fee: body.fee || 0,
    description: body.description || '',
    summary: '',
    photos: [],
    status: body.status || 'DRAFT',
    createdAt: new Date().toISOString(),
  }
  bookEvents.push(newEvent)
  res.json({ code: 0, data: newEvent, message: '创建成功' })
})

router.put('/:id', (req: Request, res: Response): void => {
  const index = bookEvents.findIndex((e) => e.id === req.params.id)
  if (index === -1) {
    res.json({ code: 1, data: null, message: '活动不存在' })
    return
  }
  bookEvents[index] = { ...bookEvents[index], ...req.body, id: bookEvents[index].id }
  res.json({ code: 0, data: bookEvents[index], message: '更新成功' })
})

router.post('/:id/register', (req: Request, res: Response): void => {
  const { memberId } = req.body as { memberId?: string }
  const event = bookEvents.find((e) => e.id === req.params.id)
  if (!event) {
    res.json({ code: 1, data: null, message: '活动不存在' })
    return
  }
  const member = members.find((m) => m.id === memberId)
  if (!member) {
    res.json({ code: 1, data: null, message: '会员不存在' })
    return
  }
  const existing = eventRegistrations.find((r) => r.eventId === event.id && r.memberId === member.id)
  if (existing) {
    res.json({ code: 1, data: null, message: '已预约成功，请勿重复预约' })
    return
  }
  const regCount = eventRegistrations.filter((r) => r.eventId === event.id).length
  if (regCount >= event.capacity) {
    res.json({ code: 1, data: null, message: '活动名额已满' })
    return
  }
  if (event.status !== 'PUBLISHED' && event.status !== 'ONGOING') {
    res.json({ code: 1, data: null, message: '活动未开放预约' })
    return
  }

  const registration: EventRegistration = {
    id: randomUUID(),
    eventId: event.id,
    memberId: member.id,
    checkinCode: genCheckinCode(),
    registeredAt: new Date().toISOString(),
  }
  eventRegistrations.push(registration)

  res.json({ code: 0, data: registration, message: '预约成功' })
})

router.post('/:id/checkin', (req: Request, res: Response): void => {
  const { memberId, checkinCode } = req.body as { memberId?: string; checkinCode?: string }
  const event = bookEvents.find((e) => e.id === req.params.id)
  if (!event) {
    res.json({ code: 1, data: null, message: '活动不存在' })
    return
  }

  let registration: EventRegistration | undefined
  if (checkinCode) {
    registration = eventRegistrations.find(
      (r) => r.eventId === event.id && r.checkinCode === checkinCode.toUpperCase()
    )
  } else if (memberId) {
    registration = eventRegistrations.find((r) => r.eventId === event.id && r.memberId === memberId)
  }

  if (!registration) {
    res.json({ code: 1, data: null, message: '未找到预约记录' })
    return
  }
  const existingCheckin = eventCheckins.find((c) => c.registrationId === registration!.id)
  if (existingCheckin) {
    res.json({ code: 1, data: null, message: '已签到，请勿重复签到' })
    return
  }

  const checkin: EventCheckin = {
    id: randomUUID(),
    registrationId: registration.id,
    checkinTime: new Date().toISOString(),
  }
  eventCheckins.push(checkin)

  const member = members.find((m) => m.id === registration!.memberId)
  res.json({
    code: 0,
    data: { ...checkin, memberName: member?.name, eventTitle: event.title },
    message: '签到成功',
  })
})

router.post('/:id/summary', (req: Request, res: Response): void => {
  const { summary, photos = [] } = req.body as { summary?: string; photos?: string[] }
  const event = bookEvents.find((e) => e.id === req.params.id)
  if (!event) {
    res.json({ code: 1, data: null, message: '活动不存在' })
    return
  }
  if (summary) {
    event.summary = summary
  }
  if (photos && Array.isArray(photos)) {
    event.photos = [...event.photos, ...photos]
  }
  res.json({ code: 0, data: event, message: '上传成功' })
})

export default router
