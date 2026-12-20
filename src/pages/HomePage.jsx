import FeatureCard from '../components/FeatureCard.jsx'
import Hero from '../components/Hero.jsx'
import {
  BarChartIcon,
  ClipboardCheckIcon,
  DocumentPencilIcon,
} from '../components/icons.jsx'

const STEPS = [
  {
    icon: DocumentPencilIcon,
    title: 'Log a use case',
    description: 'Describe the task, AI tool and weekly hours saved.',
  },
  {
    icon: ClipboardCheckIcon,
    title: 'Review',
    description: 'Managers update the status and share feedback.',
  },
  {
    icon: BarChartIcon,
    title: 'Measure',
    description: 'See time saved by department and the most used AI tools.',
  },
]

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <section className="mx-auto max-w-384 px-6 py-6 lg:px-12">
        <h2 className="text-center text-3xl font-extrabold tracking-tight lg:text-4xl">
          How it works
        </h2>
        <ul className="mt-5 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <FeatureCard key={step.title} {...step} />
          ))}
        </ul>
      </section>
    </main>
  )
}
