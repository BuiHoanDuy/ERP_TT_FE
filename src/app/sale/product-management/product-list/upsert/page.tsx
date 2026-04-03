"use client";
import PageContainer from "@/components/layout/page-container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PageHeader,
  ProductImagesSection,
  BasicInfoForm,
  SupplementalProductInfo,
  PricingSection,
  AttributesSection,
  BottomActions,
} from "./components";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductMutation,
} from "@/store/features/product/productApi";
import useLazyCategories from "@/hooks/useLazyCategories";
import {
  useGetUOMQuery,
  useGetProductAttributeQuery,
  useGetCodesbyTypeQuery,
} from "@/store/features/code/codeApi";
import { toast } from "sonner";
import {
  useCreateProductVariantMutation,
  useGetProductVariantsByProductIdQuery,
} from "@/store/features/product-variant/productVariantApi";
import {
  useCreateProductPriceWithBothPricesMutation,
  useGetActiveProductPricesQuery,
} from "@/store/features/productPrice/productPriceApi";
import { UomCreationModal } from "@/components/modal/uom-creation-modal";

import React from "react";
import { productCreateSchema } from "@/utils/validation";
import {
  useGetProductInfoByProductIdQuery,
  useUpsertProductInfoMutation,
} from "@/store/features/product-info/productInfoApi";

type AttrRow = { attributeId: string; value: string };
type CreateProductFormValues = {
  name: string;
  productCode: string;
  sku: string;
  barcode: string;
  categoryId: string[];
  uom: string;
  description: string;
  note: string;
  allowSale: boolean;
  attributes: AttrRow[];
};

