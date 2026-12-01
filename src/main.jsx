import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Cloud, Heart, House, Menu, PawPrint, UserRound, UsersRound, X } from 'lucide-react'
import '@fontsource-variable/nunito/wght.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles.css'

const navigation = [
  ['inicio', 'Início'],
  ['sobre', 'Sobre a ONG'],
  ['adocao', 'Pets para Adoção'],
  ['como-ajudar', 'Como Ajudar'],
  ['contato', 'Contato'],
]

const highlights = [
  { icon: Heart, title: 'Resgate e acolhimento', description: 'Pets em situação de risco' },
  { icon: House, title: 'Cuidados e recuperação', description: 'Saúde, alimentação e carinho' },
  { icon: PawPrint, title: 'Adoção responsável', description: 'Um lar seguro e para sempre' },
  { icon: UsersRound, title: 'Você também pode ajudar', description: 'Doe, seja voluntário ou divulgue' },
]

function Paw({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 48 44" fill="currentColor" aria-hidden="true">
      <ellipse cx="7.1" cy="18" rx="5.2" ry="6.5" transform="rotate(-24 7.1 18)" />
      <ellipse cx="16.7" cy="7.8" rx="5.6" ry="7" transform="rotate(-11 16.7 7.8)" />
      <ellipse cx="30.7" cy="7.8" rx="5.6" ry="7" transform="rotate(11 30.7 7.8)" />
      <ellipse cx="40.7" cy="17.8" rx="5.2" ry="6.5" transform="rotate(24 40.7 17.8)" />
      <path d="M11 27c3.9-4.9 6.5-9 12.8-9 6.2 0 9 4.1 12.8 9 3.9 5.1 3 10.1-.4 12.2-3.8 2.5-8.3-.5-12.4-.5-4.2 0-8.8 3-12.5.5C8 37.1 7.1 32.1 11 27Z" />
    </svg>
  )
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [current, setCurrent] = useState(() => window.location.hash.slice(1) || 'inicio')

  useEffect(() => {
    function updateCurrent() {
      setCurrent(window.location.hash.slice(1) || 'inicio')
    }
    window.addEventListener('hashchange', updateCurrent)
    return () => window.removeEventListener('hashchange', updateCurrent)
  }, [])

  function closeMenu() {
    setMenuOpen(false)
  }

  const currentNav = current === 'doacao' ? 'como-ajudar' : current

  return (
    <header className="site-header sticky-top">
      <nav className="navbar navbar-expand-lg site-nav" aria-label="Navegação principal">
        <a className="brand navbar-brand m-0" href="#inicio" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            <Cloud className="brand-cloud" strokeWidth={1.6} />
            <Paw className="brand-paw" />
          </span>
          <span>
            <span className="brand-name">Nuvem de <strong>Afeto</strong></span>
            <span className="brand-caption">ONG de Proteção Animal</span>
          </span>
        </a>
        <button className="navbar-toggler shadow-none" type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-controls="site-menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="site-menu">
          <ul className="navbar-nav ms-lg-auto align-items-lg-center">
            {navigation.map(([id, label]) => (
              <li className="nav-item" key={id}>
                <a className={`nav-link ${currentNav === id ? 'active' : ''}`} href={`#${id}`} aria-current={currentNav === id ? 'location' : undefined} onClick={closeMenu}>{label}</a>
              </li>
            ))}
          </ul>
          <a className="btn btn-pink offer-button" href="#doacao" onClick={closeMenu}>
            <Heart size={20} fill="currentColor" aria-hidden="true" /> Doe Agora
          </a>
        </div>
      </nav>
    </header>
  )
}

