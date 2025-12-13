import type { FormEvent } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Label } from '../components/ui/label'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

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
  <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-16">
    {/* Swiss: Asymmetrical layout with bold typographic statement */}
    <div className="w-full max-w-[900px]">
      <div className="grid gap-12 md:grid-cols-[1.2fr,1fr] md:gap-16">
        {/* Left: Bold typographic statement */}
        <div className="flex flex-col justify-center" style={{ textAlign: 'left' }}>
          <div className="mb-6 flex items-center gap-4">
            <div className="h-4 w-4 bg-[#FF4F00]" />
            <span className="text-2xl font-bold tracking-[-0.02em] text-black">SPLITWISE</span>
          </div>
          <h1 
            className="mb-6 text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-black md:text-6xl"
            style={{ textAlign: 'left' }}
          >
            SPLIT EXPENSES WITH PRECISION
          </h1>
          <p 
            className="text-lg font-normal leading-relaxed tracking-[-0.01em] text-black/60"
            style={{ textAlign: 'left' }}
          >
            Track shared costs. Calculate balances. Settle up instantly. Mathematical clarity for group expenses.
          </p>
          {note ? (
            <div 
              className="mt-8 border-2 border-black bg-[#FF4F00] p-4"
              style={{ textAlign: 'left' }}
            >
              <p className="text-sm font-semibold uppercase tracking-[0.08em] text-white">
                {note.toUpperCase()}
              </p>
            </div>
          ) : null}
        </div>

        {/* Right: Clean form card */}
        <Card className="border-2 border-black bg-white">
          <CardHeader className="border-b-2 border-black p-6">
            <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'signin' | 'signup')}>
              <TabsList className="grid h-auto grid-cols-2 gap-0 bg-transparent p-0">
                <TabsTrigger 
                  value="signin"
                  className="h-12 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black data-[state=active]:bg-black data-[state=active]:text-white dark:data-[state=active]:bg-white dark:data-[state=active]:text-black"
                >
                  SIGN IN
                </TabsTrigger>
                <TabsTrigger 
                  value="signup"
                  className="h-12 border-2 border-l-0 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black data-[state=active]:bg-black data-[state=active]:text-white dark:data-[state=active]:bg-white dark:data-[state=active]:text-black"
                >
                  SIGN UP
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'signin' | 'signup')}>
              <TabsContent value="signin" className="mt-0">
                <AuthForm
                  mode="signin"
                  authForm={authForm}
                  setAuthForm={setAuthForm}
                  onAuthSubmit={onAuthSubmit}
                />
              </TabsContent>
              <TabsContent value="signup" className="mt-0">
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
    </div>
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
    <form className="space-y-6" onSubmit={onAuthSubmit} style={{ textAlign: 'left' }}>
      {mode === 'signup' ? (
        <div className="space-y-2">
          <Label 
            htmlFor="auth-name"
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
          >
            NAME
          </Label>
          <Input
            id="auth-name"
            name="name"
            placeholder="Your name"
            value={authForm.name}
            onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
            className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
          />
        </div>
      ) : null}
      <div className="space-y-2">
        <Label 
          htmlFor="auth-email"
          className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
        >
          EMAIL
        </Label>
        <Input
          id="auth-email"
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={authForm.email}
          onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
          className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
        />
      </div>
      <div className="space-y-2">
        <Label 
          htmlFor="auth-password"
          className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
        >
          PASSWORD
        </Label>
        <Input
          id="auth-password"
          type="password"
          name="password"
          placeholder="At least 6 characters"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={authForm.password}
          onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
          className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
        />
      </div>
      <Button 
        type="submit" 
        className="h-12 w-full border-2 border-black bg-[#FF4F00] text-sm font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90"
      >
        {mode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN'}
      </Button>
      <p className="text-xs font-normal tracking-[-0.01em] text-black/50">
        API: {API_URL}
      </p>
    </form>
  )
}
