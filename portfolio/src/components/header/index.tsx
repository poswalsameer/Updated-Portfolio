import BlurFade from "../magicui/blur-fade"
import { GithubSvg, LinkedinSvg, MailSvg, TwitterSvg } from "../svgs"
import BlurFadeText from "../magicui/blur-fade-text"
import { blurFadeDelay, description, socials } from "@/constants"
import { SettingsMobile } from "@/components/settings"

const BLUR_FADE_DELAY = 0.04

const SOCIAL_LINKS = [
  { label: "GitHub", href: socials.github, Icon: GithubSvg },
  { label: "X (Twitter)", href: socials.twitter, Icon: TwitterSvg },
  { label: "LinkedIn", href: socials.linkedin, Icon: LinkedinSvg },
  { label: "Email", href: `mailto:${socials.email}`, Icon: MailSvg },
]

function SocialLinks() {
  return (
    <>
      {SOCIAL_LINKS.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="-m-1.5 p-1.5 transition-transform duration-100 ease-out active:scale-[0.92]"
        >
          <Icon />
        </a>
      ))}
    </>
  )
}

export default function Header() {
  return (
    <div className="w-full max-w-2xl py-4 border-b border-zinc-700" id="hero">
      <div className="w-full flex flex-col justify-center items-center gap-y-3 sm:gap-y-6 px-6">
        <BlurFade
          delay={blurFadeDelay * 8}
          className="w-full flex flex-col gap-y-3"
        >
          {/* Top row: name + desktop socials / mobile gear */}
          <div className="w-full flex justify-between items-center">
            <div className="text-2xl font-medium tracking-tight text-white">Hi, I’m Sameer</div>
            <div className="flex items-center gap-x-3">
              <div className="hidden sm:flex gap-x-4 items-center text-white">
                <SocialLinks />
              </div>
              <SettingsMobile />
            </div>
          </div>
          {/* Mobile socials row */}
          <div className="flex sm:hidden gap-x-4 items-center text-white">
            <SocialLinks />
          </div>
        </BlurFade>

        <BlurFadeText
          className="w-full text-sm md:text-base  text-zinc-300"
          delay={BLUR_FADE_DELAY * 9}
          text={description}
        />
      </div>
    </div>
  )
}