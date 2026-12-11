export type BookComment = {
  id: string
  bookId: string
  userId: string
  userName: string
  text: string
  createdAt: string
}

export type BookEngagement = {
  likes: Record<string, string[]>
  comments: BookComment[]
  pins: Record<string, string[]>
  authorFollows: Record<string, string[]>
}

const KEY = 'jpi-arm-book-social'

function read(): BookEngagement {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { likes: {}, comments: [], pins: {}, authorFollows: {} }
    return JSON.parse(raw) as BookEngagement
  } catch {
    return { likes: {}, comments: [], pins: {}, authorFollows: {} }
  }
}

function write(state: BookEngagement) {
  localStorage.setItem(KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('arm-book-social'))
}

export function loadBookSocial() {
  return read()
}

export function likeCount(bookId: string) {
  return read().likes[bookId]?.length ?? 0
}

export function hasLiked(bookId: string, userId: string) {
  return read().likes[bookId]?.includes(userId) ?? false
}

export function toggleLike(bookId: string, userId: string) {
  const state = read()
  const list = new Set(state.likes[bookId] ?? [])
  if (list.has(userId)) list.delete(userId)
  else list.add(userId)
  state.likes[bookId] = [...list]
  write(state)
}

export function commentsFor(bookId: string) {
  return read().comments.filter((item) => item.bookId === bookId)
}

export function addComment(input: { bookId: string; userId: string; userName: string; text: string }) {
  const text = input.text.trim()
  if (text.length < 2) return
  const state = read()
  state.comments = [
    {
      id: crypto.randomUUID(),
      bookId: input.bookId,
      userId: input.userId,
      userName: input.userName,
      text,
      createdAt: new Date().toISOString(),
    },
    ...state.comments,
  ]
  write(state)
}

export function pinBook(bookId: string, userId: string) {
  const state = read()
  const list = new Set(state.pins[userId] ?? [])
  list.add(bookId)
  state.pins[userId] = [...list]
  write(state)
}

export function followAuthor(authorKey: string, userId: string) {
  const state = read()
  const list = new Set(state.authorFollows[authorKey] ?? [])
  if (list.has(userId)) list.delete(userId)
  else list.add(userId)
  state.authorFollows[authorKey] = [...list]
  write(state)
}

export function authorFollowers(authorKey: string) {
  return read().authorFollows[authorKey]?.length ?? 0
}

export function shareLink(bookId: string) {
  return `${window.location.origin}/kutubxona/${bookId}?taklif=1`
}
