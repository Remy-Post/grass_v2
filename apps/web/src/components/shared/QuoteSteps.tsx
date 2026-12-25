import { Container } from './Container';
import { Section } from './Section';

type Props = { title: string; steps: { id: string; title: string; description: string }[] };

export function QuoteSteps({ steps, title }: Props) {
  return (
    <Section labelledBy="steps-title">
      <Container>
        <h2 id="steps-title" className="display max-w-3xl text-3xl sm:text-4xl">
          {title}
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((step, i) => (
            <li key={step.id} className="border-t-4 border-brand pt-4">
              <span aria-hidden className="display text-4xl text-brand">
                {i + 1}
              </span>
              <h3 className="title mt-3 text-xl">{step.title}</h3>
              <p className="mt-2 text-ink-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
