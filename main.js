import './style.css'

/* ===== Year ===== */
document.getElementById('year').textContent = new Date().getFullYear()

/* ===== Sticky header shadow ===== */
const header = document.querySelector('.site-header')
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8)
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

/* ===== Mobile nav ===== */
const nav = document.getElementById('primary-nav')
const toggle = document.getElementById('nav-toggle')
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open')
  toggle.setAttribute('aria-expanded', String(open))
})
nav.querySelectorAll('.nav-link').forEach((link) =>
  link.addEventListener('click', () => {
    nav.classList.remove('open')
    toggle.setAttribute('aria-expanded', 'false')
  })
)

/* ===== Active link on scroll ===== */
const navLinks = [...document.querySelectorAll('.nav-link')]
const sections = navLinks
  .map((l) => document.querySelector(l.getAttribute('href')))
  .filter(Boolean)
const setActive = () => {
  const pos = window.scrollY + 100
  let current = sections[0]
  sections.forEach((s) => { if (s.offsetTop <= pos) current = s })
  navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + current.id))
}
window.addEventListener('scroll', setActive, { passive: true })
setActive()

/* ===== Reveal on scroll ===== */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    })
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
)
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`
  io.observe(el)
})

/* ===== Stat counters ===== */
const stats = document.querySelectorAll('.stat')
const statIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return
      const el = e.target
      const num = el.querySelector('.stat-num')
      const suffix = el.querySelector('.stat-suffix')
      const target = parseInt(el.dataset.target, 10)
      const suf = el.dataset.suffix || ''
      const dur = 1400
      const start = performance.now()
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        num.textContent = Math.round(eased * target)
        if (suffix) suffix.textContent = suf
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
      statIO.unobserve(el)
    })
  },
  { threshold: 0.5 }
)
stats.forEach((s) => statIO.observe(s))

/* ===== Reviews carousel ===== */
const track = document.getElementById('reviews-track')
const cards = [...track.querySelectorAll('.review-card')]
const prevBtn = document.getElementById('review-prev')
const nextBtn = document.getElementById('review-next')
const dotsWrap = document.getElementById('review-dots')

let index = 0
const perView = () => (window.innerWidth <= 760 ? 1 : window.innerWidth <= 980 ? 2 : 3)
let pages = Math.ceil(cards.length / perView())

const buildDots = () => {
  dotsWrap.innerHTML = ''
  pages = Math.ceil(cards.length / perView())
  for (let i = 0; i < pages; i++) {
    const dot = document.createElement('button')
    dot.className = 'dot' + (i === index ? ' active' : '')
    dot.setAttribute('role', 'tab')
    dot.setAttribute('aria-label', `Page ${i + 1}`)
    dot.addEventListener('click', () => goTo(i))
    dotsWrap.appendChild(dot)
  }
}

const update = () => {
  const cardW = cards[0].getBoundingClientRect().width + 26
  track.style.transform = `translateX(${-index * cardW * perView()}px)`
  prevBtn.disabled = index === 0
  nextBtn.disabled = index >= pages - 1
  dotsWrap.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === index))
}
const goTo = (i) => { index = Math.max(0, Math.min(i, pages - 1)); update() }
const next = () => goTo(index + 1)
const prev = () => goTo(index - 1)

nextBtn.addEventListener('click', next)
prevBtn.addEventListener('click', prev)

let auto = setInterval(() => { if (index < pages - 1) next(); else goTo(0) }, 5000)
const carousel = document.getElementById('reviews-carousel')
carousel.addEventListener('mouseenter', () => clearInterval(auto))
carousel.addEventListener('mouseleave', () => { auto = setInterval(() => { if (index < pages - 1) next(); else goTo(0) }, 5000) })

let rTimer
window.addEventListener('resize', () => {
  clearTimeout(rTimer)
  rTimer = setTimeout(() => { index = 0; buildDots(); update() }, 150)
})

buildDots()
update()

/* ===== Product CTA -> scroll to form + preselect ===== */
const serviceSelect = document.querySelector('#quote-form select[name="service"]')
document.querySelectorAll('.product-cta').forEach((btn) => {
  btn.addEventListener('click', () => {
    const product = btn.dataset.product
    const opt = [...serviceSelect.options].find((o) => o.value === product)
    if (opt) serviceSelect.value = product
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })
    setTimeout(() => document.querySelector('#quote-form input[name="name"]').focus(), 600)
  })
})

/* ===== Quote form ===== */
const form = document.getElementById('quote-form')
const note = document.getElementById('form-note')

const phoneStr = '09106791087'

form.addEventListener('submit', (e) => {
  e.preventDefault()
  note.className = 'form-note'
  const data = new FormData(form)
  const name = (data.get('name') || '').toString().trim()
  const phone = (data.get('phone') || '').toString().trim()
  const service = (data.get('service') || '').toString()
  const message = (data.get('message') || '').toString().trim()

  let valid = true
  form.querySelectorAll('.field input, .field select').forEach((f) => f.classList.remove('invalid'))
  if (!name) { form.querySelector('input[name="name"]').classList.add('invalid'); valid = false }
  if (!phone || phone.replace(/[^0-9]/g, '').length < 8) { form.querySelector('input[name="phone"]').classList.add('invalid'); valid = false }
  if (!service) { serviceSelect.classList.add('invalid'); valid = false }

  if (!valid) {
    note.textContent = 'Please fill in your name, phone and select a product.'
    note.classList.add('error')
    return
  }

  const waText = `Hi Bumia's Dairy, I'd like to enquire.%0A%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0AProduct: ${encodeURIComponent(service)}%0AMessage: ${encodeURIComponent(message || '—')}`
  note.textContent = 'Thank you! Opening WhatsApp so we can confirm your request...'
  note.classList.add('success')
  window.open(`https://wa.me/91${phoneStr}?text=${waText}`, '_blank', 'noopener')
  form.reset()
})
