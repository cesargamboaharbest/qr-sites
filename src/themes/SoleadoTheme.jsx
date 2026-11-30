// "Soleado" read-only menu, after Coco Víquez's printed menu: watercolour
// yellow page with palm fronds in the top corners, a brown band behind three
// gold-ringed food photos, coloured block headers for each section, bold dishes
// with a teal description and the price on the right.
// The cart version is `.pm--soleado` in pages/PublicMenu.css.
import { t } from '../i18n/index.js'
import { formatPrice } from '../utils/format.js'
import { groupByCategory, splitSeasonal } from '../utils/products.js'
import { useSectionNav } from './useSectionNav.js'
import './SoleadoTheme.css'

// Theme photos: the three circles under the header and the strip at the end.
// Empty = a placeholder circle. `logo` replaces the name in the header.
const FOOD = 'https://cocoviquez.com/comida/'
const PHOTOS = {
  logo: 'https://cocoviquez.com/logo/logo.webp',
  hero: [
    `${FOOD}WhatsApp%20Image%202026-04-05%20at%2022.08.07.jpeg`,
    `${FOOD}WhatsApp%20Image%202026-04-05%20at%2022.08.05.jpeg`,
    `${FOOD}WhatsApp%20Image%202026-04-05%20at%2022.08.05%20(3).jpeg`,
  ],
  footer: [
    `${FOOD}WhatsApp%20Image%202026-04-05%20at%2022.08.12.jpeg`,
    `${FOOD}WhatsApp%20Image%202026-04-05%20at%2022.08.10.jpeg`,
    `${FOOD}WhatsApp%20Image%202026-04-05%20at%2022.08.10%20(2).jpeg`,
  ],
}

// The printed menu's fixed text and layout, by business slug. Products,
// prices and categories still come from the business; this adds what the
// menu has no field for. Images are in public/coco (taken from the PDF).
const BRANDS = {
  'restaurante-coco-viquez': {
    // The logo already says "Restaurante"
    kicker: '',
    logo: '/coco/logo.png',
    background: '/coco/fondo.jpg',
    tagline: '“De nuestro servicio nace la amistad”',
    legacy: '“Un legado de comercio que comienza en 1991 en Ciudad Quesada por Abraham “Coco” Víquez, fundador y dueño”',
    legacyEn: '“A commercial legacy that began in 1991 in Ciudad Quesada, established by Abraham ‘Coco’ Víquez, founder and owner.”',
    hours: ['Lunes a domingo | Monday - Sunday', '7 am - 9 pm'],
    // Description lines "Español / English" are split in two, the English in teal
    bilingual: true,
    buffet: {
      category: 'Buffet',
      title: ['Estilo buffet diferentes opciones', 'Buffet style different options'],
      photos: ['/coco/desayuno.jpg', '/coco/almuerzo.jpg', '/coco/cena.jpg'],
    },
    // Header colour of each section, as printed
    colors: {
      Pastas: '#ef8a12',
      'Mariscos | Seafood': '#2589b5',
      'Acompañamientos a elegir (2) | Sides to choose (2)': '#4a2e17',
      Snacks: '#12505f',
      'Arroces | Fried rice': '#79a61c',
      'Especialidades | Special dishes': '#6a2c91',
      Vegetarianos: '#2e2a6e',
      'Bebidas | Drinks': '#5b3f9c',
      'Bebidas calientes | Hot drinks': '#23998a',
      'Bebidas frías | Cold drinks': '#2a5ca8',
      Smoothies: '#6e9228',
      'Cócteles | Cocktails': '#c4603f',
      'Cervezas nacionales | Costa Rican beers': '#a8401c',
      'Cervezas internacionales | International beers': '#a8401c',
      'Cerveza artesanal de Costa Rica | Craft beer': '#a8401c',
      'Licores | Liquors | Spirits': '#4f9e3a',
      'Vinos | Our wine selection': '#5a5aa8',
    },
    // Line under a section header
    notes: {
      Pastas: 'Incluye pan al ajillo / Including garlic bread',
      'Especialidades | Special dishes': '2 acompañamientos incluidos / Special dishes 2 sides included',
      Smoothies: 'Frutas: mango, fresa, guanábana, mora, piña, limonada con hierbabuena, sandía y papaya',
      'Cócteles | Cocktails': 'Happy hour from 4 pm to 6 pm',
      'Vinos | Our wine selection': 'Botella / Bottle ₡20.000',
    },
    // Photo at the end of a section
    sectionPhotos: {
      'Acompañamientos a elegir (2) | Sides to choose (2)': '/coco/pescado.jpg',
    },
    contact: {
      social: '@restauranteCocoViquez',
      follow: ['Síguenos en nuestras redes sociales', 'Follow us on our social media'],
      web: 'www.cocoviquez.com',
      phone: 'Tel: 2672-0029 / SINPE: 8902-0888',
      taxes: 'Precios sin impuestos incluidos | No taxes included',
    },
  },
}

