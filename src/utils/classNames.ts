import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names, skipping anything falsy. A later class wins over an earlier one that conflicts: classNames('px-2', isOn && 'px-4') gives 'px-4' */
export const classNames = (...names: ClassValue[]): string => twMerge(clsx(names))