export default function CreateProductPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("editId");

  const { data: productDetail } = useGetProductByIdQuery(editId as string, {
    skip: !editId,
  });
  const variantsResp = useGetProductVariantsByProductIdQuery(
    editId
      ? { productId: editId, pageNum: 1, pageSize: 10000 }
      : (undefined as any),
    { skip: !editId }
  );

  const [mainImageFiles, setMainImageFiles] = useState<File[]>([]);
  const [auxiliaryImageFiles, setAuxiliaryImageFiles] = useState<File[]>([]);

  const [isUomModalOpen, setIsUomModalOpen] = useState(false);
  const [pageAlert] = useState<{
    variant: "success" | "destructive" | "default";
    title: string;
    message?: string;
  } | null>(null);

  const [channelPrices, setChannelPrices] = useState<Record<string, number>>({});
  const [priceType, setPriceType] = useState<"BT" | "AT">("AT");
  const [taxRate, setTaxRate] = useState<string>("8");

  // Supplemental product info state
  const [productInfo, setProductInfo] = useState({
    specifications: "",
    brand: "",
    origin: "",
    storageCondition: "",
    preservationMethod: "",
    certification: "",
    description: "",
    note: "",
    status: "ACT",
  });
  const { data: productInfoResp } = useGetProductInfoByProductIdQuery(
    editId as string,
    { skip: !editId }
  );
  const [upsertProductInfo] = useUpsertProductInfoMutation();

  React.useEffect(() => {
    const d: any = (productInfoResp as any)?.data || productInfoResp;
    if (!d) return;
    setProductInfo((prev) => ({
      ...prev,
      specifications: d.specifications || d.Specifications || prev.specifications,
      brand: d.brand || d.Brand || prev.brand,
      origin: d.origin || d.Origin || prev.origin,
      storageCondition:
        d.storageCondition || d.StorageCondition || prev.storageCondition,
      preservationMethod:
        d.preservationMethod || d.PreservationMethod || prev.preservationMethod,
      certification: d.certification || d.Certification || prev.certification,
      description: d.description || d.Description || prev.description,
      note: d.note || d.Note || prev.note,
      status: d.status || d.Status || prev.status,
    }));
  }, [productInfoResp]);

  const {
    categories: allCategories,
    isLoading: loadingCategories,
    hasMore,
    loadMore,
  } = useLazyCategories();



  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(productCreateSchema as any),
    defaultValues: {
      name: "",
      productCode: "",
      sku: "",
      barcode: "",
      categoryId: [],
      uom: "",
      description: "",
      note: "",
      allowSale: true,
      attributes: [{ attributeId: "", value: "" }],
    },
  });

  const { handleSubmit, getValues, reset, formState: { isSubmitting } } = form;

  React.useEffect(() => {
    const p: any = (productDetail as any)?.data || productDetail;
    if (!p) return;

    const nextValues: CreateProductFormValues = {
      name: p.name || "",
      productCode: p.productCode || "",
      sku: p.sku || "",
      barcode: p.barcode || "",
      categoryId: Array.isArray(p.categoryId)
        ? p.categoryId
        : p.categoryId
          ? [p.categoryId]
          : [],
      uom: p.uom || "",
      description: p.description || "",
      note: p.note || "",
      allowSale: p.status === "ACT",
      attributes: [{ attributeId: "", value: "" }],
    };

    reset(nextValues);
  }, [reset, productDetail]);

  React.useEffect(() => {
    const variants =
      (variantsResp as any)?.data?.data || (variantsResp as any)?.data || [];
    if (Array.isArray(variants) && variants.length > 0) {
      reset((prev) => ({
        ...prev,
        attributes: variants.map((v: any) => ({
          attributeId: v.attribute,
          value: v.value,
        })),
      }));
    }
  }, [variantsResp, reset]);



  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [createProductVariant] = useCreateProductVariantMutation();
  const [createProductPriceWithBothPrices] =
    useCreateProductPriceWithBothPricesMutation();

  const { data: activePricesResp } = useGetActiveProductPricesQuery(
    editId
      ? { productId: editId, params: { pageNum: 1, pageSize: 1000 } }
      : ({} as any),
    { skip: !editId }
  );

  const savePrices = async (productId: string, productName: string) => {
    const nowIso = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
    let taxRateDecimal = Number(taxRate);
    taxRateDecimal = Number.isFinite(taxRateDecimal) ? taxRateDecimal / 100 : 0;
    if (taxRateDecimal < 0) taxRateDecimal = 0;
    if (taxRateDecimal > 1) taxRateDecimal = 1;

    const entries: { applyFor: string; value: number }[] = Object.entries(channelPrices).map(
      ([channelCode, price]) => ({
        applyFor: channelCode,
        value: price,
      })
    );

    for (const e of entries) {
      const inputAmount = e.value;
      if (!isFinite(inputAmount) || inputAmount <= 0) continue;

      let unitPriceBT: number;
      let unitPriceAT: number;

      if (priceType === "BT") {
        unitPriceBT = inputAmount;
        unitPriceAT = Math.round(inputAmount * (1 + taxRateDecimal));
      } else {
        unitPriceAT = inputAmount;
        unitPriceBT =
          taxRateDecimal > 0
            ? Math.round(inputAmount / (1 + taxRateDecimal))
            : inputAmount;
      }

      const taxAmount = unitPriceAT - unitPriceBT;

      await createProductPriceWithBothPrices({
        ProductId: productId,
        Name: productName,
        Category: "Product",
        ApplyOn: new Date(nowIso).toISOString(),
        UnitPriceAT: unitPriceAT,
        TaxAmt: taxAmount,
        CreatedOn: new Date(nowIso).toISOString(),
        CreatedBy: "system",
        Currency: "VND",
        ApplyFor: e.applyFor,
        UnitPriceBT: unitPriceBT,
        TaxRate: taxRateDecimal,
        Note: "Áp dụng toàn hệ thống",
        Status: "ACT",
      })
        .unwrap()
        .catch(() => {});
    }
  };

  const saveProductInfo = async (productId: string) => {
    try {
      await upsertProductInfo({
        productInfo: {
          productId,
          specifications: productInfo.specifications,
          brand: productInfo.brand,
          origin: productInfo.origin,
          storageCondition: productInfo.storageCondition,
          preservationMethod: productInfo.preservationMethod,
          certification: productInfo.certification,
          description: productInfo.description,
          note: productInfo.note,
          status: productInfo.status || "ACT",
        },
      }).unwrap();
    } catch {}
  };


  const {
    data: uomResp,
    isLoading: loadingUom,
    refetch: refetchUom,
  } = useGetUOMQuery();
  const { data: attrResp, isLoading: loadingAttr } =
    useGetProductAttributeQuery();

  const categoryOptions = useMemo(
    () => (allCategories ?? []).map((c) => ({ label: c.name, value: c.id })),
    [allCategories]
  );
  const uomOptions = useMemo(
    () =>
      (uomResp?.data ?? []).map((c) => ({
        label: c.DisplayAs || c.Value || c.Name,
        value: c.Code,
      })),
    [uomResp]
  );
  const attributeOptionsAll = useMemo(
    () =>
      (attrResp?.data ?? []).map((c) => ({
        label: c.DisplayAs || c.Value || c.Name,
        value: c.Code,
      })),
    [attrResp]
  );


  const { data: saleChannelData } = useGetCodesbyTypeQuery({ type: "SaleChannel" });
  const saleChannelOptions = useMemo(
    () =>
      (saleChannelData?.data || []).map((c) => ({
        label: c.DisplayAs || c.Value || c.Code,
        value: c.Code,
        code: c.Code,
        displayAs: c.DisplayAs || c.Value || c.Code,
      })),
    [saleChannelData]
  );

  // Initialize channel prices
  React.useEffect(() => {
    if (saleChannelOptions.length > 0) {
      const initialPrices: Record<string, number> = {};
      saleChannelOptions.forEach((channel) => {
        initialPrices[channel.code] = 0;
      });
      setChannelPrices(initialPrices);
    }
  }, [saleChannelOptions]);

  React.useEffect(() => {
    const list = (activePricesResp as any)?.data || [];
    if (!Array.isArray(list) || list.length === 0) return;
    const newChannelPrices: Record<string, number> = {};
    // Get prices for each channel from API response
    saleChannelOptions.forEach((channel) => {
      const priceData = list.find((p: any) => (p.ApplyFor || p.applyFor) === channel.code);
      if (priceData) {
        const price =
          priceType === "BT"
            ? (priceData.UnitPriceBT ?? priceData.unitPriceBT)
            : (priceData.UnitPriceAT ?? priceData.unitPriceAT);
        newChannelPrices[channel.code] = Number(price ?? 0);
      } else {
        newChannelPrices[channel.code] = 0;
      }
    });

    if (editId) {
      const taxFromApi = list.find((p: any) => p.TaxRate != null || p.taxRate != null);
      if (taxFromApi) {
        const tr = Number(taxFromApi.TaxRate ?? taxFromApi.taxRate);
        if (Number.isFinite(tr)) {
          const percent = Math.round(tr * 100);
          setTaxRate(String(percent));
        } else {
          setTaxRate((prev) => (prev ? prev : "8"));
        }
      } else {
        setTaxRate((prev) => (prev ? prev : "8"));
      }
    }

    setChannelPrices(newChannelPrices);
  }, [activePricesResp, priceType, saleChannelOptions, editId]);



  const handleUomModalSuccess = () => {
    refetchUom();
  };

  const handleBack = () => {
    router.push("/sale/product-management/product-list");
  };

  const handleCreateAndPrint = async () => {
    const currentValues = getValues();

    try {
      productCreateSchema.parse(currentValues);
    } catch (error: any) {
      if (error.errors && error.errors.length > 0) {
        const firstError = error.errors[0];
        toast.error(firstError.message);
        return;
      }
      toast.error("Dữ liệu không hợp lệ");
      return;
    }

    if (!currentValues.barcode || !currentValues.barcode.trim()) {
      toast.error(
        "Vui lòng nhập mã vạch vào ô 'Mã vạch/ Barcode' trước khi tạo sản phẩm"
      );
      return;
    }

    try {
      const values = currentValues;

      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("productCode", values.productCode);
      if (values.sku) formData.append("sku", values.sku);
      formData.append("barcode", values.barcode);
      if (values.categoryId && values.categoryId.length > 0) {
        values.categoryId.forEach((id) => formData.append("categoryId[]", id));
      }
      if (values.uom) formData.append("uom", values.uom);
      formData.append("description", values.description || "");
      formData.append("note", values.note || "");
      formData.append("allowSale", String(values.allowSale));
      formData.append("status", values.allowSale ? "ACT" : "INA");


      if (mainImageFiles[0]) {
        formData.append("thumbnail", mainImageFiles[0]);
      }
      auxiliaryImageFiles.forEach((file, idx) => {
        if (file) {
          formData.append("images", file, file.name || `image-${idx}.jpg`);
        }
      });

      let productId: string;

      if (editId) {
        const resUpdate = await updateProduct({
          id: editId,
          data: formData,
        }).unwrap();
        if ((resUpdate as any)?.succeeded === false) {
          toast.error(
            (resUpdate as any)?.message || "Cập nhật sản phẩm thất bại!"
          );
          return;
        }
        productId = editId;
        toast.success("Cập nhật sản phẩm thành công!");
      } else {
        const res = await createProduct(formData).unwrap();
        if (res?.succeeded === false) {
          toast.error(res?.message || "Tạo sản phẩm thất bại!");
          return;
        }

        productId = (res?.data as any)?.id ?? (res?.data as any)?.Id;
        if (!productId) {
          toast.error("Không lấy được id sản phẩm từ API!");
          return;
        }
        toast.success("Tạo sản phẩm thành công!");
      }

      const rows = (
        (getValues("attributes") as AttrRow[] | undefined) || []
      ).filter((a) => a.attributeId && a.value);

      if (rows.length > 0) {
        let failed = 0;
        for (const r of rows) {
          try {
            const payload = {
              productId: productId,
              attribute: r.attributeId,
              value: r.value,
              note: values.note,
              status: "ACT",
            };
            await createProductVariant(payload).unwrap();
          } catch (err) {
            failed++;
          }
        }

        if (failed > 0) {
          toast.error(`Lưu ${failed}/${rows.length} thuộc tính thất bại.`);
        } else {
        }
      }

      await savePrices(productId, values.name);
      await saveProductInfo(productId);

      const url = new URL(
        "/sale/product-management/product-list/print-labels",
        window.location.origin
      );
      url.searchParams.set("newProductId", productId);
      url.searchParams.set("newProductBarcode", values.barcode);
      url.searchParams.set("newProductName", values.name);
      router.push(url.toString());

      toast.success(
        editId
          ? "Đã cập nhật sản phẩm và chuyển sang trang in tem!"
          : "Đã tạo sản phẩm và chuyển sang trang in tem!"
      );
    } catch (e: any) {
      const errMessage =
        e?.data?.message ||
        e?.error ||
        e?.message ||
        (editId ? "Cập nhật sản phẩm thất bại!" : "Tạo sản phẩm thất bại!");
      toast.error(errMessage);
    }
  };

  const onSubmit = async (values: CreateProductFormValues) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("productCode", values.productCode);
    if (values.sku) formData.append("sku", values.sku);
    if (values.barcode) formData.append("barcode", values.barcode);
    if (values.categoryId && values.categoryId.length > 0) {
      values.categoryId.forEach((id) => formData.append("categoryId[]", id));
    }
    if (values.uom) formData.append("uom", values.uom);
    formData.append("description", values.description || "");
    formData.append("note", values.note || "");
    formData.append("allowSale", String(values.allowSale));
    formData.append("status", values.allowSale ? "ACT" : "INA");


    if (mainImageFiles[0]) {
      formData.append("thumbnail", mainImageFiles[0]);
    }
    auxiliaryImageFiles.forEach((file, idx) => {
      if (file) {
        formData.append("images", file, file.name || `image-${idx}.jpg`);
      }
    });

    try {
      if (editId) {
        const resUpdate = await updateProduct({
          id: editId,
          data: formData,
        }).unwrap();
        if ((resUpdate as any)?.succeeded === false) {
          toast.error(
            (resUpdate as any)?.message || "Cập nhật sản phẩm thất bại!"
          );
          return;
        }

        const rows = (
          (getValues("attributes") as AttrRow[] | undefined) || []
        ).filter((a) => a.attributeId && a.value);

        if (rows.length === 0) {
        } else {
          let failed = 0;
          for (const r of rows) {
            try {
              const payload = {
                productId: editId,
                attribute: r.attributeId,
                value: r.value,
                note: values.note,
                status: "ACT",
              };
              await createProductVariant(payload).unwrap();
            } catch (err) {
              failed++;
            }
          }

          if (failed > 0) {
            toast.error(`Lưu ${failed}/${rows.length} thuộc tính thất bại.`);
          } else {
          }
        }

        await savePrices(editId, values.name);
        await saveProductInfo(editId);
        toast.success("Cập nhật sản phẩm thành công!");
        router.push("/sale/product-management/product-list");
        return;
      }

      const res = await createProduct(formData).unwrap();
      if (res?.succeeded === false) {
        toast.error(res?.message || "Tạo sản phẩm thất bại!");
        return;
      }

      const newProductId = (res?.data as any)?.id ?? (res?.data as any)?.Id;
      if (!newProductId) {
        toast.error("Không lấy được id sản phẩm từ API!");
        return;
      }

      const rows = (
        (getValues("attributes") as AttrRow[] | undefined) || []
      ).filter((a) => a.attributeId && a.value);

      if (rows.length === 0) {
      } else {
        let failed = 0;
        for (const r of rows) {
          try {
            const payload = {
              productId: newProductId,
              attribute: r.attributeId,
              value: r.value,
              note: values.note,
              status: "ACT",
            };
            await createProductVariant(payload).unwrap();
          } catch (err) {
            failed++;
          }
        }

        if (failed > 0) {
          toast.error(`Lưu ${failed}/${rows.length} thuộc tính thất bại.`);
        } else {
        }
      }

      await savePrices(newProductId, values.name);
      await saveProductInfo(newProductId);
      toast.success("Tạo sản phẩm thành công!");
      router.push("/sale/product-management/product-list");
    } catch (e: any) {
      const errMessage =
        e?.data?.message || e?.error || e?.message || "Tạo sản phẩm thất bại!";
      toast.error(errMessage);
    }
  };

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <PageHeader
          isEdit={!!editId}
          onBack={handleBack}
          onCreateAndPrint={handleCreateAndPrint}
          onSubmit={handleSubmit(onSubmit)}
          isCreating={isCreating}
          isUpdating={isUpdating}
          isSubmitting={isSubmitting}
          pageAlert={pageAlert}
        />

        <Tabs defaultValue="regular" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="regular"
              disabled={Boolean(editId)}
              className="cursor-pointer"
            >
              Sản phẩm thường
            </TabsTrigger>
            <TabsTrigger
              value="combo"
              disabled={Boolean(editId)}
              onClick={() => {
                if (editId) return;
                router.push(
                  "/sale/product-management/product-list/upsert/combo"
                );
              }}
              className="cursor-pointer"
            >
              Gói sản phẩm
            </TabsTrigger>
          </TabsList>

          <TabsContent value="regular" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>THÔNG TIN CƠ BẢN</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Điền thông tin cơ bản cho sản phẩm
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <ProductImagesSection
                    mainImageFiles={mainImageFiles}
                    setMainImageFiles={setMainImageFiles}
                    auxiliaryImageFiles={auxiliaryImageFiles}
                    setAuxiliaryImageFiles={setAuxiliaryImageFiles}
                    productDetail={productDetail}
                  />
                  <BasicInfoForm
                    form={form}
                    categoryOptions={categoryOptions}
                    loadingCategories={loadingCategories}
                              hasMore={hasMore}
                    loadMore={loadMore}
                    uomOptions={uomOptions}
                    loadingUom={loadingUom}
                    onUomModalOpen={() => setIsUomModalOpen(true)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>THÔNG TIN BỔ SUNG</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Điền thông tin bổ sung cho sản phẩm
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <SupplementalProductInfo
                  productInfo={productInfo}
                  setProductInfo={setProductInfo}
                />


                <PricingSection
                  priceType={priceType}
                  setPriceType={setPriceType}
                  taxRate={taxRate}
                  setTaxRate={setTaxRate}
                  channelPrices={channelPrices}
                  setChannelPrices={setChannelPrices}
                  saleChannelOptions={saleChannelOptions}
                />

                <AttributesSection
                  form={form}
                  attributeOptionsAll={attributeOptionsAll}
                  loadingAttr={loadingAttr}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="combo" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  Đang tải dữ liệu...
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <BottomActions
          isEdit={!!editId}
          isCreating={isCreating}
          isUpdating={isUpdating}
          isSubmitting={isSubmitting}
          onCreateAndPrint={handleCreateAndPrint}
          onSubmit={handleSubmit(onSubmit)}
        />
      </div>


      <UomCreationModal
        isOpen={isUomModalOpen}
        onClose={() => setIsUomModalOpen(false)}
        onSuccess={handleUomModalSuccess}
      />
    </PageContainer>
  );
}
