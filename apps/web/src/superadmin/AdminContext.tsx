import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { createId, loadAdminState, saveAdminState } from './adminStore.ts'
import type {
  AdminBook,
  AdminHall,
  AdminNews,
  AdminRequest,
  AdminState,
  AdminUser,
  ChatMessage,
  ChatThread,
  UserPost,
} from './adminTypes.ts'

type AdminApi = {
  state: AdminState
  refresh: () => void
  updateUser: (id: string, patch: Partial<AdminUser>) => void
  ensureUserThread: (userId: string, subject: string) => ChatThread
  sendMessage: (threadId: string, text: string) => void
  setThreadStatus: (threadId: string, status: AdminState['threads'][number]['status']) => void
  updatePost: (id: string, patch: Partial<UserPost>) => void
  upsertPost: (post: UserPost) => void
  upsertBook: (book: AdminBook) => void
  removeBook: (id: string) => void
  updateHall: (id: string, patch: Partial<AdminHall>) => void
  upsertNews: (item: AdminNews) => void
  removeNews: (id: string) => void
  updateRequest: (id: string, patch: Partial<AdminRequest>) => void
}

const AdminContext = createContext<AdminApi | null>(null)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminState>(() => loadAdminState())

  function commit(next: AdminState) {
    saveAdminState(next)
    setState(next)
  }

  const api = useMemo<AdminApi>(
    () => ({
      state,
      refresh: () => setState(loadAdminState()),
      updateUser: (id, patch) => {
        commit({
          ...state,
          users: state.users.map((user) => (user.id === id ? { ...user, ...patch } : user)),
        })
      },
      ensureUserThread: (userId, subject) => {
        const existing = state.threads.find((item) => item.userId === userId)
        if (existing) return existing
        const created: ChatThread = {
          id: createId('th'),
          userId,
          subject,
          kind: 'support',
          status: 'open',
          updatedAt: new Date().toISOString(),
        }
        commit({ ...state, threads: [created, ...state.threads] })
        return created
      },
      sendMessage: (threadId, text) => {
        const message: ChatMessage = {
          id: createId('msg'),
          threadId,
          from: 'admin',
          text: text.trim(),
          createdAt: new Date().toISOString(),
        }
        if (!message.text) return
        commit({
          ...state,
          messages: [...state.messages, message],
          threads: state.threads.map((thread) =>
            thread.id === threadId ? { ...thread, updatedAt: message.createdAt, status: 'pending' } : thread,
          ),
        })
      },
      setThreadStatus: (threadId, status) => {
        commit({
          ...state,
          threads: state.threads.map((thread) => (thread.id === threadId ? { ...thread, status } : thread)),
        })
      },
      updatePost: (id, patch) => {
        commit({
          ...state,
          posts: state.posts.map((post) => (post.id === id ? { ...post, ...patch } : post)),
        })
      },
      upsertPost: (post) => {
        const exists = state.posts.some((item) => item.id === post.id)
        commit({
          ...state,
          posts: exists ? state.posts.map((item) => (item.id === post.id ? post : item)) : [post, ...state.posts],
        })
      },
      upsertBook: (book) => {
        const exists = state.books.some((item) => item.id === book.id)
        commit({
          ...state,
          books: exists ? state.books.map((item) => (item.id === book.id ? book : item)) : [book, ...state.books],
        })
      },
      removeBook: (id) => {
        commit({ ...state, books: state.books.filter((book) => book.id !== id) })
      },
      updateHall: (id, patch) => {
        commit({
          ...state,
          halls: state.halls.map((hall) => (hall.id === id ? { ...hall, ...patch } : hall)),
        })
      },
      upsertNews: (item) => {
        const exists = state.news.some((news) => news.id === item.id)
        commit({
          ...state,
          news: exists ? state.news.map((news) => (news.id === item.id ? item : news)) : [item, ...state.news],
        })
      },
      removeNews: (id) => {
        commit({ ...state, news: state.news.filter((item) => item.id !== id) })
      },
      updateRequest: (id, patch) => {
        commit({
          ...state,
          requests: state.requests.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })
      },
    }),
    [state],
  )

  return <AdminContext.Provider value={api}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const value = useContext(AdminContext)
  if (!value) throw new Error('AdminProvider topilmadi')
  return value
}
