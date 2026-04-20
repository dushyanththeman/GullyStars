import React from 'react'
import { cn } from '@/lib/utils'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  className?: string
}

const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  className,
}) => {
  return (
    <div
      className={cn('animate-pulse-dark bg-surface rounded', className)}
      style={{ width, height }}
    />
  )
}

// Composite skeleton components
export const SkeletonCard: React.FC = () => (
  <div className="bg-surface border border-border rounded-lg p-4">
    <div className="flex items-center space-x-3">
      <Skeleton width={40} height={40} className="rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton height={16} className="w-3/4" />
        <Skeleton height={12} className="w-1/2" />
      </div>
    </div>
    <div className="mt-3 space-y-2">
      <Skeleton height={12} className="w-full" />
      <Skeleton height={12} className="w-5/6" />
    </div>
  </div>
)

export const SkeletonPost: React.FC = () => (
  <div className="bg-surface border border-border rounded-lg p-4">
    <div className="flex items-center space-x-3 mb-3">
      <Skeleton width={40} height={40} className="rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton height={16} className="w-1/2" />
        <Skeleton height={12} className="w-1/4" />
      </div>
    </div>
    <div className="space-y-2 mb-3">
      <Skeleton height={14} className="w-full" />
      <Skeleton height={14} className="w-4/5" />
      <Skeleton height={14} className="w-3/4" />
    </div>
    <Skeleton height={200} className="rounded-lg" />
    <div className="flex justify-between mt-3">
      <Skeleton height={32} className="w-16" />
      <Skeleton height={32} className="w-16" />
    </div>
  </div>
)

export const SkeletonStat: React.FC = () => (
  <div className="bg-surface border border-border rounded-lg p-4">
    <Skeleton height={24} className="w-1/2 mb-2" />
    <Skeleton height={32} className="w-3/4" />
  </div>
)

export { Skeleton }
