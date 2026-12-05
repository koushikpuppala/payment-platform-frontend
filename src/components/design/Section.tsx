import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'components/ui/Card'
import type { SectionProps } from 'types/components'

/** One block of the component sheet: a card with a title, a line of explanation and the samples. */
export const Section = ({ title, description, as, children }: SectionProps) => (
	<Card>
		<CardHeader>
			<CardTitle as={as}>{title}</CardTitle>
			{description ? <CardDescription>{description}</CardDescription> : null}
		</CardHeader>
		<CardContent className='flex flex-col gap-4'>{children}</CardContent>
	</Card>
)
