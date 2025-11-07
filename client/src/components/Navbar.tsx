'use client'

import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { usePathname } from 'next/navigation'
import { useMemo, useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import GooeyNav from '@/components/ui/gooey-nav'
import { Grid, Package, List, Settings, ShoppingCart, User, LogOut, Lock, Plus, X } from '@/components/ui/icons'
import { motion, useInView, AnimatePresence } from 'framer-motion'

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const { items, getTotalItems, getTotalPrice, loadCart } = useCartStore()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const cartRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cartRef.current && !cartRef.current.contains(event.target as Node)) {
        setIsCartOpen(false)
      }
    }
    if (isCartOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isCartOpen])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }
    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isUserMenuOpen])

  const handleLogout = () => {
    logout()
    window.location.href = '/'
  }


  // Load cart when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadCart()
    }
  }, [isAuthenticated, loadCart])


  // Create navigation items based on authentication status
  const navItems = useMemo(() => {
    const baseItems = [
      {
        label: 'Home',
        href: '/',
        icon: <Grid className="h-4 w-4" />
      },
      {
        label: 'Products',
        href: '/products',
        icon: <Package className="h-4 w-4" />
      }
    ]

    if (isAuthenticated) {
      baseItems.push({
        label: 'Orders',
        href: '/orders',
        icon: <List className="h-4 w-4" />
      })

      if (user?.isAdmin) {
        baseItems.push({
          label: 'Admin',
          href: '/admin',
          icon: <Settings className="h-4 w-4" />
        })
      }

      baseItems.push({
        label: `Cart (${getTotalItems()})`,
        href: '/cart',
        icon: <ShoppingCart className="h-4 w-4" />
      })
    } else {
      baseItems.push({
        label: 'Login',
        href: '/login',
        icon: <Lock className="h-4 w-4" />
      })

      baseItems.push({
        label: 'Register',
        href: '/register',
        icon: <Plus className="h-4 w-4" />
      })
    }

    return baseItems
  }, [isAuthenticated, user?.isAdmin, getTotalItems()])

  // Calculate active index based on current pathname
  const activeIndex = useMemo(() => {
    const index = navItems.findIndex(item => {
      if (item.href === '/') {
        return pathname === '/'
      }
      // Special handling for dynamic items
      if (item.href === '/cart') {
        return pathname.startsWith('/cart')
      }
      if (item.href === '/orders') {
        return pathname.startsWith('/orders')
      }
      if (item.href === '/admin') {
        return pathname.startsWith('/admin')
      }
      return pathname.startsWith(item.href)
    })
    return index >= 0 ? index : 0
  }, [pathname, navItems])

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shining-text {
          background: linear-gradient(90deg, #808080, #1e3a8a, #808080);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s infinite linear;
        }
      `}</style>
      <div className="fixed top-0 left-0 w-full z-[1000] bg-gradient-to-r from-black/10 via-black/20 to-black/10 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="flex justify-between items-center py-2 md:py-4 px-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center">
              <span className="shining-text text-lg md:text-xl font-bold">Leo-Shop</span>
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-white hover:text-gray-300 transition-colors p-2"
              aria-label="Toggle menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          <div className="hidden md:block">
            <GooeyNav
              items={navItems}
              animationTime={600}
              particleCount={15}
              particleDistances={[90, 10]}
              particleR={100}
              timeVariance={300}
              colors={[1, 2, 3, 1, 2, 3, 1, 4]}
              initialActiveIndex={activeIndex}
            />
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated && user?.profileImage && (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center p-2 text-white hover:text-gray-300 transition-colors"
                  aria-label="User menu"
                >
                  <img
                    src={user.profileImage.startsWith('/') ? `${process.env.NEXT_PUBLIC_PUBLIC_SERVER_URL || ''}${user.profileImage}` : user.profileImage}
                    alt="Profile"
                    className="w-8 h-8 rounded-full border-2 border-white/20 object-cover"
                    onError={(e) => {
                      // Hide broken image
                      const img = e.target as HTMLImageElement;
                      img.style.display = 'none';
                    }}
                  />
                </button>
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-gradient-to-r from-black/10 via-black/20 to-black/10 backdrop-blur-md rounded-lg shadow-lg border border-white/10 z-[1001]">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-white font-semibold text-sm">{user?.name}</p>
                      <p className="text-gray-300 text-xs">{user?.email}</p>
                    </div>
                    <Link href="/profile" onClick={() => setIsUserMenuOpen(false)} className="flex items-center px-4 py-2 text-white hover:bg-white/10 transition-colors">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Link>
                    <Link href="/settings" onClick={() => setIsUserMenuOpen(false)} className="flex items-center px-4 py-2 text-white hover:bg-white/10 transition-colors">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Link>
                    <button onClick={handleLogout} className="flex items-center w-full text-left px-4 py-2 text-white hover:bg-white/10 transition-colors">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
            {isAuthenticated && (
              <div className="relative" ref={cartRef}>
                <motion.button
                  onClick={() => setIsCartOpen(!isCartOpen)}
                  className="relative p-2 text-white hover:text-gray-300 transition-colors"
                  aria-label="Cart"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ShoppingCart className="h-6 w-6" />
                  <AnimatePresence>
                    {getTotalItems() > 0 && (
                      <motion.span
                        key="cart-count"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold"
                      >
                        {getTotalItems()}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
                <CartDropdown isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} items={items} getTotalPrice={getTotalPrice} />
              </div>
            )}
            <div className="md:hidden w-10"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[999] md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-black/90 to-black/80 backdrop-blur-md transform transition-transform duration-300 ease-in-out z-[1000] md:hidden ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center p-4 border-b border-white/10">
            <span className="text-white font-semibold">Menu</span>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="text-white hover:text-gray-300 transition-colors"
              aria-label="Close menu"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 py-4">
            {navItems.map((item, index) => (
              <Link
                key={index}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-6 py-3 text-white hover:bg-white/10 transition-colors"
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  )
}

interface AnimatedItemProps {
  children: React.ReactNode;
  delay?: number;
  index: number;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const AnimatedItem: React.FC<AnimatedItemProps> = ({ children, delay = 0, index, onMouseEnter, onClick }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5, once: false });
  return (
    <motion.div
      ref={ref}
      data-index={index}
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      initial={{ scale: 0.7, opacity: 0 }}
      animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.7, opacity: 0 }}
      transition={{ duration: 0.2, delay }}
      className="mb-4 cursor-pointer"
    >
      {children}
    </motion.div>
  );
};

interface AnimatedListProps {
  items?: string[];
  onItemSelect?: (item: string, index: number) => void;
  showGradients?: boolean;
  enableArrowNavigation?: boolean;
  className?: string;
  itemClassName?: string;
  displayScrollbar?: boolean;
  initialSelectedIndex?: number;
}

interface CartDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  items: any[];
  getTotalPrice: () => number;
}

const CartDropdown: React.FC<CartDropdownProps> = ({ isOpen, onClose, items, getTotalPrice }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="absolute right-0 mt-2 w-80 bg-gradient-to-r from-black/10 via-black/20 to-black/10 backdrop-blur-md rounded-lg shadow-lg border border-white/10 z-[1001] max-h-96 overflow-y-auto"
    >
      {items.length === 0 ? (
        <div className="p-4 text-center text-white">Your cart is empty</div>
      ) : (
        <>
          <div className="p-4">
            {items.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center gap-4 p-3 mb-3 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
              >
                <img
                  src={(item.product.image && item.product.image.startsWith('/'))
                    ? `${process.env.NEXT_PUBLIC_PUBLIC_SERVER_URL || ''}${item.product.image}`
                    : (item.product.image || '/placeholder.png')}
                  alt={item.product.name}
                  className="w-12 h-12 object-cover rounded-md border border-white/20"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{item.product.name}</p>
                  <p className="text-xs text-gray-300">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-white">${(item.price * item.quantity).toFixed(2)}</p>
              </motion.div>
            ))}
          </div>
          <div className="border-t border-white/10 p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="font-medium text-white">Total:</span>
              <span className="font-bold text-white">${getTotalPrice().toFixed(2)}</span>
            </div>
            <Link href="/cart" onClick={onClose} className="w-full bg-blue-500 text-white py-2 px-4 rounded text-center block hover:bg-blue-600 transition-colors">
              Go to Checkout
            </Link>
          </div>
        </>
      )}
    </motion.div>
  );
};

const AnimatedList: React.FC<AnimatedListProps> = ({
  items = [
    'Item 1',
    'Item 2',
    'Item 3',
    'Item 4',
    'Item 5',
    'Item 6',
    'Item 7',
    'Item 8',
    'Item 9',
    'Item 10',
    'Item 11',
    'Item 12',
    'Item 13',
    'Item 14',
    'Item 15'
  ],
  onItemSelect,
  showGradients = true,
  enableArrowNavigation = true,
  className = '',
  itemClassName = '',
  displayScrollbar = true,
  initialSelectedIndex = -1
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(initialSelectedIndex);
  const [keyboardNav, setKeyboardNav] = useState<boolean>(false);
  const [topGradientOpacity, setTopGradientOpacity] = useState<number>(0);
  const [bottomGradientOpacity, setBottomGradientOpacity] = useState<number>(1);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target as HTMLDivElement;
    setTopGradientOpacity(Math.min(scrollTop / 50, 1));
    const bottomDistance = scrollHeight - (scrollTop + clientHeight);
    setBottomGradientOpacity(scrollHeight <= clientHeight ? 0 : Math.min(bottomDistance / 50, 1));
  };

  useEffect(() => {
    if (!enableArrowNavigation) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
        e.preventDefault();
        setKeyboardNav(true);
        setSelectedIndex(prev => Math.min(prev + 1, items.length - 1));
      } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
        e.preventDefault();
        setKeyboardNav(true);
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        if (selectedIndex >= 0 && selectedIndex < items.length) {
          e.preventDefault();
          if (onItemSelect) {
            onItemSelect(items[selectedIndex], selectedIndex);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, selectedIndex, onItemSelect, enableArrowNavigation]);

  useEffect(() => {
    if (!keyboardNav || selectedIndex < 0 || !listRef.current) return;
    const container = listRef.current;
    const selectedItem = container.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement | null;
    if (selectedItem) {
      const extraMargin = 50;
      const containerScrollTop = container.scrollTop;
      const containerHeight = container.clientHeight;
      const itemTop = selectedItem.offsetTop;
      const itemBottom = itemTop + selectedItem.offsetHeight;
      if (itemTop < containerScrollTop + extraMargin) {
        container.scrollTo({ top: itemTop - extraMargin, behavior: 'smooth' });
      } else if (itemBottom > containerScrollTop + containerHeight - extraMargin) {
        container.scrollTo({
          top: itemBottom - containerHeight + extraMargin,
          behavior: 'smooth'
        });
      }
    }
    setKeyboardNav(false);
  }, [selectedIndex, keyboardNav]);

  return (
    <div className={`relative w-[500px] ${className}`}>
      <div
        ref={listRef}
        className={`max-h-[400px] overflow-y-auto p-4 ${
          displayScrollbar
            ? '[&::-webkit-scrollbar]:w-[8px] [&::-webkit-scrollbar-track]:bg-[#060010] [&::-webkit-scrollbar-thumb]:bg-[#222] [&::-webkit-scrollbar-thumb]:rounded-[4px]'
            : 'scrollbar-hide'
        }`}
        onScroll={handleScroll}
        style={{
          scrollbarWidth: displayScrollbar ? 'thin' : 'none',
          scrollbarColor: '#222 #060010'
        }}
      >
        {items.map((item, index) => (
          <AnimatedItem
            key={index}
            delay={0.1}
            index={index}
            onMouseEnter={() => setSelectedIndex(index)}
            onClick={() => {
              setSelectedIndex(index);
              if (onItemSelect) {
                onItemSelect(item, index);
              }
            }}
          >
            <div className={`p-4 bg-[#111] rounded-lg ${selectedIndex === index ? 'bg-[#222]' : ''} ${itemClassName}`}>
              <p className="text-white m-0">{item}</p>
            </div>
          </AnimatedItem>
        ))}
      </div>
      {showGradients && (
        <>
          <div
            className="absolute top-0 left-0 right-0 h-[50px] bg-gradient-to-b from-[#060010] to-transparent pointer-events-none transition-opacity duration-300 ease"
            style={{ opacity: topGradientOpacity }}
          ></div>
          <div
            className="absolute bottom-0 left-0 right-0 h-[100px] bg-gradient-to-t from-[#060010] to-transparent pointer-events-none transition-opacity duration-300 ease"
            style={{ opacity: bottomGradientOpacity }}
          ></div>
        </>
      )}
    </div>
  );
};
