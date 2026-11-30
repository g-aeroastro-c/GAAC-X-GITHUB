import { ButtonLink, PageHeader } from '@/components/ui'
import { Container } from '@/components/ui'
import { SITE } from '@/constants/site'

export default function NotFoundPage() {
  return (
    <>
      <title>{`Page not found · ${SITE.name}`}</title>
      <PageHeader eyebrow="404" title="This point isn’t on our map.">
        The page you were looking for doesn’t exist, or it has moved.
      </PageHeader>
      <Container className="py-10">
        <ButtonLink to="/">Back to home</ButtonLink>
      </Container>
    </>
  )
}