// A palm frond for the top corners: leaflets along a curved stem, longest in
// the middle. The right one is mirrored in CSS.
const FROND = (() => {
  const at = (t) => {
    const u = 1 - t
    return [2 * u * t * 150 + t * t * 300, 2 * u * t * 10 + t * t * 190]
  }
  const leaves = []
  for (let i = 1; i <= 26; i++) {
    const t = i / 27
    const [x, y] = at(t)
    const [x2, y2] = at(t + 0.01)
    const len = Math.hypot(x2 - x, y2 - y)
    const [tx, ty] = [(x2 - x) / len, (y2 - y) / len]
    const size = 20 + 70 * Math.sin(Math.PI * t) * (1 - t * 0.35)
    for (const side of [1, -1]) {
      // the normal on this side, swept forward along the stem
      const nx = -ty * side * 0.8 + tx * 0.6
      const ny = tx * side * 0.8 + ty * 0.6
      leaves.push(`M${x.toFixed(1)} ${y.toFixed(1)}q${(nx * size * 0.5 + tx * 8).toFixed(1)} ${(ny * size * 0.5 + ty * 8).toFixed(1)} ${(nx * size).toFixed(1)} ${(ny * size + 6).toFixed(1)}`)
    }
  }
  return leaves.join('')
})()

