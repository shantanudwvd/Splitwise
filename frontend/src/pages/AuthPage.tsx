import type { FormEvent } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export const AuthPage = ({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  onAuthSubmit,
  note,
}: {
  authMode: 'signin' | 'signup'
  setAuthMode: (mode: 'signin' | 'signup') => void
  authForm: { name: string; email: string; password: string }
  setAuthForm: React.Dispatch<
    React.SetStateAction<{ name: string; email: string; password: string }>
  >
  onAuthSubmit: (event: FormEvent<HTMLFormElement>) => void
  note: string
}) => (
  <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
    <Card className="w-full max-w-2xl bg-card/90 border-border/60 shadow-xl">
      <CardHeader className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Shared expenses</p>
        <CardTitle className="text-3xl">Sign in to start splitting</CardTitle>
        <CardDescription>
          Create an account to keep your expenses and balances in sync via your MongoDB-backed API at{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{API_URL}</code>.
        </CardDescription>
        {note ? (
          <Badge variant="secondary" className="w-fit">
            {note}
          </Badge>
        ) : null}
      </CardHeader>
      <CardContent>
        <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'signin' | 'signup')}>
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Sign up</TabsTrigger>
          </TabsList>
          <TabsContent value="signin" className="pt-4">
            <AuthForm
              mode="signin"
              authForm={authForm}
              setAuthForm={setAuthForm}
              onAuthSubmit={onAuthSubmit}
            />
          </TabsContent>
          <TabsContent value="signup" className="pt-4">
            <AuthForm
              mode="signup"
              authForm={authForm}
              setAuthForm={setAuthForm}
              onAuthSubmit={onAuthSubmit}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  </div>
)

const AuthForm = ({
  mode,
  authForm,
  setAuthForm,
  onAuthSubmit,
}: {
  mode: 'signin' | 'signup'
  authForm: { name: string; email: string; password: string }
  setAuthForm: React.Dispatch<React.SetStateAction<{ name: string; email: string; password: string }>>
  onAuthSubmit: (event: FormEvent<HTMLFormElement>) => void
}) => {
  return (
    <form className="space-y-3" onSubmit={onAuthSubmit}>
      {mode === 'signup' ? (
        <div className="space-y-1">
          <Label htmlFor="auth-name">Name</Label>
          <Input
            id="auth-name"
            name="name"
            placeholder="Your name"
            value={authForm.name}
            onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
          />
        </div>
      ) : null}
      <div className="space-y-1">
        <Label htmlFor="auth-email">Email</Label>
        <Input
          id="auth-email"
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={authForm.email}
          onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="auth-password">Password</Label>
        <Input
          id="auth-password"
          type="password"
          name="password"
          placeholder="At least 6 characters"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={authForm.password}
          onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
        />
      </div>
      <Button type="submit" className="w-full">
        {mode === 'signup' ? 'Create account' : 'Sign in'}
      </Button>
      <p className="text-xs text-muted-foreground">
        Backed by your own Express + MongoDB API ({API_URL}).
      </p>
    </form>
  )
}
