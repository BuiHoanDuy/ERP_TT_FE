"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Search, Plus, Package, Info, Settings, Truck } from "lucide-react";

import {
  useGetCustomersQuery,
  useGetCustomerSummaryQuery,
} from "@/store/features/customer/customerApi";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { useGetProductsQuery } from "@/store/features/product/productApi";
import {
  useGetEmployeesQuery,
  useCheckEmployeeByUserIdQuery,
} from "@/store/features/employees/employeeApi";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import { useCreateOrderMutation } from "@/store/features/order/orderApi";
import {
  AdditionalInfoSidebar,
  CustomerDetailsPanel,
  CustomerPicker,
} from "@/features/sale/create-order/components/customers";
import HeaderBar from "@/features/sale/create-order/components/header-bar";
import ProductSearchInputPopover from "@/features/sale/create-order/components/product-search-input-popover";
import OrderItemsTable, {
  OrderNoteCard,
} from "@/features/sale/create-order/components/orders";
import RightActionsCard from "@/features/sale/create-order/components/right-actions-card";
import { ShippingBatchCard } from "@/features/sale/create-order/components/shipping";
import {
  PaymentsTable,
  PaymentSummaryStrip,
} from "@/features/sale/create-order/components/payments";
import AddCustomerModal from "@/components/modals/add-customer-modal";
import InventoryCheckModal from "@/components/modals/inventory-check-modal";
import QuickAddProductModal from "@/components/modals/quick-add-product-modal";
import {
  ProductSearchModal,
  QuickSelectModal,
  VoucherModal,
  LoyaltyPointsModal,
} from "@/features/sale/create-order/components/modals";
import { toast } from "sonner";
import { useGetMainDepartmentsQuery } from "@/store/features/department/departmentApi";
import { useAuthStore } from "@/hooks/useAuth";

