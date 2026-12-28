import { ArrowUpRight, CircleAlert, Clock, Mail, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { profile, socials } from '../../data/portfolio'
import { GithubIcon, LinkedinIcon } from '../ui/BrandIcons'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { Toast } from '../ui/Toast'
import type { ToastMessage } from '../ui/Toast'

type FieldName = 'name' | 'email' | 'subject' | 'message'
type FormValues = Record<FieldName, string>
type FormErrors = Partial<Record<FieldName, string>>
type TouchedFields = Partial<Record<FieldName, boolean>>

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const FIELD_ORDER: FieldName[] = ['name', 'email', 'subject', 'message']

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  const name = values.name.trim()
  if (!name) {
    errors.name = 'Nama wajib diisi.'
  } else if (name.length < 2) {
    errors.name = 'Nama minimal 2 karakter.'
  } else if (name.length > 80) {
    errors.name = 'Nama maksimal 80 karakter.'
  }

  const email = values.email.trim()
  if (!email) {
    errors.email = 'Email wajib diisi.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Format email belum tepat. Contoh: nama@domain.com.'
  }

  const subject = values.subject.trim()
  if (subject.length > 100) {
    errors.subject = 'Subjek maksimal 100 karakter.'
  }

  const message = values.message.trim()
  if (!message) {
    errors.message = 'Pesan wajib diisi.'
  } else if (message.length < 10) {
    errors.message = 'Ceritakan sedikit lebih banyak — minimal 10 karakter.'
  } else if (message.length > 1000) {
    errors.message = 'Pesan maksimal 1000 karakter.'
  }

  return errors
}

