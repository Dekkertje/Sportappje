import type { Metadata } from 'next'
import LoginForm from './login-form'

export const metadata: Metadata = { title: 'Inloggen · LouiMoves' }

export default function LoginPage() {
  return <LoginForm />
}
