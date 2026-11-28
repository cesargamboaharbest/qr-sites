// "Kura" style for menus without a cart: photo header, ribbon section titles,
// dotted price leaders and two columns on wide screens. Same look as the
// original hand-built Kura menu (pages/KuraMenu.jsx), driven by API data.
import { t } from '../i18n/index.js'
import { formatPrice } from '../utils/format.js'
import { groupByCategory, splitSeasonal } from '../utils/products.js'
import { useSectionNav } from './useSectionNav.js'
import heroUrl from '../assets/kura-hero.png'
import '../pages/KuraMenu.css'

function MenuItem({ product, currency, renderAction }) {
  return (
    <li className={product.available ? 'kura-item' : 'kura-item is-sold-out'}>
      <div className="kura-item-line">
        <span className="kura-item-name">{product.name}</span>
        <span className="kura-leader" aria-hidden="true" />
        <span className="kura-price">{formatPrice(product.price, currency)}</span>
      </div>
      {product.description && <p className="kura-item-desc">{product.description}</p>}
      {!product.available && <p className="kura-sold-out">{t('menu.soldOut')}</p>}
      {renderAction?.(product)}
    </li>
  )
}

// ---------- "Agregar estilo navideño" (Business.christmas) ----------
const GARLAND_WIRE = 'M0 6 Q75 40 150 10 Q225 40 300 10 Q375 40 450 10 Q525 40 600 6'
const BULB_POINTS = [
  [37, 19], [75, 24], [112, 21], [187, 21], [225, 25], [262, 21],
  [337, 21], [375, 25], [412, 21], [487, 21], [525, 24], [562, 19],
]
const BULB_COLORS = ['#d63c40', '#f0c14b', '#fbf6e4']

// A string of lights across the top of a seasonal card, cycling colours
function Garland() {
  return (
    <svg className="kura-garland" viewBox="0 0 600 60" aria-hidden="true" focusable="false">
      <path d={GARLAND_WIRE} fill="none" stroke="#2c3a17" strokeWidth="11" strokeLinecap="round" />
      <path d={GARLAND_WIRE} fill="none" stroke="#45632a" strokeWidth="6" strokeDasharray="2 5" />
      {BULB_POINTS.map(([x, y], i) => (
        <g key={x}>
          <rect x={x - 3} y={y} width="6" height="5" rx="1" fill="#2a2a20" />
          <ellipse
            className="kura-bulb"
            style={{ '--i': i, '--k': i % 3, '--c': BULB_COLORS[i % 3] }}
            cx={x}
            cy={y + 12}
            rx="5.5"
            ry="8"
          />
        </g>
      ))}
    </svg>
  )
}

// A red bow pinned to the corner of each section's ribbon
function Bow() {
  return (
    <svg className="kura-bow" viewBox="0 0 48 40" aria-hidden="true" focusable="false">
      <path d="M22 19 L13 38 L18 35.5 L20.5 39.5 L25 21 Z" fill="#a82a2e" />
      <path d="M26 19 L35 38 L30 35.5 L27.5 39.5 L23 21 Z" fill="#a82a2e" />
      <path d="M24 18 C14 3 1 5 3.5 15.5 C5.5 24 16 22.5 24 18 Z" fill="#d63c40" />
      <path d="M24 18 C34 3 47 5 44.5 15.5 C42.5 24 32 22.5 24 18 Z" fill="#d63c40" />
      <path d="M22 17 C15 9 8 9 7.5 14" fill="none" stroke="#f08a8c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M26 17 C33 9 40 9 40.5 14" fill="none" stroke="#f08a8c" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="19.5" y="13.5" width="9" height="9.5" rx="2.5" fill="#b8302f" />
      <circle cx="24" cy="18.2" r="1.6" fill="#f0c14b" />
    </svg>
  )
}

// "Producto de temporada": big cards on a leaf-green panel above the sections
function SeasonalBlock({ products, currency, renderAction, christmas }) {
  if (products.length === 0) return null
  return (
    <section className="kura-seasonal" aria-labelledby="kura-seasonal-title">
      <h2 id="kura-seasonal-title" className="kura-seasonal-title">
        {t('menu.seasonal', { count: products.length })}
      </h2>
      <ul className="kura-seasonal-list">
        {products.map((p) => (
          <li key={p._id} className={p.available ? 'kura-seasonal-card' : 'kura-seasonal-card is-sold-out'}>
            {christmas && <Garland />}
            <span className="kura-seasonal-kicker">★ {t('menu.seasonalKicker')}</span>
            <h3 className="kura-seasonal-name">{p.name}</h3>
            {p.description && <p className="kura-seasonal-desc">{p.description}</p>}
            <p className="kura-seasonal-price">{formatPrice(p.price, currency)}</p>
            {!p.available && <p className="kura-sold-out">{t('menu.soldOut')}</p>}
            {renderAction?.(p)}
          </li>
        ))}
      </ul>
    </section>
  )
}

// `renderAction(product)` adds a control to each product (the waiter's
// "Agregar" when taking an order); the public menu has none. `footer` goes
// last inside the page (the public menu's Dashi credit)
export default function KuraTheme({ business, renderAction, footer }) {
  const { seasonal, regular } = splitSeasonal(business.products)
  const sections = groupByCategory(regular, t('products.uncategorized'), business.categoryOrder)
  const { rootRef, active, goToSection } = useSectionNav(sections, '.kura-section')

  return (
    <div className={business.christmas ? 'kura is-christmas' : 'kura'} ref={rootRef}>
      <header
        className="kura-header"
        style={{ backgroundImage: `url(${heroUrl})` }}
        role="img"
        aria-label={business.name}
      />
      <h1 className="visually-hidden">{business.name}</h1>

      {sections.length > 1 && (
        <nav className="kura-tabs" aria-label={t('menu.categoriesLabel')}>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={(e) => goToSection(e, s.id)}
                  className={active === s.id ? 'is-active' : undefined}
                  aria-current={active === s.id ? 'true' : undefined}
                >
                  {s.category}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <SeasonalBlock
        products={seasonal}
        currency={business.currency}
        renderAction={renderAction}
        christmas={business.christmas}
      />

      <main className={business.twoColumns ? 'kura-sheet is-two-col' : 'kura-sheet'}>
        {business.products.length === 0 && <p className="kura-note">{t('menu.emptyMenu')}</p>}
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="kura-section" aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`} className="kura-ribbon">
              {business.christmas && <Bow />}
              <span>{s.category}</span>
            </h2>
            <ul className="kura-items">
              {s.items.map((p) => (
                <MenuItem key={p._id} product={p} currency={business.currency} renderAction={renderAction} />
              ))}
            </ul>
          </section>
        ))}
      </main>

      {business.description && (
        <footer className="kura-footer">
          <p>{business.description}</p>
        </footer>
      )}
      {footer}
    </div>
  )
}
