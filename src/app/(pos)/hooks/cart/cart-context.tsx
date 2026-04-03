"use client";

import React, { createContext, useContext, useReducer, ReactNode } from "react";
import { PosCartItem, PosCartItemInput } from "@/app/(pos)/types/cart/pos-cart";
import { PROMOTION_TYPES } from "@/app/(pos)/constants/discount";

interface CartState {
  items: PosCartItem[];
  orderDiscount: number;
  voucherId?: string;
}

type CartAction =
  | { type: "ADD_ITEM"; payload: PosCartItemInput }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } }
  | {
      type: "UPDATE_QUANTITY_BY_PRODUCT_CODE";
      payload: { productCode: string; quantity: number; isGift: boolean };
    }
  | {
      type: "APPLY_DISCOUNT_BY_PRODUCT_CODE";
      payload: {
        productCode: string;
        type: "percent" | "fixed";
        value: number;
        minQuantity: number;
      };
    }
  | {
      type: "SET_LINE_DISCOUNT_ID";
      payload: { productCode: string; discountId?: string };
    }
  | { type: "UPDATE_ITEM_DISCOUNT"; payload: { id: string; discount: number } }
  | { type: "SET_ORDER_DISCOUNT"; payload: number }
  | { type: "SET_VOUCHER_ID"; payload?: string }
  | {
      type: "UPDATE_GIFT_QUANTITY";
      payload: { parentId: string; newQuantity: number };
    }
  | {
      type: "RECREATE_GIFT_ITEMS";
      payload: { parentId: string; promotion: any };
    }
  | { type: "CLEAR_CART" };

const DISCOUNT_TYPES = {
  PERCENT: "percent",
  FIXED: "fixed",
} as const;

const calculateDiscountPrice = (
  originalPrice: number,
  discountValue: number,
  discountType: string
): number => {
  return discountType === DISCOUNT_TYPES.PERCENT
    ? originalPrice * (1 - discountValue / 100)
    : originalPrice - discountValue;
};

const applyDiscountToItem = (updatedItem: any, originalItem: any) => {
  const originalPrice = originalItem.originalPrice || originalItem.price;
  const { quantity } = updatedItem;
  const { minQuantity, discountValue, discountType } = originalItem;

  if (quantity < minQuantity) {
    return {
      ...updatedItem,
      price: originalPrice,
      discount: 0,
    };
  }

  const finalPrice = calculateDiscountPrice(
    originalPrice,
    discountValue,
    discountType
  );
  const discountAmount = originalPrice - finalPrice;

  return {
    ...updatedItem,
    price: finalPrice,
    discount: discountAmount,
  };
};

