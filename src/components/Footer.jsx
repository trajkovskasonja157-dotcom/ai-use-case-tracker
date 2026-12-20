import { ArrowUpRightIcon, GitHubIcon } from './icons.jsx'

const REPOSITORY_URL =
  'https://github.com/trajkovskasonja157-dotcom/ai-use-case-tracker'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-384 flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-12">
        <p>Brainster AI Implementers Academy project</p>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          className="flex w-fit items-center gap-3 font-medium text-royal underline-offset-4 hover:underline"
        >
          <GitHubIcon className="size-8 text-navy" />
          <span className="flex items-center gap-1">
            GitHub repository
            <ArrowUpRightIcon className="size-5" />
          </span>
        </a>
      </div>
    </footer>
  )
}
