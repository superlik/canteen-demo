"use client"

import { createContext, useContext, useReducer, ReactNode, useEffect } from "react"
import { useSession } from "next-auth/react"

interface CartItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
  notes?: string
  imageUrl?: string
  categoryName: string
}

interface CartState {
  items: CartItem[]
  childId: string | null
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { menuItemId: string; quantity: number } }
  | { type: "SET_CHILD"; payload: string | null }
  | { type: "CLEAR_CART" }
  | { type: "LOAD_CART"; payload: { items: CartItem[]; childId: string | null } }

const CART_STORAGE_KEY = "canteen-cart"

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingIndex = state.items.findIndex((item) => item.menuItemId === action.payload.menuItemId)
      if (existingIndex >= 0) {
        const newItems = [...state.items]
        newItems[existingIndex].quantity += action.payload.quantity
        return { ...state, items: newItems }
      }
      return { ...state, items: [...state.items, action.payload] }
    }
    case "REMOVE_ITEM":
      return { ...state, items: state.items.filter((item) => item.menuItemId !== action.payload) }
    case "UPDATE_QUANTITY": {
      if (action.payload.quantity <= 0) {
        return { ...state, items: state.items.filter((item) => item.menuItemId !== action.payload.menuItemId) }
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.menuItemId === action.payload.menuItemId ? { ...item, quantity: action.payload.quantity } : item
        ),
      }
    }
    case "SET_CHILD":
      return { ...state, childId: action.payload }
    case "CLEAR_CART":
      return { items: [], childId: null }
    case "LOAD_CART":
      return { ...state, items: action.payload.items, childId: action.payload.childId }
    default:
      return state
  }
}

interface CartContextType {
  state: CartState
  addItem: (item: CartItem) => void
  removeItem: (menuItemId: string) => void
  updateQuantity: (menuItemId: string, quantity: number) => void
  setChild: (childId: string | null) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession()
  const [state, dispatch] = useReducer(cartReducer, { items: [], childId: null })

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(CART_STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          dispatch({ type: "LOAD_CART", payload: parsed })
        }
      } catch (error) {
        console.error("Failed to load cart from localStorage:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state))
    }
  }, [state])

  const addItem = (item: CartItem) => dispatch({ type: "ADD_ITEM", payload: item })
  const removeItem = (menuItemId: string) => dispatch({ type: "REMOVE_ITEM", payload: menuItemId })
  const updateQuantity = (menuItemId: string, quantity: number) => dispatch({ type: "UPDATE_QUANTITY", payload: { menuItemId, quantity } })
  const setChild = (childId: string | null) => dispatch({ type: "SET_CHILD", payload: childId })
  const clearCart = () => dispatch({ type: "CLEAR_CART" })

  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider value={{ state, addItem, removeItem, updateQuantity, setChild, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}