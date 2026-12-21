import { Link } from 'react-router'
import { useAuth } from '../context/authContext.js'
import { ArrowRightIcon } from './icons.jsx'

export default function Hero() {
  const { session } = useAuth()

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-sky-soft to-ice lg:bg-linear-to-r lg:from-white lg:via-sky-soft lg:to-periwinkle">
      <div className="mx-auto flex max-w-384 items-center px-6 pt-8 pb-2 sm:pt-10 lg:h-[clamp(19.5rem,22.75vw,32rem)] lg:px-12 lg:py-0">
        <div className="relative z-10 lg:w-1/2">
          <h1 className="text-[clamp(1.5rem,8.2vw,2.25rem)] leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-[clamp(2.25rem,4.05vw,4.05rem)]">
            <span className="block">Track AI adoption.</span>
            <span className="block w-fit bg-linear-to-r from-royal to-violet bg-clip-text text-transparent">
              Measure time saved.
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-normal sm:text-xl lg:max-w-[26rem] xl:max-w-xl">
            Record how your team uses AI and see how many hours it saves across
            departments.
          </p>
          <Link
            to={session ? '/app' : '/login'}
            className="button-primary mt-6 gap-2 px-6 py-3 text-lg lg:mt-7"
          >
            {session ? 'Go to my use cases' : 'Sign in'}
            <ArrowRightIcon className="size-5" />
          </Link>
        </div>
      </div>

      {/* On desktop the image is slightly taller than the hero. Only sky and the bottom of the buildings are cropped, never the infinity symbol. */}
      <img
        src="/hero-infinity.png"
        alt="Glass infinity symbol above a city skyline with telecommunications towers"
        width="1536"
        height="1024"
        fetchPriority="high"
        className="hero-image-mask h-auto w-full lg:absolute lg:-top-[8%] lg:right-0 lg:h-[120%] lg:w-auto lg:max-w-none"
      />
    </section>
  )
}
