"use client";
import { useState } from "react";

/**
 * Hook for managing delivery-related states
 * Separated from main payment logic for better maintainability
 */
export function useDeliveryStates() {
  const [isDelivery, setIsDelivery] = useState(false);
  const [source, setSource] = useState<string | undefined>();
  const [deliveryBy, setDeliveryBy] = useState<string>("");
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [contactName, setContactName] = useState<string>("");
  const [contactPhone, setContactPhone] = useState<string>("");
  const [note, setNote] = useState<string>("");

  return {
    isDelivery,
    setIsDelivery,
    source,
    setSource,
    deliveryBy,
    setDeliveryBy,
    deliveryAddress,
    setDeliveryAddress,
    contactName,
    setContactName,
    contactPhone,
    setContactPhone,
    note,
    setNote,
  } as const;
}
