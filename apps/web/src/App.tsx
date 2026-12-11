import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { UserShell } from './components/Shell.tsx'
import { SessionProvider, useSession } from './lib/session.tsx'
import { ArticlePage } from './pages/ArticlePage.tsx'
import { BookPage } from './pages/BookPage.tsx'
import { ContactPage } from './pages/ContactPage.tsx'
import { HallsPage } from './pages/HallsPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LibraryPage } from './pages/LibraryPage.tsx'
import { NewsPage } from './pages/NewsPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { CardPage } from './pages/CardPage.tsx'
import { CartPage } from './pages/CartPage.tsx'
import { CommunityPage } from './pages/CommunityPage.tsx'
import { DmPage } from './pages/DmPage.tsx'
import { NotificationsPage } from './pages/NotificationsPage.tsx'
import { ProfilePage } from './pages/ProfilePage.tsx'
import { PublicProfilePage } from './pages/PublicProfilePage.tsx'
import { PurchasePage } from './pages/PurchasePage.tsx'
import { ReaderPage } from './pages/ReaderPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'
import { SciencePage } from './pages/SciencePage.tsx'
import { BigBosApp } from './bigbos/BigBosApp.tsx'
import { SuperAdminApp } from './superadmin/SuperAdminApp.tsx'

export function App() {
  return (
    <SessionProvider>
      <Routes>
        <Route path="boshqaruv/*" element={<SuperAdminApp />} />
        <Route path="big-bos/*" element={<BigBosApp />} />
        <Route element={<UserShell />}>
          <Route index element={<HomePage />} />
          <Route path="kutubxona" element={<LibraryPage />} />
          <Route path="kutubxona/:bookId" element={<BookPage />} />
          <Route path="kutubxona/:bookId/oqish" element={<RequireProfile><ReaderPage /></RequireProfile>} />
          <Route path="kutubxona/:bookId/xarid" element={<RequireProfile><PurchasePage /></RequireProfile>} />
          <Route path="savat" element={<RequireProfile><CartPage /></RequireProfile>} />
          <Route path="zallar" element={<HallsPage />} />
          <Route path="ilmiy" element={<SciencePage />} />
          <Route path="murojaat" element={<ContactPage />} />
          <Route path="yangiliklar" element={<NewsPage />} />
          <Route path="yangiliklar/:articleId" element={<ArticlePage />} />
          <Route path="profil" element={<ProfilePage />} />
          <Route path="royxat" element={<RegisterPage />} />
          <Route path="bildirishnomalar" element={<NotificationsPage />} />
          <Route path="hamjamiyat" element={<CommunityPage />} />
          <Route path="jamiyat" element={<CommunityPage />} />
          <Route path="xabar/:userId" element={<DmPage />} />
          <Route path="foydalanuvchi/:userId" element={<PublicProfilePage />} />
          <Route path="karta/:cardId" element={<CardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </SessionProvider>
  )
}

function RequireProfile({ children }: { children: ReactNode }) {
  const { profile } = useSession()
  const location = useLocation()
  if (!profile?.faceVerified || !profile.livenessVerified) {
    return <Navigate to="/royxat" replace state={{ from: location.pathname }} />
  }
  return children
}