function AdoptionForm() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState(null)

  function register(event) {
    event.preventDefault()
    const fullName = name.trim().replace(/\s+/g, ' ')

    if (fullName.split(' ').length < 2) {
      setMessage({ type: 'error', text: 'Informe seu nome e sobrenome.' })
      return
    }

    try {
      const storageKey = 'nuvem-de-afeto:interesses'
      const names = JSON.parse(localStorage.getItem(storageKey) || '[]')
      if (!names.some(saved => saved.toLocaleLowerCase('pt-BR') === fullName.toLocaleLowerCase('pt-BR'))) {
        localStorage.setItem(storageKey, JSON.stringify([...names, fullName]))
      }
      setMessage({ type: 'success', text: 'Seu interesse foi registrado neste navegador.' })
      setName('')
    } catch {
      setMessage({ type: 'error', text: 'O navegador não conseguiu salvar seu interesse. Tente novamente.' })
    }
  }

  const hasError = message?.type === 'error'

  return (
    <section className="adoption-card" id="adocao" aria-labelledby="adoption-title">
      <h2 id="adoption-title"><Paw /> Quero Adotar um Pet</h2>
      <p id="adoption-description">Informe seu nome e cadastre seu interesse na adoção.<br className="d-none d-sm-block" /> Seu registro ficará salvo neste navegador.</p>
      <form onSubmit={register} aria-describedby="adoption-description">
        <label className="visually-hidden" htmlFor="full-name">Seu nome completo</label>
        <div className="name-field">
          <UserRound aria-hidden="true" />
          <input
            className="form-control"
            id="full-name"
            name="name"
            autoComplete="name"
            maxLength={100}
            placeholder="Seu nome completo"
            required
            value={name}
            aria-invalid={hasError || undefined}
            aria-describedby={message ? 'adoption-feedback' : undefined}
            onChange={event => {
              setName(event.target.value)
              setMessage(null)
            }}
          />
        </div>
        <button type="submit" className="btn btn-pink submit-button"><Paw /> Cadastrar Interesse</button>
        <div id="adoption-feedback" role="status" className={`form-feedback ${hasError ? 'text-danger' : 'text-success'}`}>
          {message?.text}
        </div>
      </form>
    </section>
  )
}

function Hero() {
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero-photo" aria-hidden="true" />
      <div className="hero-intro">
        <Heart className="hero-heart" aria-hidden="true" />
        <h1 id="hero-title">Dê um novo lar a um <span>amiguinho!</span></h1>
        <p>Adote um pet e transforme uma vida — a dele e a sua!</p>
      </div>
      <AdoptionForm />
      <ul className="highlights row g-0 list-unstyled" aria-label="Frentes de atuação">
        {highlights.map(({ icon: Icon, title, description }) => (
          <li key={title} className="highlight col-12 col-sm-6 col-xl-3">
            <Icon aria-hidden="true" strokeWidth={1.5} />
            <div><strong>{title}</strong><span>{description}</span></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function SiteInformation() {
  return (
    <div className="site-information">
      <div className="container">
        <section className="information-section" id="sobre">
          <h2>Sobre a ONG</h2>
          <p>A Nuvem de Afeto atua no resgate e acolhimento de cães e gatos em situação de risco. O trabalho envolve cuidados com a saúde, alimentação e a busca de um lar seguro para cada pet.</p>
        </section>
        <section className="information-section" id="como-ajudar">
          <h2>Como ajudar</h2>
          <div className="row g-4">
            <div className="col-md-4" id="doacao">
              <h3>Doe</h3>
              <p>Doações ajudam a custear ração e cuidados. Os dados de pagamento serão disponibilizados quando o canal oficial de doações estiver definido.</p>
            </div>
            <div className="col-md-4">
              <h3>Seja voluntário</h3>
              <p>O trabalho voluntário pode apoiar o acolhimento, os cuidados e as ações de adoção.</p>
            </div>
            <div className="col-md-4">
              <h3>Divulgue</h3>
              <p>Compartilhe esta página com quem pensa em adotar ou quer apoiar a proteção animal.</p>
            </div>
          </div>
        </section>
        <section className="information-section" id="contato">
          <h2>Contato</h2>
          <p>Os canais oficiais de atendimento serão disponibilizados aqui.</p>
        </section>
      </div>
    </div>
  )
}

function App() {
  return (
    <>
      <a className="visually-hidden-focusable skip-link" href="#main">Pular para o conteúdo</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <SiteInformation />
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
