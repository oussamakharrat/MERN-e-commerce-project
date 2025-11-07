
"use client"
import React, { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { MotionValue, motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'

// Gradient Blinds Background Component (React Bits Style)
interface GradientBlindsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  blindCount?: number
  colors?: string[]
  animationSpeed?: number
}

export function GradientBlinds(props: GradientBlindsProps) {
  const {
    children,
    blindCount = 8,
    colors = [
      'from-blue-500/20 to-purple-500/20',
      'from-purple-500/20 to-pink-500/20',
      'from-pink-500/20 to-red-500/20',
      'from-red-500/20 to-orange-500/20',
      'from-orange-500/20 to-yellow-500/20',
      'from-yellow-500/20 to-green-500/20',
      'from-green-500/20 to-teal-500/20',
      'from-teal-500/20 to-blue-500/20'
    ],
    animationSpeed = 3000,
    className,
    ...rest
  } = props;
  const [currentBlind, setCurrentBlind] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBlind(prev => (prev + 1) % blindCount)
    }, animationSpeed)
    return () => clearInterval(interval)
  }, [blindCount, animationSpeed])

  return (
    <div className={cn("relative min-h-screen overflow-hidden", className)} {...rest}>
      {/* Gradient Blinds Background */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: blindCount }).map((_, index) => {
          const isActive = index === currentBlind
          const colorIndex = index % colors.length
          
          return (
            <div
              key={index}
              className={cn(
                "flex-1 transition-all duration-1000 ease-in-out",
                "bg-gradient-to-b",
                colors[colorIndex],
                isActive ? "opacity-100" : "opacity-20"
              )}
              style={{
                transform: `translateY(${isActive ? '0%' : '100%'})`,
                transitionDelay: `${index * 100}ms`,
              }}
            />
          )
        })}
      </div>

      {/* Animated Overlay Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-black/5" />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}

// Glare Hover Effect Card
interface GlareCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  glareIntensity?: number
}

export function GlareCard({ children, glareIntensity = 0.3, className, ...props }: GlareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [glare, setGlare] = useState({ x: 0, y: 0, opacity: 0 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return

    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    
    const glareX = ((x - centerX) / centerX) * 100
    const glareY = ((y - centerY) / centerY) * 100
    
    setGlare({ x: glareX, y: glareY, opacity: glareIntensity })
  }

  const handleMouseLeave = () => {
    setGlare({ x: 0, y: 0, opacity: 0 })
  }

  return (
    <div
      ref={cardRef}
      className={cn(
        "relative overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-lg hover:scale-[1.02]",
        className
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {/* Glare Effect */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}) 0%, transparent 50%)`,
          opacity: glare.opacity,
        }}
      />
      {children}
    </div>
  )
}

// Card Navigation Component
interface CardNavProps {
  children: React.ReactNode
  className?: string
}

export function CardNav({ children, className }: CardNavProps) {
  return (
    <nav className={cn(
      "bg-white/80 backdrop-blur-md border-b border-border/50 sticky top-0 z-50",
      className
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {children}
        </div>
      </div>
    </nav>
  )
}

import Link from 'next/link';

interface CardNavItemProps {
  children: React.ReactNode;
  isActive?: boolean;
  href?: string;
  className?: string;
}

export function CardNavItem({ children, isActive = false, href, className }: CardNavItemProps) {
  const classes = cn(
    "relative group px-4 py-2 rounded-lg transition-all duration-200",
    "hover:bg-accent/50 hover:shadow-sm",
    isActive && "bg-primary/10 text-primary shadow-sm",
    className
  );

  if (href) {
    return (
      <Link href={href} legacyBehavior>
        <a className={classes}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg" />
          <div className="relative z-10">
            {children}
          </div>
        </a>
      </Link>
    );
  }
  return (
    <div className={classes}>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg" />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

// Click Spark Effect
interface SparkButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  sparkColor?: string
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function SparkButton({
  children,
  sparkColor = "#3b82f6",
  variant = 'default',
  size = 'default',
  className,
  onClick,
  ...props
}: SparkButtonProps) {
  const [sparks, setSparks] = useState<Array<{ id: number; x: number; y: number }>>([])

  const createSpark = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newSpark = {
      id: Date.now(),
      x,
      y,
    }

    setSparks(prev => [...prev, newSpark])

    // Remove spark after animation
    setTimeout(() => {
      setSparks(prev => prev.filter(spark => spark.id !== newSpark.id))
    }, 1000)

    onClick?.(e)
  }

  const variantClasses = {
    default: "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow hover:from-blue-700 hover:to-blue-800",
    destructive: "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm hover:from-red-700 hover:to-red-800",
    outline: "border border-slate-500 bg-slate-800 shadow-sm hover:bg-slate-700 text-slate-100 hover:text-white",
    secondary: "bg-gradient-to-r from-slate-600 to-slate-700 text-slate-100 shadow-sm hover:from-slate-700 hover:to-slate-800",
    ghost: "hover:bg-slate-700 hover:text-white text-slate-300",
    link: "text-blue-400 underline-offset-4 hover:underline hover:text-blue-300",
  }

  const sizeClasses = {
    default: "h-9 px-4 py-2",
    sm: "h-8 rounded-md px-3 text-xs",
    lg: "h-10 rounded-md px-8",
    icon: "h-9 w-9",
  }

  return (
    <button
      className={cn(
        "relative overflow-hidden inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 group",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      onClick={createSpark}
      {...props}
    >
      {children}
      {sparks.map(spark => (
        <div
          key={spark.id}
          className="absolute pointer-events-none animate-spark"
          style={{
            left: spark.x,
            top: spark.y,
            '--spark-color': sparkColor,
          } as React.CSSProperties}
        >
          <div className="w-1 h-1 bg-[var(--spark-color)] rounded-full" />
        </div>
      ))}
      {/* Shiny effect like home page buttons */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
    </button>
  )
}

// Subtle Shine Effect Button
interface ShineButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  shineColor?: string
  variant?: 'default' | 'ghost' | 'outline'
  size?: 'sm' | 'default' | 'icon'
}

export function ShineButton({
  children,
  shineColor = "rgba(255, 255, 255, 0.3)",
  variant = 'ghost',
  size = 'default',
  className,
  onClick,
  disabled,
  ...props
}: ShineButtonProps) {
  const variantClasses = {
    default: "bg-gradient-to-r from-blue-600 to-blue-700 text-white border border-blue-600 hover:from-blue-700 hover:to-blue-800",
    ghost: "bg-transparent text-slate-300 hover:bg-slate-700/50 border border-slate-500",
    outline: "bg-transparent text-slate-300 border border-slate-400 hover:border-slate-300",
  }

  const sizeClasses = {
    sm: "h-8 w-8 rounded-full",
    default: "h-9 w-9 rounded-full",
    icon: "h-10 w-10 rounded-full",
  }

  return (
    <motion.div
      className={cn(
        "relative overflow-hidden inline-flex items-center justify-center transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 disabled:pointer-events-none disabled:opacity-50 cursor-pointer group",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      onClick={onClick as any}
      style={{ pointerEvents: disabled ? 'none' : 'auto' }}
    >
      {children}
      {/* Existing shine effect */}
      <motion.div
        className="absolute inset-0 opacity-0"
        style={{
          background: `linear-gradient(45deg, transparent 30%, ${shineColor} 50%, transparent 70%)`,
        }}
        whileHover={{
          opacity: 1,
          x: ["-100%", "100%"],
        }}
        transition={{
          duration: 0.6,
          ease: "easeInOut",
        }}
      />
      {/* New shiny effect like home page buttons */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
    </motion.div>
  )
}

// Elegant Button with Gradient and Shine Effect
interface ElegantButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'destructive' | 'accent'
  size?: 'sm' | 'default' | 'lg'
  fullWidth?: boolean
}

export function ElegantButton({
  children,
  variant = 'primary',
  size = 'default',
  fullWidth = false,
  className,
  ...props
}: ElegantButtonProps) {
  const variantClasses = {
    primary: "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-blue-600 shadow-lg hover:shadow-xl",
    secondary: "bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-slate-100 border-slate-500 shadow-md hover:shadow-lg",
    destructive: "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white border-red-600 shadow-lg hover:shadow-xl",
    accent: "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-500 shadow-lg hover:shadow-xl",
  }

  const sizeClasses = {
    sm: "h-8 px-3 py-1 text-sm",
    default: "h-9 px-4 py-2 text-sm",
    lg: "h-10 px-8 py-3 text-base",
  }

  return (
    <motion.div
      className={cn(
        "relative overflow-hidden font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group border-2 border-slate-600",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? "w-full" : "",
        className
      )}
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      onClick={props.onClick as any}
      style={{ pointerEvents: props.disabled ? 'none' : 'auto' }}
    >
      <span className="relative z-10 flex items-center justify-center w-full h-full">{children}</span>
      {/* Existing shine effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
        initial={{ x: "-100%" }}
        whileHover={{ x: "100%" }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      />
      {/* New shiny effect like home page buttons */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
    </motion.div>
  )
}

// Custom Elegant Select with Styled Dropdown
interface ElegantSelectProps {
  value: string
  onChange: (value: string) => void
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'destructive' | 'accent'
  selectSize?: 'sm' | 'default' | 'lg'
  fullWidth?: boolean
  placeholder?: string
  className?: string
}

export function ElegantSelect({
  value,
  onChange,
  children,
  variant = 'secondary',
  selectSize = 'default',
  fullWidth = false,
  placeholder = "Select option...",
  className,
}: ElegantSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const variantClasses = {
    primary: "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-blue-600 shadow-lg hover:shadow-xl",
    secondary: "bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-slate-100 border-slate-500 shadow-md hover:shadow-lg",
    destructive: "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white border-red-600 shadow-lg hover:shadow-xl",
    accent: "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-500 shadow-lg hover:shadow-xl",
  }

  const sizeClasses = {
    sm: "h-8 px-3 py-1 text-xs",
    default: "h-9 px-4 py-2 text-sm",
    lg: "h-10 px-8 py-3 text-base",
  }

  // Get selected option text
  const selectedOption = React.Children.toArray(children).find(
    (child) => React.isValidElement(child) && (child.props as { value: string; children: React.ReactNode }).value === value
  ) as React.ReactElement<{ value: string; children: React.ReactNode }> | undefined

  const selectedText = selectedOption?.props.children || placeholder

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div
      ref={dropdownRef}
      className={cn(
        "relative",
        fullWidth ? "w-full" : "",
        className
      )}
    >
      <motion.div
        className={cn(
          "relative overflow-hidden rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl focus-within:shadow-xl focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-slate-400 cursor-pointer",
          fullWidth ? "w-full" : "",
        )}
        whileHover={{ scale: 1.01, y: -1 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div
          className={cn(
            "relative z-10 w-full font-semibold rounded-lg transition-all duration-300 text-white border-2 border-slate-600 flex items-center justify-between",
            variantClasses[variant],
            sizeClasses[selectSize]
          )}
        >
          <span className={cn(
            selectedText === placeholder ? "text-gray-300" : "text-white"
          )}>
            {selectedText}
          </span>
          <motion.svg
            className="w-5 h-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </motion.svg>
        </div>
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-lg"
          initial={{ x: "-100%" }}
          whileHover={{ x: "100%" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute z-50 w-full mt-2 bg-gray-900 border-2 border-gray-600 rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="max-h-60 overflow-y-auto">
              {React.Children.map(children, (child) => {
                if (!React.isValidElement(child)) return null

                const childProps = child.props as { value: string; children: React.ReactNode }
                const isSelected = childProps.value === value

                return (
                  <motion.div
                    key={childProps.value}
                    className={cn(
                      "px-4 py-3 cursor-pointer transition-all duration-200 font-semibold",
                      "hover:bg-gray-700 hover:text-white",
                      isSelected
                        ? "bg-gray-600 text-white"
                        : "text-gray-300 hover:text-white"
                    )}
                    onClick={() => {
                      onChange(childProps.value)
                      setIsOpen(false)
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {childProps.children}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Magic Bento Grid
interface BentoGridProps {
  children: React.ReactNode
  className?: string
}

export function BentoGrid({ children, className }: BentoGridProps) {
  return (
    <div className={cn(
      "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[200px]",
      className
    )}>
      {children}
    </div>
  )
}

interface BentoItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  span?: '1' | '2' | '3'
}

export function BentoItem({ children, span = '1', className, ...props }: BentoItemProps) {
  const spanClasses = {
    '1': '',
    '2': 'md:col-span-2',
    '3': 'md:col-span-2 lg:col-span-3',
  }

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-gradient-to-br from-background to-muted p-6 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]",
        spanClasses[span],
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {children}
    </div>
  )
}

// Circular Gallery
interface CircularGalleryProps {
  items: Array<{
    id: string
    image: string
    title: string
  }>
  className?: string
}

export function CircularGallery({ items, className }: CircularGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % items.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [items.length])

  return (
    <div className={cn("relative w-full h-64", className)}>
      {items.map((item, index) => {
        const angle = (index * 360) / items.length
        const radius = 120
        const x = Math.cos((angle * Math.PI) / 180) * radius
        const y = Math.sin((angle * Math.PI) / 180) * radius
        const isActive = index === activeIndex

        return (
          <div
            key={item.id}
            className={cn(
              "absolute left-1/2 top-1/2 w-16 h-16 rounded-full overflow-hidden transition-all duration-500 cursor-pointer shadow-lg hover:shadow-xl",
              isActive ? "scale-125 z-10 ring-4 ring-blue-400/50" : "scale-75 opacity-60 hover:opacity-80"
            )}
            style={{
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
            }}
            onClick={() => setActiveIndex(index)}
          >
            <img
              src={item.image}
              alt={item.title}
              width={64}
              height={64}
              className="w-full h-full object-cover"
            />
          </div>
        )
      })}
      
      {/* Center active item */}
      <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
        <h3 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
          {items[activeIndex]?.title}
        </h3>
        <p className="text-sm text-gray-300 mt-1 opacity-80">
          Click to explore
        </p>
      </div>
    </div>
  )
}

// Chroma Grid Card
interface ChromaCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  chromaIntensity?: number
}

export function ChromaCard({ children, chromaIntensity = 0.1, className, ...props }: ChromaCardProps) {
  const [chroma, setChroma] = useState({ r: 0, g: 0, b: 0 })

  useEffect(() => {
    const interval = setInterval(() => {
      setChroma({
        r: Math.random() * chromaIntensity,
        g: Math.random() * chromaIntensity,
        b: Math.random() * chromaIntensity,
      })
    }, 2000)
    return () => clearInterval(interval)
  }, [chromaIntensity])

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-500",
        className
      )}
      style={{
        boxShadow: `0 4px 6px -1px rgba(${chroma.r * 255}, ${chroma.g * 255}, ${chroma.b * 255}, 0.1)`,
      }}
      {...props}
    >
      <div
        className="absolute inset-0 opacity-20 transition-opacity duration-500"
        style={{
          background: `linear-gradient(45deg, 
            rgba(${chroma.r * 255}, ${chroma.g * 255}, ${chroma.b * 255}, 0.1) 0%, 
            rgba(${chroma.b * 255}, ${chroma.r * 255}, ${chroma.g * 255}, 0.1) 50%, 
            rgba(${chroma.g * 255}, ${chroma.b * 255}, ${chroma.r * 255}, 0.1) 100%)`,
        }}
      />
      {children}
    </div>
  )
}

// Animated Counter
interface AnimatedCounterProps {
  value: number
  className?: string
  duration?: number
}

export function AnimatedCounter({ value, className, duration = 1000 }: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (displayValue !== value) {
      setIsAnimating(true)
      const startValue = displayValue
      const endValue = value
      const startTime = Date.now()

      const animate = () => {
        const currentTime = Date.now()
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4)
        const currentValue = Math.round(startValue + (endValue - startValue) * easeOutQuart)
        
        setDisplayValue(currentValue)
        
        if (progress < 1) {
          requestAnimationFrame(animate)
        } else {
          setIsAnimating(false)
        }
      }
      
      requestAnimationFrame(animate)
    }
  }, [value, displayValue, duration])

  return (
    <span
      className={cn(
        "inline-block font-bold transition-all duration-200",
        isAnimating && "scale-110 text-primary",
        className
      )}
    >
      {displayValue}
    </span>
  )
}

// Quantity Counter Component
interface QuantityCounterProps {
  value: number
  onIncrement: () => void
  onDecrement: () => void
  min?: number
  max?: number
  className?: string
}

export function QuantityCounter({
  value,
  onIncrement,
  onDecrement,
  min = 1,
  max = 99,
  className
}: QuantityCounterProps) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <button
        onClick={onDecrement}
        disabled={value <= min}
        className="w-8 h-8 rounded-full border border-input bg-background hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
      >
        <span className="text-sm font-medium">−</span>
      </button>

      <AnimatedCounter
        value={value}
        className="min-w-[2rem] text-center font-semibold"
      />

      <button
        onClick={onIncrement}
        disabled={value >= max}
        className="w-8 h-8 rounded-full border border-input bg-background hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
      >
        <span className="text-sm font-medium">+</span>
      </button>
    </div>
  )
}

// Animated Rolling Counter Component

interface NumberProps {
  mv: MotionValue<number>;
  number: number;
  height: number;
}

function Number({ mv, number, height }: NumberProps) {
  const y = useTransform(mv, latest => {
    const placeValue = latest % 10;
    const offset = (10 + number - placeValue) % 10;
    let memo = offset * height;
    if (offset > 5) {
      memo -= 10 * height;
    }
    return memo;
  });

  const style: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  return <motion.span style={{ ...style, y }}>{number}</motion.span>;
}

interface DigitProps {
  place: number;
  value: number;
  height: number;
  digitStyle?: React.CSSProperties;
}

function Digit({ place, value, height, digitStyle }: DigitProps) {
  const valueRoundedToPlace = Math.floor(value / place);
  const animatedValue = useSpring(valueRoundedToPlace);

  useEffect(() => {
    animatedValue.set(valueRoundedToPlace);
  }, [animatedValue, valueRoundedToPlace]);

  const defaultStyle: React.CSSProperties = {
    height,
    position: 'relative',
    width: '1ch',
    fontVariantNumeric: 'tabular-nums'
  };

  return (
    <div style={{ ...defaultStyle, ...digitStyle }}>
      {Array.from({ length: 10 }, (_, i) => (
        <Number key={i} mv={animatedValue} number={i} height={height} />
      ))}
    </div>
  );
}

interface RollingCounterProps {
  value: number;
  fontSize?: number;
  padding?: number;
  places?: number[];
  gap?: number;
  borderRadius?: number;
  horizontalPadding?: number;
  textColor?: string;
  fontWeight?: React.CSSProperties['fontWeight'];
  containerStyle?: React.CSSProperties;
  counterStyle?: React.CSSProperties;
  digitStyle?: React.CSSProperties;
  gradientHeight?: number;
  gradientFrom?: string;
  gradientTo?: string;
  topGradientStyle?: React.CSSProperties;
  bottomGradientStyle?: React.CSSProperties;
}

export function RollingCounter({
  value,
  fontSize = 24,
  padding = 0,
  places = [10, 1],
  gap = 2,
  borderRadius = 4,
  horizontalPadding = 4,
  textColor = 'white',
  fontWeight = 'bold',
  containerStyle,
  counterStyle,
  digitStyle,
  gradientHeight = 8,
  gradientFrom = 'rgba(0,0,0,0.8)',
  gradientTo = 'transparent',
  topGradientStyle,
  bottomGradientStyle
}: RollingCounterProps) {
  const height = fontSize + padding;

  const defaultContainerStyle: React.CSSProperties = {
    position: 'relative',
    display: 'inline-block'
  };

  const defaultCounterStyle: React.CSSProperties = {
    fontSize,
    display: 'flex',
    gap: gap,
    overflow: 'hidden',
    borderRadius: borderRadius,
    paddingLeft: horizontalPadding,
    paddingRight: horizontalPadding,
    lineHeight: 1,
    color: textColor,
    fontWeight: fontWeight,
    backgroundColor: 'transparent'
  };

  const gradientContainerStyle: React.CSSProperties = {
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0
  };

  const defaultTopGradientStyle: React.CSSProperties = {
    height: gradientHeight,
    background: `linear-gradient(to bottom, ${gradientFrom}, ${gradientTo})`
  };

  const defaultBottomGradientStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: gradientHeight,
    background: `linear-gradient(to top, ${gradientFrom}, ${gradientTo})`
  };

  return (
    <div style={{ ...defaultContainerStyle, ...containerStyle }}>
      <div style={{ ...defaultCounterStyle, ...counterStyle }}>
        {places.map(place => (
          <Digit key={place} place={place} value={value} height={height} digitStyle={digitStyle} />
        ))}
      </div>
      <div style={gradientContainerStyle}>
        <div style={topGradientStyle ? topGradientStyle : defaultTopGradientStyle} />
        <div style={bottomGradientStyle ? bottomGradientStyle : defaultBottomGradientStyle} />
      </div>
    </div>
  );
}

// Tilted Card Component
import type { SpringOptions } from 'framer-motion';

interface TiltedCardProps {
  imageSrc: React.ComponentProps<'img'>['src'];
  altText?: string;
  captionText?: string;
  containerHeight?: React.CSSProperties['height'];
  containerWidth?: React.CSSProperties['width'];
  imageHeight?: React.CSSProperties['height'];
  imageWidth?: React.CSSProperties['width'];
  scaleOnHover?: number;
  rotateAmplitude?: number;
  showMobileWarning?: boolean;
  showTooltip?: boolean;
  overlayContent?: React.ReactNode;
  displayOverlayContent?: boolean;
}

const springValues: SpringOptions = {
  damping: 30,
  stiffness: 100,
  mass: 2
};

export function TiltedCard({
  imageSrc,
  altText = 'Tilted card image',
  captionText = '',
  containerHeight = '300px',
  containerWidth = '100%',
  imageHeight = '300px',
  imageWidth = '300px',
  scaleOnHover = 1.1,
  rotateAmplitude = 14,
  showMobileWarning = true,
  showTooltip = true,
  overlayContent = null,
  displayOverlayContent = false
}: TiltedCardProps) {
  const ref = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useMotionValue(0), springValues);
  const rotateY = useSpring(useMotionValue(0), springValues);
  const scale = useSpring(1, springValues);
  const opacity = useSpring(0);
  const rotateFigcaption = useSpring(0, {
    stiffness: 350,
    damping: 30,
    mass: 1
  });

  const [lastY, setLastY] = useState(0);

  function handleMouse(e: React.MouseEvent<HTMLElement>) {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    const rotationX = (offsetY / (rect.height / 2)) * -rotateAmplitude;
    const rotationY = (offsetX / (rect.width / 2)) * rotateAmplitude;

    rotateX.set(rotationX);
    rotateY.set(rotationY);

    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);

    const velocityY = offsetY - lastY;
    rotateFigcaption.set(-velocityY * 0.6);
    setLastY(offsetY);
  }

  function handleMouseEnter() {
    scale.set(scaleOnHover);
    opacity.set(1);
  }

  function handleMouseLeave() {
    opacity.set(0);
    scale.set(1);
    rotateX.set(0);
    rotateY.set(0);
    rotateFigcaption.set(0);
  }

  return (
    <figure
      ref={ref}
      className="relative w-full h-full [perspective:800px] flex flex-col items-center justify-center"
      style={{
        height: containerHeight,
        width: containerWidth
      }}
      onMouseMove={handleMouse}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showMobileWarning && (
        <div className="absolute top-4 text-center text-sm block sm:hidden">
          This effect is not optimized for mobile. Check on desktop.
        </div>
      )}

      <motion.div
        className="relative [transform-style:preserve-3d]"
        style={{
          width: imageWidth,
          height: imageHeight,
          rotateX,
          rotateY,
          scale
        }}
      >
        <motion.img
          src={imageSrc}
          alt={altText}
          className="absolute top-0 left-0 object-cover rounded-[15px] will-change-transform [transform:translateZ(0)]"
          style={{
            width: imageWidth,
            height: imageHeight
          }}
        />

        {displayOverlayContent && overlayContent && (
          <motion.div className="absolute top-0 left-0 z-[2] will-change-transform [transform:translateZ(30px)]">
            {overlayContent}
          </motion.div>
        )}
      </motion.div>

      {showTooltip && (
        <motion.figcaption
          className="pointer-events-none absolute left-0 top-0 rounded-[4px] bg-white px-[10px] py-[4px] text-[10px] text-[#2d2d2d] opacity-0 z-[3] hidden sm:block"
          style={{
            x,
            y,
            opacity,
            rotate: rotateFigcaption
          }}
        >
          {captionText}
        </motion.figcaption>
      )}
    </figure>
  );
}
