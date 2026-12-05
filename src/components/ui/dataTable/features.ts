import { rowPaginationFeature, rowSortingFeature, tableFeatures } from '@tanstack/react-table'

// Sorting and paging are done by the backend (`manualSorting`, `manualPagination`), so no row model
// is needed: the table only keeps the state and draws the rows it is given. Search, column
// visibility and client side filtering of the factory table are not ported.
export const features = tableFeatures({
	rowSortingFeature,
	rowPaginationFeature,
})
