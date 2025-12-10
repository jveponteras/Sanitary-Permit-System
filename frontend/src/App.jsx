import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './Layout/Layout'
import AdminLayout from './Layout/AdminLayout'
import UserLayout from './Layout/UserLayout'
import InspectorLayout from './Layout/InspectorLayout'
import Home from './Pages/Home/Home'
import AboutUs from './Pages/AboutUs/AboutUs'
import ApplicationPage from './Pages/Application/Application'
import Services from './Pages/Services/Services'
import Success from './Pages/Success/Success'
import UserLogin from './Pages/Login/UserLogin'
import AdminLogin from './Pages/Login/AdminLogin'
import InspectorLogin from './Pages/Login/InspectorLogin'
import Register from './Pages/Login/Register'
import NotFound from './Pages/NotFound/NotFound'
import Dashboard from './Pages/Admin/Dashboard'
import CRUDOperations from './Pages/Admin/CRUDOperations'
import Users from './Pages/Admin/Users'
import Applications from './Pages/Admin/Applications'
import Certifications from './Pages/Admin/Certifications'
import Inspectors from './Pages/Admin/Inspectors'
import Payments from './Pages/Admin/Payments'
import UserDashboard from './Pages/User/Dashboard'
import UserApplications from './Pages/User/Applications'
import UserCertifications from './Pages/User/Certifications'
import InspectorDashboard from './Pages/Inspector/Dashboard'
import InspectorApplications from './Pages/Inspector/Applications'
import InspectorCertifications from './Pages/Inspector/Certifications'

const App = () => {
  return (
    <Routes>
      {/* All pages with layout (navbar and footer) */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<AboutUs />} />
        <Route path="services" element={<Services />} />
        <Route path="application" element={<ApplicationPage />} />
        <Route path="success" element={<Success />} />
        <Route path="login" element={<UserLogin />} />
        <Route path="register" element={<Register />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="inspector/login" element={<InspectorLogin />} />
      </Route>

      {/* Admin dashboard routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="crud" element={<CRUDOperations />} />
        <Route path="users" element={<Users />} />
        <Route path="inspectors" element={<Inspectors />} />
        <Route path="applications" element={<Applications />} />
        <Route path="certifications" element={<Certifications />} />
        <Route path="payments" element={<Payments />} />
      </Route>

      {/* User dashboard routes */}
      <Route path="/user" element={<UserLayout />}>
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="applications" element={<UserApplications />} />
        <Route path="certifications" element={<UserCertifications />} />
      </Route>

      {/* Inspector dashboard routes */}
      <Route path="/inspector" element={<InspectorLayout />}>
        <Route path="dashboard" element={<InspectorDashboard />} />
        <Route path="applications" element={<InspectorApplications />} />
        <Route path="certifications" element={<InspectorCertifications />} />
      </Route>
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App