import { SITE } from '@/constants/site'
import { ActivitiesPreview, ContributeBand, FeaturedMissions, HomeHero, LearningPath, PointIndex } from '@/features/home'

export default function HomePage() {
  return (
    <>
      <title>{SITE.name}</title>
      <HomeHero />
      <PointIndex />
      <FeaturedMissions />
      <LearningPath />
      <ActivitiesPreview />
      <ContributeBand />
    </>
  )
}