const CreateOrderPage: React.FC = () => {
  const router = useRouter();
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [addCustomerModalOpen, setAddCustomerModalOpen] = useState(false);
  const [inventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [quickAddProductModalOpen, setQuickAddProductModalOpen] =
    useState(false);
  const [productSearchModalOpen, setProductSearchModalOpen] = useState(false);
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [loyaltyPointsModalOpen, setLoyaltyPointsModalOpen] = useState(false);
  const [quickSelectOpen, setQuickSelectOpen] = useState(false);
  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Discount related state
  const [appliedVoucher, setAppliedVoucher] = useState<any | null>(null);
  const [usedPoints, setUsedPoints] = useState<number>(0);
  const [voucherDiscount, setVoucherDiscount] = useState<number>(0);
  const [pointsDiscount, setPointsDiscount] = useState<number>(0);
  const [quickSelectMap, setQuickSelectMap] = useState<
    Record<string, { checked: boolean; qty: number }>
  >({});
  const [splitLines, setSplitLines] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [contactForm, setContactForm] = useState({
    phoneNumber: "",
    email: "",
    address: "",
  });
  const [companyForm, setCompanyForm] = useState({
    company: "",
    position: "",
    companyAddress: "",
  });
  const { user } = useAuthStore();
  const { data: employeeCheckRes } = useCheckEmployeeByUserIdQuery(
    user?.id || "",
    { skip: !user?.id }
  );

  const toLocalNoon = (date?: Date) =>
    date
      ? new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          12,
          0,
          0,
          0
        )
      : undefined;

  const getEffectivePrice = (p: any): number | null => {
    const price =
      p?.promotionalPrice ??
      p?.unitPriceAT ??
      p?.unitPriceBT ??
      p?.price ??
      null;
    return price === null || price === undefined ? null : Number(price);
  };
  const isPricedProduct = (p: any): boolean => getEffectivePrice(p) !== null;

  const startEditContact = () => {
    if (!selectedCustomer) return;
    setContactForm({
      phoneNumber: selectedCustomer.phoneNumber || selectedCustomer.phone || "",
      email: selectedCustomer.email || "",
      address: selectedCustomer.address || "",
    });
    setIsEditingContact(true);
  };

  const startEditCompany = () => {
    if (!selectedCustomer) return;
    setCompanyForm({
      company: selectedCustomer.company || "",
      position: selectedCustomer.position || "",
      companyAddress: selectedCustomer.companyAddress || "",
    });
    setIsEditingCompany(true);
  };

  const saveEditContact = () => {
    if (!selectedCustomer) return;
    setSelectedCustomer({
      ...selectedCustomer,
      phoneNumber: contactForm.phoneNumber,
      phone: contactForm.phoneNumber,
      email: contactForm.email,
      address: contactForm.address,
    });
    setIsEditingContact(false);
  };

  const saveEditCompany = () => {
    if (!selectedCustomer) return;
    setSelectedCustomer({
      ...selectedCustomer,
      company: companyForm.company,
      position: companyForm.position,
      companyAddress: companyForm.companyAddress,
    });
    setIsEditingCompany(false);
  };

  const cancelEditContact = () => {
    setIsEditingContact(false);
  };

  const cancelEditCompany = () => {
    setIsEditingCompany(false);
  };

  type ShippingBatch = {
    method: string;
    partner: string;
    fee: string | number;
    note: string;
    quantities: Record<string, number>;
    recipientName?: string;
    recipientPhone?: string;
    recipientAddress?: string;
  };
  const [shippingBatches, setShippingBatches] = useState<ShippingBatch[]>([
    {
      method: "LOG_PICKUP",
      partner: "",
      fee: 0,
      note: "",
      quantities: {},
      recipientName: "",
      recipientPhone: "",
      recipientAddress: "",
    },
  ]);
  const updateBatch = (index: number, patch: Partial<ShippingBatch>) => {
    setShippingBatches((prev) =>
      prev.map((b, i) => (i === index ? { ...b, ...patch } : b))
    );
  };

  const handleResetShipping = (index: number) => {
    updateBatch(index, {
      method: "LOG_PICKUP",
      partner: "",
      fee: 0,
      note: "",
      quantities: {},
    });
  };

  const handleAddShippingBatch = () => {
    setShippingBatches((prev) => [
      ...prev,
      {
        method: "LOG_PICKUP",
        partner: "",
        fee: 0,
        note: "",
        quantities: {},
        recipientName: "",
        recipientPhone: "",
        recipientAddress: "",
      },
    ]);
  };

  const handleDeleteShippingBatch = (index: number) => {
    setShippingBatches((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)
    );
  };

  // Handlers for modal components
  const addOrIncrementProduct = (product: any, quantity: number = 1) => {
    if (!isPricedProduct(product)) {
      toast.error("Sản phẩm chưa có giá. Vui lòng cập nhật giá trước khi bán.");
      return;
    }

    // Determine allocation key and update product list
    let allocationKey = "";
    const nowGeneratedKey = `${product.id}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    if (!splitLines) {
      const existingIndex = selectedProducts.findIndex(
        (p: any) => p.id === product.id
      );
      if (existingIndex >= 0) {
        const existing = selectedProducts[existingIndex];
        // Prefer using the key already present in any batch; fallback to lineKey or id
        const preferLineKey = Boolean(
          existing.lineKey &&
            shippingBatches.some(
              (b) => Number(b.quantities?.[existing.lineKey] || 0) > 0
            )
        );
        allocationKey = preferLineKey
          ? existing.lineKey
          : existing.lineKey || existing.id || product.id;

        setSelectedProducts((prev) =>
          prev.map((p, i) =>
            i === existingIndex
              ? {
                  ...p,
                  quantity: Math.max((p as any).quantity || 1, 1) + quantity,
                }
              : p
          )
        );
      } else {
        allocationKey = nowGeneratedKey;
        setSelectedProducts((prev) => [
          ...prev,
          { ...product, quantity, lineKey: nowGeneratedKey },
        ]);
      }
    } else {
      // split lines always create a new line
      allocationKey = nowGeneratedKey;
      setSelectedProducts((prev) => [
        ...prev,
        { ...product, quantity, lineKey: nowGeneratedKey },
      ]);
    }

    // Auto-allocate added quantity to the first shipping batch
    setShippingBatches((prev) => {
      if (prev.length === 0) return prev;
      const first = prev[0];
      const current = Number(first.quantities?.[allocationKey] || 0);
      const updatedFirst = {
        ...first,
        quantities: {
          ...first.quantities,
          [allocationKey]: current + quantity,
        },
      };
      return [updatedFirst, ...prev.slice(1)];
    });
  };

  const handleSelectProductFromSearch = (product: any) => {
    if (!isPricedProduct(product)) {
      toast.error("Sản phẩm chưa có giá. Vui lòng chọn sản phẩm khác.");
      return;
    }
    addOrIncrementProduct(product, 1);
    setProductSearchModalOpen(false);
  };

  const handleQuickSelectChange = (
    productId: string,
    patch: { checked?: boolean; qty?: number }
  ) => {
    setQuickSelectMap((prev) => ({
      ...prev,
      [productId]: {
        checked: patch.checked ?? prev[productId]?.checked ?? false,
        qty: patch.qty ?? prev[productId]?.qty ?? 1,
      },
    }));
  };

  // Subtotal for voucher calculations (using promotionalPrice when available)
  const orderSubtotal = useMemo(() => {
    return selectedProducts.reduce((sum, p: any) => {
      const price = (p.promotionalPrice ??
        p.unitPriceAT ??
        p.unitPriceBT ??
        0) as number;
      const qty = (p.quantity ?? 1) as number;
      return sum + price * qty;
    }, 0);
  }, [selectedProducts]);

  const handleApplyVoucher = (voucher: any | null) => {
    // Validate voucher eligibility
    if (voucher) {
      const minOrder = Number(voucher.minOrderValue || 0);
      const isEligible =
        orderSubtotal >= minOrder && Number(voucher.discountValue || 0) > 0;
      if (!isEligible) {
        toast.error(
          `Voucher không hợp lệ. Đơn tối thiểu ${minOrder.toLocaleString()}đ, đơn hiện tại ${orderSubtotal.toLocaleString()}đ`
        );
        return;
      }
    }
    setAppliedVoucher(voucher);
    const vd = calculateVoucherDiscount(voucher, orderSubtotal);
    setVoucherDiscount(vd);
    setVoucherModalOpen(false);
  };

  const handleResetLoyaltyPoints = () => {
    setUsedPoints(0);
    setPointsDiscount(0);
    setLoyaltyPointsModalOpen(false);
  };

  const handleUsePoints = (points: number) => {
    setUsedPoints(points);
    // Calculate discount from points (1 point = 1000 VND)
    setPointsDiscount(points * 1000);
  };

  // React to product or voucher changes and recompute discount
  useEffect(() => {
    const vd = calculateVoucherDiscount(appliedVoucher, orderSubtotal);
    setVoucherDiscount(vd);
  }, [appliedVoucher, orderSubtotal]);

  // General handlers used across components
  const handleAddProduct = (product: any) => {
    addOrIncrementProduct(product, 1);
  };

  const handleChangeItemQuantity = (index: number, qty: number) => {
    const newProducts: any[] = [...selectedProducts];
    const clampedQty = Number(qty) > 0 ? Number(qty) : 1;
    newProducts[index].quantity = clampedQty;
    setSelectedProducts(newProducts);

    // Sync existing allocations in shipping batches so total allocated does not exceed new qty
    const changedProduct = newProducts[index];
    const productId: string = changedProduct.id;
    const lineKey: string | undefined = changedProduct.lineKey;

    // Calculate current total allocated for this product (consider both possible keys)
    const currentAllocatedTotal = shippingBatches.reduce((total, batch) => {
      const byId = Number(batch.quantities?.[productId] || 0);
      const byLine = lineKey ? Number(batch.quantities?.[lineKey] || 0) : 0;
      return total + byId + byLine;
    }, 0);

    if (currentAllocatedTotal > clampedQty) {
      // Reduce allocations across batches until sum equals new qty
      const needToReduce = currentAllocatedTotal - clampedQty;
      let remainingToReduce = needToReduce;
      setShippingBatches((prev) =>
        prev.map((batch) => {
          if (remainingToReduce <= 0) return batch;
          const qId = Number(batch.quantities?.[productId] || 0);
          const qLine = lineKey ? Number(batch.quantities?.[lineKey] || 0) : 0;

          let reduceFromId = 0;
          let reduceFromLine = 0;

          if (qLine > 0) {
            reduceFromLine = Math.min(qLine, remainingToReduce);
            remainingToReduce -= reduceFromLine;
          }
          if (remainingToReduce > 0 && qId > 0) {
            reduceFromId = Math.min(qId, remainingToReduce);
            remainingToReduce -= reduceFromId;
          }

          if (reduceFromId === 0 && reduceFromLine === 0) return batch;

          return {
            ...batch,
            quantities: {
              ...batch.quantities,
              ...(reduceFromId ? { [productId]: qId - reduceFromId } : {}),
              ...(lineKey && reduceFromLine
                ? { [lineKey]: qLine - reduceFromLine }
                : {}),
            },
          } as typeof batch;
        })
      );
    } else if (currentAllocatedTotal < clampedQty) {
      // Increase allocations to match new qty by adding delta to an existing batch (or first batch)
      const needToAdd = clampedQty - currentAllocatedTotal;
      setShippingBatches((prev) => {
        if (prev.length === 0) return prev;
        // Prefer using the key already present in any batch
        const preferLineKey = Boolean(
          lineKey && prev.some((b) => Number(b.quantities?.[lineKey] || 0) > 0)
        );
        const keyUsed = preferLineKey ? lineKey! : productId;
        let targetIndex = prev.findIndex(
          (b) => Number(b.quantities?.[keyUsed] || 0) > 0
        );
        if (targetIndex === -1) targetIndex = 0;
        return prev.map((b, i) => {
          if (i !== targetIndex) return b;
          const current = Number(b.quantities?.[keyUsed] || 0);
          return {
            ...b,
            quantities: {
              ...b.quantities,
              [keyUsed]: current + needToAdd,
            },
          } as typeof b;
        });
      });
    }
  };

  const handleRemoveItem = (index: number) => {
    // Always remove the specific row. If you want to reduce quantity, use the quantity input.
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  // Handler for adding products to specific shipping batches
  const handleAddProductToBatch = (
    batchIndex: number,
    productId: string,
    quantity: number
  ) => {
    setShippingBatches((prev) =>
      prev.map((batch, i) => {
        if (i === batchIndex) {
          return {
            ...batch,
            quantities: {
              ...batch.quantities,
              [productId]: quantity,
            },
          };
        }
        return batch;
      })
    );
  };

  // Handler for removing products from shipping batches - also remove from main order if quantity becomes 0
  const handleRemoveProductFromBatch = (
    batchIndex: number,
    productId: string
  ) => {
    setShippingBatches((prev) =>
      prev.map((batch, i) => {
        if (i === batchIndex) {
          const newQuantities = { ...batch.quantities };
          delete newQuantities[productId];
          return { ...batch, quantities: newQuantities };
        }
        return batch;
      })
    );

    // Check if this product is no longer in any shipping batch
    const isProductInAnyBatch = shippingBatches.some((batch, i) => {
      if (i === batchIndex) return false; // Skip current batch since we're removing from it
      return batch.quantities[productId] && batch.quantities[productId] > 0;
    });

    // If product is not in any batch, remove it from main order
    if (!isProductInAnyBatch) {
      setSelectedProducts((prev) => prev.filter((p) => p.id !== productId));
    }
  };

  // Handler for updating product quantity in shipping batch - sync with main order
  const handleUpdateProductQuantityInBatch = (
    batchIndex: number,
    productId: string,
    quantity: number
  ) => {
    setShippingBatches((prev) =>
      prev.map((batch, i) => {
        if (i === batchIndex) {
          return {
            ...batch,
            quantities: {
              ...batch.quantities,
              [productId]: quantity,
            },
          };
        }
        return batch;
      })
    );

    // Update the main product list quantity to match the total allocated quantity
    const totalAllocatedQuantity = shippingBatches.reduce((total, batch, i) => {
      if (i === batchIndex) {
        return total + quantity; // Use new quantity for current batch
      }
      return total + (batch.quantities[productId] || 0);
    }, 0);

    setSelectedProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          return { ...p, quantity: totalAllocatedQuantity };
        }
        return p;
      })
    );
  };

  const handleSelectCustomer = (c: any) => {
    setSelectedCustomer(c);
    setCustomerPickerOpen(false);
  };

  const handlePickCustomerFromList = (customer: any) => {
    setSelectedCustomer(customer);
    setCustomerModalOpen(false);
  };

  const handleAddProductAndCloseProductModal = (product: any) => {
    handleAddProduct(product);
    setProductModalOpen(false);
  };

  type PaymentRow = {
    id: string;
    method?: string;
    amount?: number;
    cashier?: string;
    date?: Date | undefined;
    status?: "pending" | "confirmed";
    isEditing?: boolean;
    txnId?: string;
    bank?: string;
    transferNote?: string;
    updatedBy?: string;
  };
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [seller, setSeller] = useState<string>("");
  const [source, setSource] = useState<string>("");
  const [branchId, setBranchId] = useState<string>("");
  const [deliveryAppointmentTime, setDeliveryAppointmentTime] = useState<
    Date | undefined
  >(new Date());
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false);

  const [customerInput, setCustomerInput] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productInput, setProductInput] = useState("");
  const [sellersOptions, setSellersOptions] = useState<any[]>([]);
  const { data: customers } = useGetCustomersQuery({
    pageNum: 1,
    pageSize: 10,
    search: customerSearch,
  });
  const { data: products } = useGetProductsQuery({
    pageNum: 1,
    pageSize: 10,
    search: productSearch,
  });
  const { data: employeesRes } = useGetEmployeesQuery({ getAll: true });
  const { data: saleChannelTypesRes } = useGetCodesbyTypeQuery({
    type: "saleChannelType",
  });

  // Fetch customer summary once a customer is selected
  const { data: customerSummaryRes } = useGetCustomerSummaryQuery(
    selectedCustomer?.id as string,
    { skip: !selectedCustomer?.id }
  );

  // Product list should come from API; this is a minimal placeholder fetched later

  // Transform API data for source options
  const sourceOptions = useMemo(() => {
    if (!saleChannelTypesRes?.data) {
      return [
        { value: "online", label: "Online" },
        { value: "offline", label: "Offline" },
      ];
    }
    return saleChannelTypesRes.data.map((item: any) => ({
      value: item.Code,
      label: item.Value,
    }));
  }, [saleChannelTypesRes?.data]);

  // Vouchers are now sourced from selectedCustomer.vouchers

  // Calculate promotion discount from promotionalPrice on items
  const promotionDiscount = useMemo(() => {
    return selectedProducts.reduce((sum, p: any) => {
      const original = (p.unitPriceAT ?? p.unitPriceBT ?? 0) as number;
      const promo = (p.promotionalPrice ?? original) as number;
      const qty = (p.quantity ?? 1) as number;
      const diff = Math.max(original - promo, 0);
      return sum + diff * qty;
    }, 0);
  }, [selectedProducts]);

  // Helper: compute voucher discount based on schema (function declaration for hoisting)
  function calculateVoucherDiscount(
    voucher: any | null,
    subtotalValue: number
  ) {
    if (!voucher) return 0;
    const minOrder = Number(voucher.minOrderValue ?? 0);
    if (subtotalValue < minOrder) return 0;

    const type = String(voucher.discountType || "").toUpperCase();
    const value = Number(voucher.discountValue || 0);
    if (value <= 0) return 0;

    if (type === "FIXED_AMOUNT") {
      return Math.min(value, subtotalValue);
    }
    if (type === "PERCENTAGE") {
      return Math.floor((subtotalValue * value) / 100);
    }
    return 0;
  }

  const calculateTotal = useMemo(() => {
    return selectedProducts.reduce(
      (sum, product) =>
        sum +
        (product.unitPriceAT || product.unitPriceBT || 0) * product.quantity,
      0
    );
  }, [selectedProducts]);

  const calculateVAT = useMemo(() => {
    return selectedProducts.reduce((sum, product) => {
      const price = product.unitPriceAT || product.unitPriceBT || 0;
      const qty = product.quantity || 1;
      const subtotal = price * qty;
      const taxRate = product.taxRate || 0;
      const taxAmount = (subtotal * taxRate) / 100;
      return sum + taxAmount;
    }, 0);
  }, [selectedProducts]);

  const calculateFinalTotal = useMemo(() => {
    const subtotal = calculateTotal;
    const tax = calculateVAT;
    const totalWithTax = subtotal + tax;
    const totalDiscounts = promotionDiscount + voucherDiscount + pointsDiscount;
    return Math.max(totalWithTax - totalDiscounts, 0);
  }, [
    calculateTotal,
    calculateVAT,
    promotionDiscount,
    voucherDiscount,
    pointsDiscount,
  ]);

  // Round to whole VND to avoid fractional remainders
  const calculateFinalTotalRounded = useMemo(() => {
    return Math.round(calculateFinalTotal);
  }, [calculateFinalTotal]);

  const totalPaid = useMemo(() => {
    return payments
      .filter((p) => (p.status ?? "pending") === "confirmed")
      .reduce((s, p) => s + (p.amount || 0), 0);
  }, [payments]);

  const remainingAmount = useMemo(() => {
    return Math.max(calculateFinalTotalRounded - totalPaid, 0);
  }, [calculateFinalTotalRounded, totalPaid]);

  // Shipping allocation stats: compute assigned quantities and remaining quantities per line
  const allocationStats = useMemo(() => {
    // Normalize quantities keyed by either lineKey or id back to product id
    const keyToId: Record<string, string> = {};
    for (const p of selectedProducts) {
      keyToId[p.id] = p.id;
      if (p.lineKey) keyToId[p.lineKey] = p.id;
    }

    const assignedById: Record<string, number> = {};
    for (const batch of shippingBatches) {
      Object.entries(batch.quantities || {}).forEach(([key, qty]) => {
        const canonicalId = keyToId[key] || key;
        const n = Number(qty) || 0;
        assignedById[canonicalId] = (assignedById[canonicalId] || 0) + n;
      });
    }
    let totalAssigned = 0;
    let totalRemaining = 0;
    for (const p of selectedProducts) {
      const required = Number(p.quantity || 0);
      const assigned = Number(assignedById[p.id] || 0);
      totalAssigned += Math.min(assigned, required);
      const remaining = Math.max(required - assigned, 0);
      totalRemaining += remaining;
    }
    return { totalAssigned, totalRemaining };
  }, [shippingBatches, selectedProducts]);

  const handleCreateOrder = async () => {
    // Require products allocated to at least one shipping batch and no remaining quantities
    const hasProductsInOrder = selectedProducts.length > 0;
    if (hasProductsInOrder && allocationStats.totalAssigned === 0) {
      toast.error(
        "Vui lòng phân bổ sản phẩm vào ít nhất một 'Đợt giao' trong mục Thông tin vận chuyển"
      );
      return;
    }
    if (hasProductsInOrder && allocationStats.totalRemaining > 0) {
      toast.error(
        "Vẫn còn sản phẩm chưa phân bổ hết số lượng. Vui lòng hoàn tất phân bổ trước khi tạo đơn hàng"
      );
      return;
    }

    // Require seller selection before creating order
    if (!seller) {
      toast.error(
        "Vui lòng chọn Nhân viên ở mục 'Bán bởi' trước khi tạo đơn hàng"
      );
      return;
    }

    // Require branch selection
    if (!branchId) {
      toast.error(
        "Vui lòng chọn 'Chi nhánh' ở mục 'Bán tại' trước khi tạo đơn hàng"
      );
      return;
    }

    // Require at least one payment installment
    if ((payments?.length ?? 0) === 0) {
      toast.error(
        "Vui lòng thêm ít nhất một đợt thanh toán trong mục Quá trình thanh toán"
      );
      return;
    }

    // Validate each payment installment has required fields
    const firstInvalid = payments.findIndex((p) => {
      const hasMethod = Boolean(p.method);
      const hasAmount = typeof p.amount === "number" && (p.amount ?? 0) > 0;
      const hasCashier = Boolean(p.cashier);
      const hasDate = Boolean(p.date);
      const hasStatus = Boolean(p.status);
      return !(hasMethod && hasAmount && hasCashier && hasDate && hasStatus);
    });
    if (firstInvalid !== -1) {
      const installmentNo = firstInvalid + 1;
      toast.error(
        `Đợt thanh toán ${installmentNo} chưa đủ thông tin. Vui lòng chọn phương thức, số tiền, thu ngân, ngày và trạng thái.`
      );
      // open that row for editing
      setPayments((prev) =>
        prev.map((r, i) => ({
          ...r,
          isEditing: i === firstInvalid ? true : r.isEditing,
        }))
      );
      return;
    }
    const freightTotal = shippingBatches.reduce(
      (s, b) => s + (Number(b.fee) || 0),
      0
    );
    // paymentType should reflect selected method (CASH, CARD, ACB, VCB, MB...)

    const compact = (obj: any) =>
      Object.fromEntries(
        Object.entries(obj).filter(
          ([, v]) => v !== undefined && v !== null && v !== ""
        )
      );

    const payload = {
      customer: selectedCustomer,
      seller,
      source,
      ...(deliveryAppointmentTime
        ? { deliveryAppointmentTime: toLocalNoon(deliveryAppointmentTime) }
        : {}),
      splitLines,
      note: orderNote,
      branchId,
      freight: freightTotal,
      items: selectedProducts.map((p: any) => {
        const derivedBT =
          p.unitPriceBT ??
          (p.unitPriceAT != null && p.taxRate != null
            ? Math.round(Number(p.unitPriceAT) / (1 + Number(p.taxRate) / 100))
            : undefined);
        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          uom: p.uom ?? p.unit ?? undefined,
          quantity: p.quantity ?? 1,
          unitPriceAT: p.unitPriceAT,
          unitPriceBT: derivedBT,
          promotionalPrice: p.promotionalPrice,
          taxRate: p.taxRate,
          // keep priceBT for backward-compat
          priceBT: derivedBT,
        };
      }),
      discounts: {
        promotionDiscount,
        voucher: appliedVoucher,
        voucherDiscount,
        usedPoints,
        pointsDiscount,
      },
      totals: {
        subtotal: calculateTotal,
        tax: calculateVAT,
        totalBeforeDiscount: calculateTotal + calculateVAT,
        totalDiscounts: promotionDiscount + voucherDiscount + pointsDiscount,
        finalTotal: calculateFinalTotalRounded,
        paid: totalPaid,
        remaining: remainingAmount,
      },
      shippingBatches: shippingBatches.map((b) => {
        // Normalize quantities keys from lineKey to product ID
        const normalizedQuantities: Record<string, number> = {};
        const keyToId: Record<string, string> = {};

        // Build mapping from lineKey to product ID
        for (const p of selectedProducts) {
          keyToId[p.id] = p.id;
          if (p.lineKey) keyToId[p.lineKey] = p.id;
        }

        // Convert quantities to use product IDs as keys
        Object.entries(b.quantities || {}).forEach(([key, qty]) => {
          const productId = keyToId[key] || key;
          normalizedQuantities[productId] =
            (normalizedQuantities[productId] || 0) + (Number(qty) || 0);
        });
        // Build array form for API
        const normalizedList = Object.entries(normalizedQuantities).map(
          ([productId, qty]) => ({
            productId,
            quantity: qty as number,
          })
        );

        return compact({
          method: b.method,
          fee: b.fee,
          note: b.note,
          quantities: normalizedList,
          recipientName: b.recipientName,
          recipientPhone: b.recipientPhone,
          recipientAddress: b.recipientAddress,
          deliveryTime: toLocalNoon(deliveryAppointmentTime),
          isInternal: b.method === "LOG_INT",
          ...(b.partner ? { deliveryServiceId: b.partner } : {}),
        });
      }),
      payments: payments.map((p) =>
        compact({
          method: p.method,
          amount: p.amount,
          cashier: p.cashier,
          date: p.date,
          status: p.status,
          txnId: p.txnId,
          bank: p.bank,
          transferNote: p.transferNote,
          updatedBy: p.updatedBy,
        })
      ),
    };
    try {
      await createOrder(payload).unwrap();
      toast.success("Tạo đơn hàng thành công");
      // Navigate to order list after successful creation
      router.push("/sale/order-management/order-list");
    } catch (err: any) {
      console.error("[CreateOrder] Failed", err);
      toast.error(err?.data?.message || "Tạo đơn hàng thất bại");
    }
  };

  // Run validations first, then show confirmation dialog
  const handleOpenConfirm = () => {
    // Duplicate of the key validations to avoid opening when invalid
    const hasProductsInOrder = selectedProducts.length > 0;
    // Normalize keys to product id for validation as well
    const keyToId: Record<string, string> = {};
    for (const p of selectedProducts) {
      keyToId[p.id] = p.id;
      if (p.lineKey) keyToId[p.lineKey] = p.id;
    }
    const assignedById: Record<string, number> = {};
    for (const batch of shippingBatches) {
      Object.entries(batch.quantities || {}).forEach(([key, qty]) => {
        const canonicalId = keyToId[key] || key;
        const n = Number(qty) || 0;
        assignedById[canonicalId] = (assignedById[canonicalId] || 0) + n;
      });
    }
    let totalAssigned = 0;
    let totalRemaining = 0;
    for (const p of selectedProducts) {
      const required = Number(p.quantity || 0);
      const assigned = Number(assignedById[p.id] || 0);
      totalAssigned += Math.min(assigned, required);
      totalRemaining += Math.max(required - assigned, 0);
    }

    if (hasProductsInOrder && totalAssigned === 0) {
      toast.error(
        "Vui lòng phân bổ sản phẩm vào ít nhất một 'Đợt giao' trong mục Thông tin vận chuyển"
      );
      return;
    }
    if (hasProductsInOrder && totalRemaining > 0) {
      toast.error(
        "Vẫn còn sản phẩm chưa phân bổ hết số lượng. Vui lòng hoàn tất phân bổ trước khi tạo đơn hàng"
      );
      return;
    }
    if (!seller) {
      toast.error(
        "Vui lòng chọn Nhân viên ở mục 'Bán bởi' trước khi tạo đơn hàng"
      );
      return;
    }
    if (!branchId) {
      toast.error(
        "Vui lòng chọn 'Chi nhánh' ở mục 'Bán tại' trước khi tạo đơn hàng"
      );
      return;
    }
    if ((payments?.length ?? 0) === 0) {
      toast.error(
        "Vui lòng thêm ít nhất một đợt thanh toán trong mục Quá trình thanh toán"
      );
      return;
    }

    // Passed basic checks → show confirm dialog
    setConfirmOpen(true);
  };

  const addPaymentRow = () => {
    if (remainingAmount <= 0) return;
    setPayments((prev) => [
      ...prev,
      {
        id: `p${prev.length + 1}`,
        method: undefined,
        amount: undefined,
        cashier: seller || (sellersOptions?.[0]?.value as string) || undefined,
        date: new Date(),
        status: "pending",
        isEditing: true,
      },
    ]);
  };

  const updatePaymentRow = (id: string, patch: Partial<PaymentRow>) => {
    setPayments((prev) => {
      const updatedPayments = prev.map((r) =>
        r.id === id ? { ...r, ...patch } : r
      );

      // Validate that total payment amount doesn't exceed order total
      if (patch.amount !== undefined) {
        const totalPaidAmount = updatedPayments.reduce((sum, payment) => {
          return sum + (payment.amount || 0);
        }, 0);

        if (totalPaidAmount > calculateFinalTotalRounded) {
          toast.error(
            `Tổng số tiền thanh toán (${totalPaidAmount.toLocaleString()}đ) không được vượt quá tổng đơn hàng (${calculateFinalTotalRounded.toLocaleString()}đ)`
          );
          return prev; // Return previous state without changes
        }
      }

      return updatedPayments;
    });
  };

  const removePaymentRow = (id: string) => {
    setPayments((prev) => prev.filter((r) => r.id !== id));
  };

  const toggleEditPaymentRow = (id: string, editing: boolean) => {
    setPayments((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isEditing: editing } : r))
    );
  };
  const debouncedUpdateSearch = useDebouncedCallback((value: string) => {
    setCustomerSearch(value.trim());
  }, 1000);
  const onCustomerInputChange = (value: string) => {
    setCustomerInput(value);
    debouncedUpdateSearch(value);
  };

  const debouncedUpdateProductSearch = useDebouncedCallback((value: string) => {
    setProductSearch(value.trim());
  }, 1000);
  const handleProductInputChange = (value: string) => {
    setProductInput(value);
    debouncedUpdateProductSearch(value);
  };

  useEffect(() => {
    const baseOptions =
      employeesRes?.data?.map((e: any) => ({
        key: e.id,
        value: e.id,
        label: e.fullName || e.userName || e.employeeCode || "Unnamed",
      })) || [];

    let ensuredOptions = baseOptions;

    const empData: any | undefined = employeeCheckRes?.data;
    if (empData?.isEmployee && empData?.id) {
      const exists = ensuredOptions.some((o) => o.value === empData.id);
      if (!exists) {
        ensuredOptions = [
          ...ensuredOptions,
          {
            key: empData.id,
            value: empData.id,
            label:
              empData.fullName ||
              empData.userName ||
              empData.employeeCode ||
              "Unnamed",
          },
        ];
      }
    } else if (user?.id) {
      const exists = ensuredOptions.some((o) => o.value === user.id);
      if (!exists) {
        ensuredOptions = [
          ...ensuredOptions,
          {
            key: user.id,
            value: user.id,
            label:
              (user as any).fullName ||
              (user as any).userName ||
              (user as any).email ||
              "Current user",
          },
        ];
      }
    }

    setSellersOptions(ensuredOptions);
  }, [employeesRes, employeeCheckRes?.data, user?.id]);

  // Set default source when API data is loaded
  useEffect(() => {
    if (saleChannelTypesRes?.data && !source) {
      // Set the first available source as default, or "WEBSITE" if available
      const websiteSource = saleChannelTypesRes.data.find(
        (item: any) => item.Code === "WEBSITE"
      );
      const defaultSource = websiteSource || saleChannelTypesRes.data[0];
      if (defaultSource) {
        setSource(defaultSource.Code);
      }
    }
  }, [saleChannelTypesRes?.data, source]);

  // Merge summary data (name, rank, loyalty points, contact) into selectedCustomer for display
  useEffect(() => {
    const summary = customerSummaryRes?.data;
    if (!summary?.customer) return;
    setSelectedCustomer((prev: any) => ({
      ...(prev || {}),
      ...summary.customer,
      // normalize phone field naming used elsewhere
      phone: summary.customer.phoneNumber ?? (prev?.phone || prev?.phoneNumber),
      vouchers: summary.vouchers,
      loyaltyPoints: summary.loyaltyPoints
        ? summary.loyaltyPoints.totalPoints
        : prev?.loyaltyPoints,
      company: summary.organization?.name ?? prev?.company,
      address: summary.customer.address ?? prev?.address,
      companyAddress: summary.organization?.address ?? prev?.companyAddress,
      position: summary.organization?.customerPosition ?? prev?.position,
    }));
  }, [customerSummaryRes]);

  // Auto-update cashier in payment rows when seller changes
  useEffect(() => {
    if (seller && payments.length > 0) {
      setPayments((prev) =>
        prev.map((payment) => ({
          ...payment,
          cashier: seller,
        }))
      );
    }
  }, [seller, payments.length]);

  // Fetch main departments to resolve branch name for confirmation modal
  const { data: mainDepartmentsRes } = useGetMainDepartmentsQuery();
  const branchName = useMemo(() => {
    const list = mainDepartmentsRes?.data || [];
    return list.find((d: any) => d.id === branchId)?.name;
  }, [branchId, mainDepartmentsRes?.data]);

  // Set default branch to "Phú Lợi" when departments are loaded
  useEffect(() => {
    if (mainDepartmentsRes?.data && !branchId) {
      // Find "Phú Lợi" branch or set the first available branch as default
      const phuLoiBranch = mainDepartmentsRes.data.find(
        (dept: any) => dept.code === "PL"
      );
      const defaultBranch = phuLoiBranch || mainDepartmentsRes.data[0];
      if (defaultBranch) {
        setBranchId(defaultBranch.id);
      }
    }
  }, [mainDepartmentsRes?.data, branchId]);

  useEffect(() => {
    if (employeeCheckRes?.data && !seller) {
      const employeeData = employeeCheckRes.data;

      if (employeeData.isEmployee && employeeData.id) {
        // User is an employee - use employee data
        setSeller(employeeData.id);
      } else if (user?.id) {
        // User is not an employee - use user data
        setSeller(user.id);
      }
    }
  }, [employeeCheckRes?.data, user?.id, seller]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <HeaderBar
        onExit={() => router.push("/sale/order-management/order-list")}
        onCreate={() => handleOpenConfirm()}
      />
      <div className="p-6 space-y-6">
        <div className="flex gap-6">
          <Card className="w-[70%]">
            <CardHeader>
              <CardTitle className="text-lg">Thông tin khách hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 mb-3 justify-end">
                <Checkbox id="e-invoice" />
                <Label htmlFor="e-invoice" className="text-sm font-medium">
                  PHÁT HÀNH HOÁ ĐƠN ĐIỆN TỬ
                </Label>
                <Info className="h-4 w-4 text-gray-400" />
              </div>

              <div className="flex items-center gap-2">
                <div className="w-[80%]">
                  <CustomerPicker
                    open={customerPickerOpen}
                    onOpenChange={setCustomerPickerOpen}
                    customers={customers?.data || []}
                    inputValue={customerInput}
                    onInputChange={onCustomerInputChange}
                    onSelectCustomer={handleSelectCustomer}
                  />
                </div>
                <div className="w-[20%]">
                  <Button
                    variant="default"
                    onClick={() => setAddCustomerModalOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Thêm mới
                  </Button>
                </div>
              </div>

              <CustomerDetailsPanel
                customer={selectedCustomer}
                isEditingContact={isEditingContact}
                isEditingCompany={isEditingCompany}
                contactForm={contactForm}
                companyForm={companyForm}
                onStartEditContact={startEditContact}
                onStartEditCompany={startEditCompany}
                onSaveEditContact={saveEditContact}
                onSaveEditCompany={saveEditCompany}
                onCancelEditContact={cancelEditContact}
                onCancelEditCompany={cancelEditCompany}
                onChangeContact={(patch) =>
                  setContactForm({ ...contactForm, ...patch })
                }
                onChangeCompany={(patch) =>
                  setCompanyForm({ ...companyForm, ...patch })
                }
                onClearCustomer={() => setSelectedCustomer(null)}
              />
            </CardContent>
          </Card>
          {/* Right Column */}
          <AdditionalInfoSidebar
            seller={seller}
            onSellerChange={(v: string) => setSeller(v)}
            sellersOptions={sellersOptions as any}
            source={source}
            onSourceChange={(v: string) => setSource(v)}
            sourceOptions={sourceOptions as any}
            branchId={branchId}
            onBranchChange={(v: string) => setBranchId(v)}
            deliveryAppointmentTime={deliveryAppointmentTime}
            onDeliveryAppointmentTimeChange={(v: Date | undefined) =>
              setDeliveryAppointmentTime(v)
            }
          />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Product Information - Redesigned */}
        <Card>
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Thông tin đơn hàng</CardTitle>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox
                    id="split-lines"
                    checked={splitLines}
                    onCheckedChange={(v: boolean | string) =>
                      setSplitLines(Boolean(v))
                    }
                  />
                  <Label htmlFor="split-lines">Tách dòng</Label>
                </div>
                <Button variant="outline" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 lg:grid-cols-[1fr_auto_auto] gap-2">
              <div className="relative">
                <ProductSearchInputPopover
                  open={productPickerOpen}
                  onOpenChange={setProductPickerOpen}
                  inputValue={productInput}
                  onInputChange={handleProductInputChange}
                  products={products?.data || []}
                  onSelectProduct={handleAddProduct}
                  onQuickAdd={() => toast.info("Tính năng này đang phát triển")}
                />
              </div>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setQuickSelectOpen(true)}
                cursor={true}
              >
                Chọn nhanh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: product table */}
              <div className="lg:col-span-8">
                <OrderItemsTable
                  items={selectedProducts as any}
                  splitLines={splitLines}
                  onChangeQuantity={handleChangeItemQuantity}
                  onRemove={handleRemoveItem}
                  appliedVoucher={appliedVoucher}
                  usedPoints={usedPoints}
                  promotionDiscount={promotionDiscount}
                  voucherDiscount={voucherDiscount}
                  pointsDiscount={pointsDiscount}
                />
              </div>

              {/* Right: actions & summary (sidebar) */}
              <div className="lg:col-span-4 space-y-3">
                <RightActionsCard
                  voucherCount={selectedCustomer?.vouchers?.count}
                  onOpenVoucher={() => setVoucherModalOpen(true)}
                  loyaltyPoints={selectedCustomer?.loyaltyPoints}
                  onOpenPoints={() => setLoyaltyPointsModalOpen(true)}
                />
                <OrderNoteCard note={orderNote} onChange={setOrderNote} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delivery selection */}
      <div className="p-6 pt-0 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Thông tin vận chuyển - đợt giao
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedProducts.length === 0 && (
              <Card>
                <CardContent className="py-12">
                  <div className="flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <Truck className="h-8 w-8 text-gray-400" />
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      Chưa có thông tin vận chuyển
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Vui lòng chọn sản phẩm để thiết lập vận chuyển
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedProducts.length > 0 && (
              <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-blue-600">i</span>
                    </div>
                    <span className="text-gray-700">
                      Tổng số lượng:{" "}
                      <span className="font-semibold">
                        {selectedProducts.reduce(
                          (s, p: any) => s + (Number(p.quantity) || 0),
                          0
                        )}
                      </span>{" "}
                      | Đã phân bổ:{" "}
                      <span className="font-semibold text-green-600">
                        {allocationStats.totalAssigned}
                      </span>{" "}
                      | Chưa phân bổ:{" "}
                      <span className="font-semibold text-orange-600">
                        {allocationStats.totalRemaining}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {selectedProducts.length > 0 &&
              shippingBatches.map((batch, batchIndex) => (
                <ShippingBatchCard
                  key={`batch-${batchIndex}`}
                  batch={batch as any}
                  batchIndex={batchIndex}
                  customer={selectedCustomer as any}
                  products={selectedProducts as any}
                  allBatches={shippingBatches as any}
                  onChangeBatch={updateBatch}
                  onAddBatch={handleAddShippingBatch}
                  onDeleteBatch={handleDeleteShippingBatch}
                  onResetBatch={handleResetShipping}
                  onRemoveProduct={(productId: string) =>
                    handleRemoveProductFromBatch(batchIndex, productId)
                  }
                  onAddProductToBatch={handleAddProductToBatch}
                  onUpdateProductQuantity={handleUpdateProductQuantityInBatch}
                />
              ))}
          </CardContent>
        </Card>
      </div>

      {/* Payment Process */}
      <div className="p-6 pt-0 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quá trình thanh toán</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PaymentSummaryStrip
              total={calculateFinalTotalRounded}
              paid={totalPaid}
              remaining={remainingAmount}
            />

            <PaymentsTable
              rows={payments}
              onChangeRow={updatePaymentRow}
              onToggleEdit={toggleEditPaymentRow}
              onRemoveRow={removePaymentRow}
              onAddRow={addPaymentRow}
              orderTotal={calculateFinalTotalRounded}
              remainingAmount={remainingAmount}
              cashiersOptions={(sellersOptions as any[]).map((o: any) => ({
                value: o.value,
                label: o.label,
              }))}
              canAddRow={remainingAmount > 0}
            />
          </CardContent>
        </Card>
      </div>

      {/* Product Search Modal */}
      <ProductSearchModal
        open={productSearchModalOpen}
        onOpenChange={setProductSearchModalOpen}
        catalog={products?.data || []}
        onSelectProduct={handleSelectProductFromSearch}
      />

      {/* Quick Select Products Modal */}
      <QuickSelectModal
        open={quickSelectOpen}
        onOpenChange={setQuickSelectOpen}
        catalog={products?.data || []}
        selectionMap={quickSelectMap}
        onChangeSelection={handleQuickSelectChange}
        onAddProduct={(items: any[]) => {
          if (!items?.length) return;
          items.forEach((p: any) =>
            addOrIncrementProduct(p, Number(p.quantity || 1))
          );
        }}
      />

      {/* Voucher Selection Modal */}
      <VoucherModal
        open={voucherModalOpen}
        onOpenChange={setVoucherModalOpen}
        vouchers={
          (selectedCustomer?.vouchers?.availableVouchers as any[]) || []
        }
        onApply={handleApplyVoucher}
        selectedVoucher={appliedVoucher}
        orderSubtotal={orderSubtotal}
      />

      {/* Loyalty Points Modal */}
      <LoyaltyPointsModal
        open={loyaltyPointsModalOpen}
        onOpenChange={setLoyaltyPointsModalOpen}
        customerName={selectedCustomer?.name}
        points={selectedCustomer?.loyaltyPoints ?? 0}
        onReset={handleResetLoyaltyPoints}
        onUsePoints={handleUsePoints}
      />

      {/* Modals */}
      <Dialog open={customerModalOpen} onOpenChange={setCustomerModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Thông tin khách hàng</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Tìm theo tên, SĐT, mã khách hàng... (F4)"
                className="pl-10"
              />
            </div>

            <div className="space-y-2">
              {customers?.data?.map((customer: any) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
                  onClick={() => handlePickCustomerFromList(customer)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-medium text-xs">
                        {customer.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{customer.name}</p>
                      <p className="text-xs text-gray-600">{customer.phone}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={productModalOpen} onOpenChange={setProductModalOpen}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chọn sản phẩm để bán hàng</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Tìm kiếm sản phẩm" className="pl-10" />
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {products?.data?.map((product: any) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-gray-600">{product.sku}</p>
                      <p className="text-xs text-blue-600">Mặc định</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">
                      {product?.price?.toLocaleString()}
                    </p>
                    {product?.stock !== undefined && (
                      <p className="text-xs text-gray-600">
                        Tồn: {product?.stock} | Có thể bán: {product?.available}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() =>
                      handleAddProductAndCloseProductModal(product)
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AddCustomerModal
        open={addCustomerModalOpen}
        onOpenChange={setAddCustomerModalOpen}
        onCustomerAdded={() => {
          setAddCustomerModalOpen(false);
        }}
      />

      <InventoryCheckModal
        open={inventoryModalOpen}
        onOpenChange={setInventoryModalOpen}
        product={selectedProducts[0]}
      />

      <QuickAddProductModal
        open={quickAddProductModalOpen}
        onOpenChange={setQuickAddProductModalOpen}
        onProductAdded={(product) => {
          addOrIncrementProduct(
            product,
            Number((product as any)?.quantity || 1)
          );
          setQuickAddProductModalOpen(false);
        }}
      />

      {/* Floating Create Order Button */}
      <div className="bottom-6 right-6 p-6 pt-0 flex justify-end">
        <Button
          size="lg"
          className="px-6 shadow-lg"
          cursor={true}
          onClick={handleOpenConfirm}
          disabled={isCreating}
        >
          Tạo đơn hàng
        </Button>
      </div>

      {/* Confirm Create Order Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Xác nhận tạo đơn hàng</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">Khách hàng:</span>{" "}
              {selectedCustomer?.name || "Khách lẻ"}
            </div>
            <div>
              <span className="text-muted-foreground">Chi nhánh:</span>{" "}
              {branchName || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">Bán bởi:</span>{" "}
              {sellersOptions.find((o: any) => o.value === seller)?.label ||
                seller ||
                "-"}
            </div>
            <div>
              <span className="text-muted-foreground">Tổng thanh toán:</span>{" "}
              {calculateFinalTotalRounded.toLocaleString()} đ
            </div>
            <div>
              <span className="text-muted-foreground">
                Thanh toán hiện tại:
              </span>{" "}
              {payments
                .reduce((s, p) => s + (p.amount || 0), 0)
                .toLocaleString()}{" "}
              đ
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={isCreating}
            >
              Hủy
            </Button>
            <Button
              onClick={async () => {
                setConfirmOpen(false);
                await handleCreateOrder();
              }}
              disabled={isCreating}
            >
              Xác nhận
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateOrderPage;
