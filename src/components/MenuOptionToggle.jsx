import { useState } from 'react'
import { errorMessage, t } from '../i18n/index.js'

// A yes/no option of menus without a cart (e.g. Business.twoColumns,
// Business.christmas), saved right away. `option` is the business field;
// its label and hint are `products.<option>` and `products.<option>Hint`
export default function MenuOptionToggle({ business, mutate, option }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function toggle(e) {
    setPending(true)
    setError('')
    try {
      await mutate('', 'PATCH', { [option]: e.target.checked })
    } catch (err) {
      setError(errorMessage(err.code))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="preview-option">
      <label>
        <input type="checkbox" checked={Boolean(business[option])} onChange={toggle} disabled={pending} />
        <span>{t(`products.${option}`)}</span>
      </label>
      <small className="muted">{t(`products.${option}Hint`)}</small>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  )
}