const applyDiscountBySku = (item: any, payload: any) => {
  const originalPrice = item.originalPrice || item.price;
  const { minQuantity, value: discountValue, type: discountType } = payload;
  const quantity = item.quantity;

  const baseItem = {
    ...item,
    originalPrice,
    discountValue,
    discountType,
    minQuantity,
  };

  if (quantity >= minQuantity) {
    const finalPrice = calculateDiscountPrice(
      originalPrice,
      discountValue,
      discountType
    );
    const discountAmount = originalPrice - finalPrice;

    return {
      ...baseItem,
      price: finalPrice,
      discount: discountAmount,
    };
  }

  return {
    ...baseItem,
    price: originalPrice,
    discount: 0,
  };
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find((i) => {
        const sameProduct = i.productCode === action.payload.productCode;
        const sameGiftStatus = i.isGift === action.payload.isGift;

        const currentPromotionId = (action.payload as any).promotionInfo?.id;
        const existingPromotionId = (i as any).promotionInfo?.id;
        const samePromotion = currentPromotionId
          ? currentPromotionId === existingPromotionId
          : !existingPromotionId;

        const currentDiscountId = (action.payload as any).discountId;
        const existingDiscountId = (i as any).discountId;
        const sameDiscount = currentDiscountId
          ? currentDiscountId === existingDiscountId
          : !existingDiscountId;

        return sameProduct && sameGiftStatus && samePromotion && sameDiscount;
      });

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.id === existingItem.id
              ? { ...i, quantity: i.quantity + action.payload.quantity }
              : i
          ),
        };
      } else {
        return {
          ...state,
          items: [
            ...state.items,
            {
              ...action.payload,
              id: action.payload.id || Date.now().toString(),
              discount: action.payload.discount || 0,
            },
          ],
        };
      }
    }
    case "REMOVE_ITEM": {
      const itemToRemove = state.items.find((i) => i.id === action.payload);

      // If removing a BUY_X_GET_Y promotion item, also remove its gift items
      if (
        itemToRemove?.promotionInfo?.promotionType ===
        PROMOTION_TYPES.BUY_X_GET_Y
      ) {
        const giftItemsToRemove = state.items.filter(
          (i) =>
            i.isGift &&
            i.promotionInfo?.id === itemToRemove.promotionInfo?.id &&
            i.promotionInfo?.parentSku === itemToRemove.productCode
        );

        const allIdsToRemove = [
          action.payload,
          ...giftItemsToRemove.map((g) => g.id),
        ];

        return {
          ...state,
          items: state.items.filter((i) => !allIdsToRemove.includes(i.id)),
        };
      }

      // Simply remove the item by its unique ID
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.payload),
      };
    }
    case "UPDATE_QUANTITY":
      if (action.payload.quantity <= 0) {
        const itemToUpdate = state.items.find(
          (i) => i.id === action.payload.id
        );
        // For gift items, keep them even with quantity 0, just update the quantity
        if (itemToUpdate?.isGift) {
          return {
            ...state,
            items: state.items.map((i) =>
              i.id === action.payload.id ? { ...i, quantity: 0 } : i
            ),
          };
        }
        return {
          ...state,
          items: state.items.filter((i) => i.id !== action.payload.id),
        };
      }
      const updatedState = {
        ...state,
        items: state.items.map((i) => {
          if (i.id === action.payload.id) {
            const updatedItem = { ...i, quantity: action.payload.quantity };

            if (
              i.minQuantity &&
              i.discountValue &&
              i.discountType &&
              !i.promotionType
            ) {
              return applyDiscountToItem(updatedItem, i);
            }

            return updatedItem;
          }
          return i;
        }),
      };

      const updatedItem = updatedState.items.find(
        (i) => i.id === action.payload.id
      );
      if (
        updatedItem &&
        updatedItem.promotionInfo?.promotionType === PROMOTION_TYPES.BUY_X_GET_Y
      ) {
        return cartReducer(updatedState, {
          type: "UPDATE_GIFT_QUANTITY",
          payload: {
            parentId: action.payload.id,
            newQuantity: action.payload.quantity,
          },
        });
      }

      return updatedState;
    case "UPDATE_QUANTITY_BY_PRODUCT_CODE":
      return {
        ...state,
        items: state.items.map((i) => {
          const sameProduct = i.productCode === action.payload.productCode;
          const sameGiftStatus = i.isGift === action.payload.isGift;

          const isNormalItem =
            !(i as any).promotionInfo && !(i as any).discountId;
          const shouldUpdate = sameProduct && sameGiftStatus && isNormalItem;

          if (shouldUpdate) {
            const updatedItem = { ...i, quantity: action.payload.quantity };

            if (
              i.minQuantity &&
              i.discountValue &&
              i.discountType &&
              !i.promotionType
            ) {
              return applyDiscountToItem(updatedItem, i);
            }

            return updatedItem;
          }
          return i;
        }),
      };
    case "APPLY_DISCOUNT_BY_PRODUCT_CODE":
      return {
        ...state,
        items: state.items.map((i) => {
          if (i.productCode === action.payload.productCode && !i.isGift) {
            return applyDiscountBySku(i, action.payload);
          }
          return i;
        }),
      };
    case "SET_LINE_DISCOUNT_ID":
      return {
        ...state,
        items: state.items.map((i) => {
          if (i.productCode === action.payload.productCode && !i.isGift) {
            return {
              ...i,
              discountId: action.payload.discountId,
            } as PosCartItem;
          }
          return i;
        }),
      };
    case "UPDATE_ITEM_DISCOUNT":
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload.id
            ? { ...i, discount: action.payload.discount }
            : i
        ),
      };
    case "SET_ORDER_DISCOUNT":
      return {
        ...state,
        orderDiscount: action.payload,
      };
    case "SET_VOUCHER_ID":
      return {
        ...state,
        voucherId: action.payload,
      };
    case "UPDATE_GIFT_QUANTITY":
      const parentItem = state.items.find(
        (parent) => parent.id === action.payload.parentId
      );

      return {
        ...state,
        items: state.items.map((i) => {
          if (i.isGift && (i as any).promotionInfo?.parentSku) {
            if (
              parentItem &&
              parentItem.promotionInfo?.id === (i as any).promotionInfo?.id
            ) {
              const requiredQuantity =
                parentItem.promotionInfo?.requiredQuantity || 0;
              const benefitValue = parentItem.promotionInfo?.benefitValue || 0;
              const cycles = Math.floor(
                action.payload.newQuantity / requiredQuantity
              );
              const newGiftQuantity = cycles * benefitValue;
              return {
                ...i,
                quantity: newGiftQuantity,
              };
            }
          }
          return i;
        }),
      };
    case "CLEAR_CART":
      return {
        items: [],
        orderDiscount: 0,
        voucherId: undefined,
      };
    default:
      return state;
  }
};

interface CartContextType {
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    orderDiscount: 0,
    voucherId: undefined,
  });

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};

export const usePosCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("usePosCart must be used within a CartProvider");
  }
  return context;
};
