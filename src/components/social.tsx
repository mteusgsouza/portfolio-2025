import Link from 'next/link'
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa'

const socials = [
  { icon: <FaGithub />, label: 'GitHub', path: 'https://github.com/mteusgsouza' },
  { icon: <FaLinkedinIn />, label: 'LinkedIn', path: 'https://www.linkedin.com/in/mateus-gonçalves-5b0315160' },
  { icon: <FaInstagram />, label: 'Instagram', path: 'https://www.instagram.com/mteusgsouza' },
]
function Social() {
  return (
    socials.map((social) => (
      <Link
        key={social.path}
        href={social.path}
        target='_blank'
        rel='me noopener noreferrer'
        aria-label={social.label}
      >
        {social.icon}
      </Link>
    ))
  )
}

export default Social
