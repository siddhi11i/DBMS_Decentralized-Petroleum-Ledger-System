/**
 * ==========================================
 * UTILITY FUNCTIONS MODULE
 * ==========================================
 * 
 * utils.ts - Helper functions and utilities
 * 
 * This module provides utility functions for the frontend application,
 * specifically for CSS class name management and merging.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Conditional CSS Class Name Generator
 * 
 * Merges and deduplicates Tailwind CSS classes with intelligent conflict resolution.
 * Combines clsx for conditional class generation with twMerge for handling
 * Tailwind class conflicts.
 * 
 * USAGE:
 * cn('px-2', 'px-4') => 'px-4' (later class takes precedence)
 * cn('text-red-500', condition && 'text-blue-500') => conditional rendering
 * 
 * @param inputs - Array of class values (strings, objects, arrays)
 * @returns Merged and deduplicated class string
 * 
 * @example
 * cn('px-4 py-2', 'px-2') // => 'px-2 py-2'
 * cn({ 'text-red': error, 'text-green': success }) // => conditionally applied
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
