import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import { landingFaqs } from "../../data/seedData"

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="tally-landing-faq tally-landing-frame" id="questions" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Questions?</h2>
      <div>
        {landingFaqs.map(([question, answer], index) => {
          const open = openIndex === index
          const answerId = `landing-answer-${index}`
          return (
            <div className="tally-landing-faq-item" key={question}>
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={answerId}
                  onClick={() => setOpenIndex(open ? null : index)}
                >
                  {question}
                  {open ? <Minus size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                </button>
              </h3>
              <p id={answerId} hidden={!open}>{answer}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
