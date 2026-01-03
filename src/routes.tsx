import { createFileRoute, createRootRoute, createRouter } from '@tanstack/react-router'
import { LandingPage } from './routes/landing'
import { LoginPage } from './routes/login'
import { RegisterPage } from './routes/register'
import { DashboardLayout } from './routes/dashboard/layout'
import { DashboardPage } from './routes/dashboard/page'

const rootRoute = createRootRoute()

const landingRoute = createFileRoute('/')({
  component: LandingPage,
})

const loginRoute = createFileRoute('/login')({
  component: LoginPage,
})

const registerRoute = createFileRoute('/register')({
  component: RegisterPage,
})

const dashboardRoute = createFileRoute('/dashboard')({
  component: DashboardLayout,
})

const dashboardIndexRoute = createFileRoute('/dashboard/')({
  component: DashboardPage,
})

const routeTree = rootRoute.addChildren([
  landingRoute,
  loginRoute,
  registerRoute,
  dashboardRoute.addChildren([dashboardIndexRoute]),
])

export const router = createRouter({ routeTree })
