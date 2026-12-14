import HomeContact from '@/components/home-contact'
import { HomeSection } from '@/components/home-section'
import HomeResume from '@/components/home-resume'

/** Last row of the home: resume and contact side by side. */
function HomeClosing() {
  return (
    <HomeSection className="pt-10 pb-16 xl:pt-14 xl:pb-24">
      <div className="grid grid-cols-1 gap-x-8 gap-y-14 xl:grid-cols-2">
        <HomeResume />
        <HomeContact />
      </div>
    </HomeSection>
  )
}

export default HomeClosing