export function Contact() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<TouchedFields>({})
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const subjectRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 6000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const handleChange = (field: FieldName, value: string) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)

    if (touched[field]) {
      const nextErrors = validate(nextValues)
      setErrors((previous) => ({ ...previous, [field]: nextErrors[field] }))
    }
  }

  const handleBlur = (field: FieldName) => {
    setTouched((previous) => ({ ...previous, [field]: true }))
    const nextErrors = validate(values)
    setErrors((previous) => ({ ...previous, [field]: nextErrors[field] }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)
    setTouched({ name: true, email: true, subject: true, message: true })

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalid) {
      const fieldRefs = {
        name: nameRef,
        email: emailRef,
        subject: subjectRef,
        message: messageRef,
      }
      fieldRefs[firstInvalid].current?.focus()
      setToast({
        id: Date.now(),
        type: 'error',
        title: 'Form belum lengkap',
        message: nextErrors[firstInvalid] ?? 'Periksa kembali isian Anda.',
      })
      return
    }

    const name = values.name.trim()
    const email = values.email.trim()
    const subject = values.subject.trim() || `Kolaborasi dari ${name}`
    const message = values.message.trim()

    const body = `Halo Maulana,\n\n${message}\n\nSalam,\n${name}\n${email}`
    const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

    window.location.href = mailtoUrl

    setToast({
      id: Date.now(),
      type: 'success',
      title: 'Pesan siap dikirim',
      message:
        'Aplikasi email Anda akan terbuka dengan pesan yang sudah terisi. Tinggal tekan kirim di aplikasi tersebut.',
    })
  }

  const nameError = touched.name ? errors.name : undefined
  const emailError = touched.email ? errors.email : undefined
  const subjectError = touched.subject ? errors.subject : undefined
  const messageError = touched.message ? errors.message : undefined

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 pt-20 pb-24 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(ellipse_60%_60%_at_70%_80%,rgba(235,164,78,0.13),transparent_70%)]"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          floor="Lantai 05"
          eyebrow="Contact"
          title={
            <>
              Punya ide? Mari kita beri{' '}
              <span className="text-amber-glow">bentuk.</span>
            </>
          }
          description="Ceritakan sedikit tentang proyek atau peran yang sedang Anda cari. Saya terbuka untuk proyek freelance, kolaborasi, maupun posisi full-time."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:gap-8">
          {/* Kanal kontak */}
          <Reveal>
            <div className="flex h-full flex-col">
              <div className="space-y-3">
                {socials.map((social) => {
                  const Icon =
                    social.icon === 'github'
                      ? GithubIcon
                      : social.icon === 'linkedin'
                        ? LinkedinIcon
                        : Mail
                  const isMail = social.icon === 'mail'

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={isMail ? undefined : '_blank'}
                      rel={isMail ? undefined : 'noopener noreferrer'}
                      className="group flex items-center gap-4 rounded-2xl border border-amber-warm/12 bg-[#110c15]/55 p-4 backdrop-blur-sm transition-[border-color,background-color,transform] duration-500 ease-shoji hover:-translate-y-0.5 hover:border-amber-glow/35 hover:bg-[#160f18]/75 sm:p-5"
                    >
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-warm/20 bg-amber-glow/[0.07] text-amber-glow">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold tracking-[0.22em] text-cream/40 uppercase">
                          {social.label}
                        </span>
                        <span className="mt-1 block truncate text-sm font-medium text-cream">
                          {social.handle}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={17}
                        aria-hidden="true"
                        className="shrink-0 text-cream/30 transition-[transform,color] duration-500 ease-shoji group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-glow"
                      />
                    </a>
                  )
                })}
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-warm/10 bg-[#0e0a12]/50 p-4 text-[13px] leading-relaxed text-cream/60">
                <Clock size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-amber-glow/80" />
                <p>
                  Biasanya saya membalas dalam{' '}
                  <span className="font-medium text-cream/80">1–2 hari kerja</span>. Untuk
                  obrolan cepat, email adalah jalur tercepat.
                </p>
              </div>

              <div className="mt-8 hidden flex-1 items-end lg:flex">
                <p
                  aria-hidden="true"
                  className="font-display text-[11px] tracking-[0.36em] text-cream/20 uppercase"
                >
                  Kirim pesan · Buka pintu · Bangun sesuatu
                </p>
              </div>
            </div>
          </Reveal>

          {/* Form kontak */}
          <Reveal delay={0.1}>
            <div className="wood-panel relative overflow-hidden rounded-3xl border border-amber-warm/15 p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="shoji-grid pointer-events-none absolute -top-6 -right-6 h-36 w-44 opacity-50 [mask-image:linear-gradient(to_bottom_left,black,transparent)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full bg-[radial-gradient(circle,rgba(235,164,78,0.12),transparent_66%)] blur-2xl"
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.26em] text-amber-glow uppercase">
                      Kirim pesan
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-cream sm:text-2xl">
                      Mulai percakapan
                    </h3>
                  </div>
                  <span className="hidden size-11 items-center justify-center rounded-2xl border border-amber-warm/20 bg-amber-glow/[0.06] text-amber-glow sm:inline-flex">
                    <Send size={18} aria-hidden="true" />
                  </span>
                </div>

                <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="field-label">
                        Nama <span className="text-amber-glow">*</span>
                      </label>
                      <input
                        ref={nameRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        maxLength={80}
                        placeholder="Nama lengkap Anda"
                        value={values.name}
                        onChange={(event) => handleChange('name', event.target.value)}
                        onBlur={() => handleBlur('name')}
                        aria-invalid={nameError ? true : undefined}
                        aria-describedby={nameError ? 'contact-name-error' : undefined}
                        className="field-input mt-2"
                      />
                      {nameError ? (
                        <p
                          id="contact-name-error"
                          className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-[#e7918e]"
                        >
                          <CircleAlert size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
                          {nameError}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="field-label">
                        Email <span className="text-amber-glow">*</span>
                      </label>
                      <input
                        ref={emailRef}
                        id="contact-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        maxLength={120}
                        placeholder="nama@email.com"
                        value={values.email}
                        onChange={(event) => handleChange('email', event.target.value)}
                        onBlur={() => handleBlur('email')}
                        aria-invalid={emailError ? true : undefined}
                        aria-describedby={emailError ? 'contact-email-error' : undefined}
                        className="field-input mt-2"
                      />
                      {emailError ? (
                        <p
                          id="contact-email-error"
                          className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-[#e7918e]"
                        >
                          <CircleAlert size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
                          {emailError}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="field-label">
                      Subjek <span className="font-normal text-cream/35">(opsional)</span>
                    </label>
                    <input
                      ref={subjectRef}
                      id="contact-subject"
                      name="subject"
                      type="text"
                      maxLength={100}
                      placeholder="Tentang apa pesan ini?"
                      value={values.subject}
                      onChange={(event) => handleChange('subject', event.target.value)}
                      onBlur={() => handleBlur('subject')}
                      aria-invalid={subjectError ? true : undefined}
                      aria-describedby={subjectError ? 'contact-subject-error' : undefined}
                      className="field-input mt-2"
                    />
                    {subjectError ? (
                      <p
                        id="contact-subject-error"
                        className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-[#e7918e]"
                      >
                        <CircleAlert size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
                        {subjectError}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="contact-message" className="field-label">
                        Pesan <span className="text-amber-glow">*</span>
                      </label>
                      <span className="text-[11px] tabular-nums text-cream/35">
                        {values.message.length}/1000
                      </span>
                    </div>
                    <textarea
                      ref={messageRef}
                      id="contact-message"
                      name="message"
                      rows={5}
                      maxLength={1000}
                      placeholder="Ceritakan proyek, peran, atau ide yang ingin Anda diskusikan..."
                      value={values.message}
                      onChange={(event) => handleChange('message', event.target.value)}
                      onBlur={() => handleBlur('message')}
                      aria-invalid={messageError ? true : undefined}
                      aria-describedby={messageError ? 'contact-message-error' : undefined}
                      className="field-input mt-2 min-h-[8.5rem] resize-y"
                    />
                    {messageError ? (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-[#e7918e]"
                      >
                        <CircleAlert size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
                        {messageError}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <button type="submit" className="btn-primary group w-full sm:w-auto">
                      Kirim Pesan
                      <Send
                        size={15}
                        aria-hidden="true"
                        className="transition-transform duration-500 ease-shoji group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </button>
                    <p className="text-xs leading-relaxed text-cream/50 sm:max-w-[16rem] sm:text-right">
                      Form ini membuka aplikasi email Anda dengan pesan yang sudah terisi. Tidak
                      ada data yang disimpan di server.
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  )
}
