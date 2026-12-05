'use client'

import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import { FOCUS_RING } from 'constants/styles'
import type { TabsProps } from 'types/components'
import { classNames } from 'utils/classNames'

/** Tabs for views of one thing. Arrow keys move between tabs, and the panel of the open tab is shown. */
export const Tabs = ({ label, tabs }: TabsProps) => (
	<TabGroup>
		<TabList aria-label={label} className='flex gap-4 border-b border-border'>
			{tabs.map(tab => (
				<Tab
					key={tab.id}
					className={classNames(
						'-mb-px cursor-pointer border-b-2 border-transparent px-1 py-2 text-sm font-medium text-muted-foreground',
						'motion-safe:transition-colors hover:text-foreground',
						'data-selected:border-primary data-selected:text-foreground',
						FOCUS_RING,
					)}>
					{tab.label}
				</Tab>
			))}
		</TabList>
		<TabPanels className='pt-4'>
			{tabs.map(tab => (
				<TabPanel key={tab.id} className={classNames('rounded-md', FOCUS_RING)}>
					{tab.content}
				</TabPanel>
			))}
		</TabPanels>
	</TabGroup>
)
