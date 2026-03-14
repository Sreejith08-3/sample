import { useEffect, useState } from 'react'
import styles from './ReviewAndSend.module.css'
import logoIcon from './assets/react.svg'

type Recipient = {
  id: number
  email: string
  requiredToSign: boolean
}

export default function ReviewAndSend() {
  const [mode, setMode] = useState<'email' | 'url'>('email')
  const [view, setView] = useState<'form' | 'success'>('form')
  const [showTemplate, setShowTemplate] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  return (
    <div className={styles.appcontainer}>
      {view === 'form' ? (
        <main className={styles.mainContent}>
          <h1 className={styles.title}>Send Proposal</h1>
          <p className={styles.subtitle}>
            Enter the appropriate information to send the proposal to your
            client.
          </p>

          <div className={styles.modeToggle}>
            <button
              className={mode === 'email' ? styles.active : ''}
              onClick={() => setMode('email')}
              type="button"
            >
              Send Email
            </button>
            <button
              className={mode === 'url' ? styles.active : ''}
              onClick={() => setMode('url')}
              type="button"
            >
              Send via URL
            </button>
          </div>

          {mode === 'email' ? (
            <SendEmailForm
              message={message}
              onSend={() => setView('success')}
              onShowTemplate={() => setShowTemplate(true)}
              setMessage={setMessage}
              setSubject={setSubject}
              subject={subject}
            />
          ) : (
            <SendUrlForm onCopySuccess={() => setShowToast(true)} />
          )}
        </main>
      ) : (
        <SuccessCard onReset={() => setView('form')} />
      )}

      {showTemplate ? (
        <EmailTemplateModal
          message={message}
          onClose={() => setShowTemplate(false)}
          subject={subject}
        />
      ) : null}

      {showToast ? (
        <Toast
          description="You can share this link with your client and finish editing the proposal."
          onClose={() => setShowToast(false)}
          title="Proposal link copied!"
        />
      ) : null}
    </div>
  )
}

function SendEmailForm({
  message,
  onSend,
  onShowTemplate,
  setMessage,
  setSubject,
  subject,
}: {
  message: string
  onSend: () => void
  onShowTemplate: () => void
  setMessage: React.Dispatch<React.SetStateAction<string>>
  setSubject: React.Dispatch<React.SetStateAction<string>>
  subject: string
}) {
  const [recipients, setRecipients] = useState<Recipient[]>([
    { email: '', id: 1, requiredToSign: true },
  ])

  const addRecipient = () => {
    setRecipients((current) => [
      ...current,
      { email: '', id: Date.now(), requiredToSign: true },
    ])
  }

  const updateEmail = (id: number, value: string) => {
    setRecipients((current) =>
      current.map((recipient) =>
        recipient.id === id ? { ...recipient, email: value } : recipient,
      ),
    )
  }

  const toggleRequired = (id: number) => {
    setRecipients((current) =>
      current.map((recipient) =>
        recipient.id === id
          ? {
              ...recipient,
              requiredToSign: !recipient.requiredToSign,
            }
          : recipient,
      ),
    )
  }

  return (
    <>
      <div className={styles.card}>
        <div className={styles.formGroup}>
          <label htmlFor="recipient-1">Client email</label>

          {recipients.map((recipient, index) => (
            <div className={styles.emailWrapper} key={recipient.id}>
              <input
                className={styles.emailInput}
                id={`recipient-${index + 1}`}
                onChange={(event) =>
                  updateEmail(recipient.id, event.target.value)
                }
                placeholder="Enter client email"
                type="email"
                value={recipient.email}
              />
              <div className={styles.inputSuffix}>
                <span>Required to sign</span>
                <button
                  className={`${styles.signToggle} ${
                    recipient.requiredToSign ? styles.active : ''
                  }`}
                  onClick={() => toggleRequired(recipient.id)}
                  type="button"
                >
                  <span className={styles.toggleKnob} />
                </button>
              </div>
            </div>
          ))}

          <button
            className={styles.addRecipient}
            onClick={addRecipient}
            type="button"
          >
            + Add another recipient
          </button>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="subject">Subject</label>
          <input
            id="subject"
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Enter email subject"
            value={subject}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Write your message..."
            rows={6}
            value={message}
          />
        </div>

        <button
          className={styles.checkbox}
          onClick={onShowTemplate}
          type="button"
        >
          <img alt="Preview" src={logoIcon} />
          Show Email Template
        </button>
      </div>

      <div className={styles.footer}>
        <button className={styles.secondary} type="button">
          Back to design
        </button>
        <button className={styles.primary} onClick={onSend} type="button">
          Send Proposal
        </button>
      </div>
    </>
  )
}

function SendUrlForm({
  onCopySuccess,
}: {
  onCopySuccess: () => void
}) {
  const url =
    'https://onbrdly.io/proposal/cover?proposalId=sAYscCEaTIehJj3G3luy'

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url)
    onCopySuccess()
  }

  return (
    <>
      <div className={styles.card}>
        <div className={styles.formGroup}>
          <label htmlFor="proposal-url">URL Proposal</label>
          <div className={styles.urlInputWrapper}>
            <input id="proposal-url" readOnly value={url} />
            <button
              className={styles.copyButton}
              onClick={() => void handleCopy()}
              type="button"
            >
              <img alt="Copy URL" src={logoIcon} />
            </button>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className={styles.secondary} type="button">
          Back to design
        </button>
        <button className={styles.primary} type="button">
          Done
        </button>
      </div>
    </>
  )
}

function SuccessCard({ onReset }: { onReset: () => void }) {
  return (
    <div className={styles.successWrapper}>
      <div className={styles.successCard}>
        <div>
          <img alt="Success" src={logoIcon} />
        </div>
        <h2>Your proposal was sent successfully!</h2>
        <p>
          You&apos;ll be notified when your document is opened, downloaded,
          forwarded, and signed.
        </p>
        <button className={styles.primary} onClick={onReset} type="button">
          Back to form
        </button>
      </div>
    </div>
  )
}

function EmailTemplateModal({
  message,
  onClose,
  subject,
}: {
  message: string
  onClose: () => void
  subject: string
}) {
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} type="button">
          x
        </button>

        <img alt="Proposal" className={styles.modalLogo} src={logoIcon} />

        <div className={styles.glassWrapper}>
          <img alt="Preview" src={logoIcon} />
        </div>

        <h2>{subject || 'Untitled Proposal'}</h2>
        <p>{message || 'Your email message will appear here.'}</p>

        <button className={styles.primary} type="button">
          View Proposal
        </button>
      </div>
    </div>
  )
}

function Toast({
  description,
  onClose,
  title,
}: {
  description: string
  onClose: () => void
  title: string
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onClose()
    }, 3000)

    return () => window.clearTimeout(timer)
  }, [onClose])

  return (
    <div className={styles.toast}>
      <div className={styles.toastIcon}>
        <img alt="Success" src={logoIcon} />
      </div>
      <div className={styles.toastContent}>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <button className={styles.toastClose} onClick={onClose} type="button">
        x
      </button>
    </div>
  )
}
