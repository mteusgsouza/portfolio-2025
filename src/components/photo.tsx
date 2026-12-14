'use client'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { useCurtainDelay } from '@/components/curtain-transition'

function Photo() {
  // Without the curtain the photo shows right away instead of after it lifts.
  const behindCurtain = useCurtainDelay() > 0
  return (
    <div className="relative h-full w-full">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { delay: behindCurtain ? 0.6 : 0, duration: 0.4, ease: 'easeIn' },
        }}
      >
        {/* image */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { delay: behindCurtain ? 1 : 0.1, duration: 0.4, ease: 'easeInOut' },
          }}
          className="absolute h-[11rem] w-[11rem] sm:h-[16rem] sm:w-[16rem] mix-blend-lighten xl:h-[28rem] xl:w-[28rem]"
        >
          <Image
            src="/assets/profile.png"
            fill
            // Matches the rendered box (11rem / 16rem / 28rem) so the browser
            // picks a candidate near the displayed size instead of 100vw.
            sizes="(min-width: 1280px) 448px, (min-width: 640px) 256px, 176px"
            priority
            quality={85}
            alt=""
            className="rounded-full object-contain mix-blend-multiply"
          />
        </motion.div>
        {/* circle */}
        <motion.svg
          className="h-[11rem] w-[11rem] sm:h-[16rem] sm:w-[16rem] xl:h-[28rem] xl:w-[28rem]"
          fill="transparent"
          viewBox="0 0 506 506"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.circle
            cx="253"
            cy="253"
            r="250"
            stroke="#00ff99"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDasharray: '24 10 0 0' }}
            animate={{
              strokeDasharray: ['15 120 25 25', '16 25 92 72', '4 250 22 22'],
              rotate: [120, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        </motion.svg>
      </motion.div>
    </div>
  )
}

export default Photo
