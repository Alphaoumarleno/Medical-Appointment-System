import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import BookingPage        from '@/pages/BookingPage'
import MyAppointmentsPage from '@/pages/MyAppointmentsPage'
import AdminPage          from '@/pages/AdminPage'
import LoginPage          from '@/pages/LoginPage'
import Layout             from '@/pages/Layout'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index                    element={<Navigate to="/booking" replace />} />
          <Route path="booking"           element={<BookingPage />} />
          <Route path="my-appointments"   element={<MyAppointmentsPage />} />
          <Route path="admin"             element={<AdminPage />} />
          <Route path="login"             element={<LoginPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}