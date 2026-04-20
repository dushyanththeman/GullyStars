import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Safe fetch wrapper - never throws, always returns { data, error }
export async function safeFetch<T = any>(
  url: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(url, options)
    
    if (!res.ok && res.status === 401) {
      return { data: null, error: 'Unauthorized' }
    }
    
    const text = await res.text()
    if (!text || text.trim() === '') {
      return { data: null, error: 'Empty response' }
    }
    
    let json: any
    try {
      json = JSON.parse(text)
    } catch {
      return { data: null, error: 'Invalid JSON response' }
    }
    
    if (!res.ok) {
      return { data: null, error: json.error || `Request failed: ${res.status}` }
    }
    
    return { data: json.data ?? json, error: null }
  } catch (err: any) {
    return { data: null, error: err.message || 'Network error' }
  }
}
