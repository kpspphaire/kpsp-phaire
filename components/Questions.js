import styles from './Questions.module.css';

export default function Questions({ content: c }) {
  const questions = [
  [c.question1, c.answer1],
  [c.question2, c.answer2],
  [c.question3, c.answer3],
  [c.question4, c.answer4],
  [c.question5, c.answer5],
  [c.question6, c.answer6],
];
  return <section className={styles.faq} aria-labelledby="faq-title">
    <div className="wrap">
      <div className={styles.intro}>
        <span>{c.guideLabel}</span>
        <h2 id="faq-title">{c.faqTitle} <em>{c.faqAccent}</em></h2>
        <div className={styles.guide}>
          <h3>{c.guideTitle}</h3>
          <ul>
            {c.checklist.split('\n').filter(Boolean).map((item, i) => <li key={i}>{item}</li>)}
          </ul>
          <div>
            <a href="/properties?listing=New+Project">New launches ↗</a>
            <a href="/properties?possession=Ready+to+Move">Ready to move ↗</a>
          </div>
        </div>
        <a href="#enquire">{c.askTeam} <span aria-hidden="true">↓</span></a>
      </div>
      <div className={styles.list}>
        {questions.map(([question, answer], index) =>
          <details key={index} name="buyer-questions" open={index === 0}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        )}
      </div>
    </div>
  </section>;
}
