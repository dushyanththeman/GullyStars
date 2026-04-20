import { useState, useEffect, useRef } from 'react'

interface UseCountUpProps {
  target: number
  duration?: number
  startOnMount?: boolean
}

export const useCountUp = ({
  target,
  duration = 1000,
  startOnMount = true,
}: UseCountUpProps) => {
  const [count, setCount] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const animationRef = useRef<number>()
  const startTimeRef = useRef<number>()

  const startAnimation = () => {
    setIsAnimating(true)
    startTimeRef.current = Date.now()
    
    const animate = () => {
      const now = Date.now()
      const elapsed = now - (startTimeRef.current || now)
      const progress = Math.min(elapsed / duration, 1)
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      const currentCount = Math.floor(target * easeOut)
      
      setCount(currentCount)
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        setCount(target)
        setIsAnimating(false)
      }
    }
    
    animationRef.current = requestAnimationFrame(animate)
  }

  const stopAnimation = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    setIsAnimating(false)
  }

  const reset = () => {
    stopAnimation()
    setCount(0)
  }

  useEffect(() => {
    if (startOnMount && target > 0) {
      startAnimation()
    }
    
    return () => {
      stopAnimation()
    }
  }, [target, startOnMount])

  return {
    count,
    isAnimating,
    startAnimation,
    stopAnimation,
    reset,
  }
}