function Frond({ className }) {
  return (
    <svg className={`sol-frond ${className}`} viewBox="-40 -60 380 330" aria-hidden="true">
      <path d={FROND} fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M0 0Q150 10 300 190" fill="none" stroke="#4f6b1f" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function Photo({ src, className }) {
  if (src) return <img src={src} alt="" className={`sol-photo ${className ?? ''}`} loading="lazy" />
  return (
    <span className={`sol-photo is-placeholder ${className ?? ''}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </svg>
    </span>
  )
}

// A description; with `bilingual`, "Español / English" lines become a dark
// Spanish line and a teal English one, and lines without " / " are teal.
function Description({ text, bilingual, className }) {
  if (!text) return null
  if (!bilingual) return <p className={className}>{text}</p>
  return (
    <div className={className}>
      {text.split('\n').map((line, i) => {
        const at = line.indexOf(' / ')
        if (at < 0) return <p key={i} className="sol-en">{line}</p>
        return (
          <p key={i}>
            <span className="sol-es">{line.slice(0, at)}</span>
            <span className="sol-en">{line.slice(at + 3)}</span>
          </p>
        )
      })}
    </div>
  )
}

// "Producto de temporada": charcoal cards with a yellow price above the sections
function SeasonalBlock({ products, currency, renderAction, bilingual }) {
  if (products.length === 0) return null
  return (
    <section className="sol-seasonal" aria-labelledby="sol-seasonal-title">
      <h2 id="sol-seasonal-title" className="sol-title">
        <span>{t('menu.seasonal', { count: products.length })}</span>
      </h2>
      <ul className="sol-seasonal-list">
        {products.map((p) => (
          <li key={p._id} className={p.available ? 'sol-seasonal-card' : 'sol-seasonal-card is-sold-out'}>
            <p className="sol-seasonal-kicker">{t('menu.seasonalKicker')}</p>
            <h3 className="sol-seasonal-name">{p.name}</h3>
            <Description text={p.description} bilingual={bilingual} className="sol-seasonal-desc" />
            <p className="sol-seasonal-price">{formatPrice(p.price, currency)}</p>
            {!p.available && <p className="sol-sold-out">{t('menu.soldOut')}</p>}
            {renderAction?.(p)}
          </li>
        ))}
      </ul>
    </section>
  )
}

// Info box text: "Heading:" lines become a teal pill, ALL-CAPS lines bold
function InfoLine({ line }) {
  if (line.endsWith(':')) return <p className="sol-info-pill">{line.slice(0, -1)}</p>
  if (/\p{L}/u.test(line) && line === line.toUpperCase()) return <p className="sol-info-strong">{line}</p>
  return <p>{line}</p>
}

// The printed menu's buffet: a round photo per meal with its name on an arc
// and the price on a brown tag, then a teal box per distinct description
// (lunch and dinner share theirs)
function Buffet({ brand, products, currency, renderAction }) {
  const boxes = []
  for (const p of products) {
    const box = boxes.find((b) => b.text === p.description)
    if (box) box.names.push(p.name)
    else if (p.description) boxes.push({ text: p.description, names: [p.name] })
  }
  const short = (name) => name.split(' / ')[0]

  return (
    <section className="sol-buffet" aria-labelledby="sol-buffet-title">
      <h2 id="sol-buffet-title" className="sol-buffet-title">
        {brand.buffet.title.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </h2>
      <ul className="sol-plates">
        {products.map((p, i) => (
          <li key={p._id} className={p.available ? 'sol-plate' : 'sol-plate is-sold-out'}>
            <h3 className="sol-sr">{p.name}</h3>
            <div className="sol-plate-photo">
              <Photo src={brand.buffet.photos[i]} />
              {/* The name on an arc around the top of the photo: the SVG is
                  1.3× the photo, centred on it, so the photo's radius is 100 */}
              <svg className="sol-plate-label" viewBox="0 0 260 260" aria-hidden="true">
                <path id={`sol-arc-${p._id}`} d="M28.5 93.1A108 108 0 0 1 231.5 93.1" fill="none" />
                <text>
                  <textPath href={`#sol-arc-${p._id}`} startOffset="50%" textAnchor="middle">
                    {p.name}
                  </textPath>
                </text>
              </svg>
            </div>
            <p className="sol-plate-price">{formatPrice(p.price, currency)}</p>
            {!p.available && <p className="sol-sold-out">{t('menu.soldOut')}</p>}
            {renderAction?.(p)}
          </li>
        ))}
      </ul>
      {boxes.length > 0 && (
        <div className="sol-info-list">
          {boxes.map((b) => (
            <div key={b.text} className="sol-info">
              <p className="sol-info-tab">{b.names.map(short).join(' · ')}</p>
              <div className="sol-info-body">
                {b.text.split('\n').map((line, i) => (
                  <InfoLine key={i} line={line} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="15" height="14" rx="2" />
      <path d="M3 10h15M7 3v4M14 3v4" />
      <circle cx="17.5" cy="17.5" r="4.5" fill="#4a2e17" />
      <path d="M17.5 15.5v2l1.4 1" />
    </svg>
  )
}

// `renderAction(product)` adds a control to each product (the waiter's
// "Agregar" when taking an order); the public menu has none. `footer` goes
// last inside the page (the public menu's Dashi credit)
export default function SoleadoTheme({ business, renderAction, footer }) {
  const brand = BRANDS[business.slug]
  const { seasonal, regular } = splitSeasonal(business.products)
  const buffetCategory = brand?.buffet?.category
  const buffet = buffetCategory ? regular.filter((p) => p.category === buffetCategory) : []
  const listed = buffet.length > 0 ? regular.filter((p) => p.category !== buffetCategory) : regular
  const sections = groupByCategory(listed, t('products.uncategorized'), business.categoryOrder)
  const { rootRef, active, goToSection } = useSectionNav(sections, '.sol-section')
  const bilingual = Boolean(brand?.bilingual)
  const logo = brand?.logo ?? PHOTOS.logo
  const kicker = brand ? brand.kicker : t('menu.ourMenu')

  return (
    <div className={brand?.background ? 'sol has-texture' : 'sol'} ref={rootRef}>
      {brand?.background && <div className="sol-bg" style={{ backgroundImage: `url(${brand.background})` }} />}
      <Frond className="is-left" />
      <Frond className="is-right" />
      <header className="sol-hero">
        {kicker && <p className="sol-kicker">{kicker}</p>}
        {logo ? (
          <h1 className="sol-logo">
            <img src={logo} alt={business.name} />
          </h1>
        ) : (
          <h1 className="sol-name">{business.name}</h1>
        )}
        {brand ? (
          <>
            {brand.tagline && <p className="sol-tagline">{brand.tagline}</p>}
            {brand.legacy && (
              <div className="sol-legacy">
                <p>{brand.legacy}</p>
                {brand.legacyEn && <p className="sol-legacy-en">{brand.legacyEn}</p>}
              </div>
            )}
          </>
        ) : (
          business.description && <p className="sol-band">{business.description}</p>
        )}
      </header>

      {brand?.hours && (
        <div className="sol-hours">
          <CalendarIcon />
          <p>
            {brand.hours.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        </div>
      )}

      {buffet.length > 0 ? (
        <Buffet brand={brand} products={buffet} currency={business.currency} renderAction={renderAction} />
      ) : (
        <div className="sol-photos">
          {PHOTOS.hero.map((src, i) => (
            <Photo key={i} src={src} className={i === 1 ? 'is-main' : undefined} />
          ))}
        </div>
      )}

      {sections.length > 1 && (
        <nav className="sol-nav" aria-label={t('menu.categoriesLabel')}>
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

      <SeasonalBlock products={seasonal} currency={business.currency} renderAction={renderAction} bilingual={bilingual} />

      <main className={business.twoColumns ? 'sol-main is-two-col' : 'sol-main'}>
        {business.products.length === 0 && <p className="sol-empty">{t('menu.emptyMenu')}</p>}
        {sections.map((s) => {
          const color = brand?.colors?.[s.category]
          const note = brand?.notes?.[s.category]
          const photo = brand?.sectionPhotos?.[s.category]
          return (
            <section
              key={s.id}
              id={s.id}
              className="sol-section"
              aria-labelledby={`${s.id}-title`}
              style={color ? { '--sol-head': color } : undefined}
            >
              <h2 id={`${s.id}-title`} className="sol-title">
                <span>{s.category}</span>
              </h2>
              {note && <p className="sol-note">{note}</p>}
              <ul className="sol-list">
                {s.items.map((p) => (
                  <li key={p._id} className={p.available ? 'sol-item' : 'sol-item is-sold-out'}>
                    <div className="sol-item-body">
                      <h3 className="sol-item-name">{p.name}</h3>
                      <Description text={p.description} bilingual={bilingual} className="sol-item-desc" />
                      {!p.available && <p className="sol-sold-out">{t('menu.soldOut')}</p>}
                    </div>
                    {/* A price of 0 is a choice without a price (the sides) */}
                    <p className="sol-price">{p.price > 0 ? formatPrice(p.price, business.currency) : ''}</p>
                    {renderAction?.(p)}
                  </li>
                ))}
              </ul>
              {photo && <img src={photo} alt="" className="sol-section-photo" loading="lazy" />}
            </section>
          )
        })}
      </main>

      {!brand && (
        <div className="sol-footer-photos">
          {PHOTOS.footer.map((src, i) => (
            <Photo key={i} src={src} />
          ))}
        </div>
      )}

      {brand?.contact && (
        <footer className="sol-contact">
          <p className="sol-social">{brand.contact.social}</p>
          <p className="sol-follow">
            {brand.contact.follow.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <a className="sol-web" href={`https://${brand.contact.web}`} target="_blank" rel="noreferrer">
            {brand.contact.web}
          </a>
          <div className="sol-contact-bar">
            <p className="sol-phone">{brand.contact.phone}</p>
            <p className="sol-taxes">{brand.contact.taxes}</p>
          </div>
        </footer>
      )}
      {footer}
    </div>
  )
}
