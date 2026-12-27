import { createContext, useContext } from 'react'
import type { Bag, Product } from './catalog'
type Cart = {
  bag: Bag
  change: (item: Product, step: number) => void
  clear: () => void
  ready: boolean
}
export const CartContext = createContext<Cart | null>(null)
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw Error('Missing cart layout')
  return cart
}
