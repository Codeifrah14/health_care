import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function maskId(id, visibleChars = 6) {
  if (!id) return '***'
  if (id.length <= visibleChars) return id
  return `${id.slice(0, visibleChars)}...${id.slice(-4)}`
}

export function maskHash(hash, visibleChars = 8) {
  if (!hash) return '***'
  if (hash.length <= visibleChars) return hash
  return `${hash.slice(0, visibleChars)}...${hash.slice(-6)}`
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return 'N/A'
  const date = new Date(timestamp)
  return date.toLocaleString()
}

export function formatDate(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString()
}
