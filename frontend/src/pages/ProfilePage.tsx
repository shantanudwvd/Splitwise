import type { Preferences, User } from '../types'
import { formatCurrency } from '../utils/finance'

const currencyOptions = [
  'USD',
  'EUR',
  'GBP',
  'INR',
  'CAD',
  'AUD',
  'JPY',
  'CHF',
  'ZAR',
]

export const ProfilePage = ({
  currentUser,
  preferences,
  setPreferences,
}: {
  currentUser: User | null
  preferences: Preferences
  setPreferences: React.Dispatch<React.SetStateAction<Preferences>>
}) => (
  <div className="page">
    <section className="panel">
      <div className="panel__head">
        <div>
          <p className="eyebrow">Profile</p>
          <h2>Your preferences</h2>
        </div>
        <span className="badge">Account</span>
      </div>

      <div className="profile-summary">
        <div>
          <p className="helper small">Signed in as</p>
          <div className="auth-name">{currentUser?.name}</div>
          <div className="auth-email">{currentUser?.email}</div>
        </div>
        <div className="profile-chip">
          Default currency: <strong>{preferences.currency}</strong>
        </div>
      </div>

      <div className="stacked">
        <div className="field">
          <label htmlFor="currency">Currency</label>
          <select
            id="currency"
            value={preferences.currency}
            onChange={(event) =>
              setPreferences((prev) => ({ ...prev, currency: event.target.value }))
            }
          >
            {currencyOptions.map((code) => {
              const sample = formatCurrency(123.45, code)
              return (
                <option key={code} value={code}>
                  {code} — {sample}
                </option>
              )
            })}
          </select>
          <p className="helper">Choose how amounts are displayed.</p>
        </div>

        <div className="field toggles">
          <label>Expense preferences</label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={preferences.autoIncludePayer}
              onChange={(event) =>
                setPreferences((prev) => ({ ...prev, autoIncludePayer: event.target.checked }))
              }
            />
            <span>Automatically include payer in split</span>
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={preferences.showSettlements}
              onChange={(event) =>
                setPreferences((prev) => ({ ...prev, showSettlements: event.target.checked }))
              }
            />
            <span>Show settle-up recommendations</span>
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={preferences.notificationsEnabled}
              onChange={(event) =>
                setPreferences((prev) => ({ ...prev, notificationsEnabled: event.target.checked }))
              }
            />
            <span>Show in-app notifications</span>
          </label>
        </div>
      </div>
    </section>
  </div>
)
