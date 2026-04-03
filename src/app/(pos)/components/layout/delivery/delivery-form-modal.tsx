"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as UiCalendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { formatDate } from "@/lib/format";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  deliveryInfoSchema,
  type DeliveryInfoFormValues,
} from "@/utils/validation";
import { useSetDeliveryInfo } from "@/app/(pos)/store/use-pos-ui-store";
import { toast } from "sonner";

export interface DeliveryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: DeliveryInfoFormValues) => void;
  selectedCustomer?: {
    id: string;
    name?: string;
    phoneNumber?: string;
    address?: string | null;
  };
}

export default function DeliveryFormModal({
  isOpen,
  onClose,
  onSubmit,
  selectedCustomer,
}: DeliveryFormModalProps) {
  const form = useForm<DeliveryInfoFormValues>({
    resolver: zodResolver(deliveryInfoSchema),
    mode: "onSubmit",
    defaultValues: {
      receiverName: selectedCustomer?.name || "",
      receiverPhone: selectedCustomer?.phoneNumber || "",
      address: (selectedCustomer?.address as string) || "",
      shippingUnit: undefined,
      shipper: "",
      shippingFee: 0,
      note: "",
      deliveryDate: new Date(),
    },
  });

  const setDeliveryInfo = useSetDeliveryInfo();

  React.useEffect(() => {
    form.reset({
      receiverName: selectedCustomer?.name || "",
      receiverPhone: selectedCustomer?.phoneNumber || "",
      address: (selectedCustomer?.address as string) || "",
      shippingUnit: form.getValues("shippingUnit"),
      shipper: form.getValues("shipper"),
      shippingFee: form.getValues("shippingFee"),
      note: form.getValues("note"),
      deliveryDate: form.getValues("deliveryDate"),
    });
  }, [selectedCustomer]);

  const handleSubmit = (values: DeliveryInfoFormValues) => {
    setDeliveryInfo(values);
    toast.success("Thêm thông tin vận chuyển thành công");
    onSubmit(values);
    // Reset form after successful submit
    form.reset({
      receiverName: "",
      receiverPhone: "",
      address: "",
      shippingUnit: undefined,
      shipper: "",
      shippingFee: 0,
      note: "",
      deliveryDate: new Date(),
    });
  };

  return (
    <Modal
      title="Thông tin giao hàng"
      description=""
      isOpen={isOpen}
      onClose={onClose}
      className="[&_.dialog-title]:text-xl"
    >
      <div className="w-full max-w-4xl max-h-[80vh] overflow-y-auto pl-2 md:pl-3 pr-2 md:pr-3">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <FormField
              control={form.control}
              name="receiverName"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">
                    Tên người nhận <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập tên người nhận" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="receiverPhone"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">
                    Số điện thoại <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập số điện thoại" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="col-span-2 space-y-1">
                  <FormLabel className="text-sm">
                    Địa chỉ cụ thể <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Số nhà, tên đường" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-1">
              <FormLabel className="text-sm">Đơn vị vận chuyển</FormLabel>
              <Select onValueChange={(v) => form.setValue("shippingUnit", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Giao hàng tự liên hệ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="self">Giao hàng tự liên hệ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <FormField
              control={form.control}
              name="shipper"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">
                    Người giao hàng <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập người giao" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-1">
              <FormLabel className="text-sm">Thời gian giao hàng</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.watch("deliveryDate") ? (
                      formatDate(form.watch("deliveryDate") as Date)
                    ) : (
                      <span>dd/mm/yyyy</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <UiCalendar
                    mode="single"
                    selected={form.watch("deliveryDate")}
                    onSelect={(date) => form.setValue("deliveryDate", date)}
                    fromYear={2000}
                    toYear={2100}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <FormField
              control={form.control}
              name="shippingFee"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">Phí vận chuyển</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Nhập phí vận chuyển"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem className="col-span-2 space-y-1">
                  <FormLabel className="text-sm">Ghi chú</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Nhập ghi chú" rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="sm:col-span-2 mt-6 flex justify-end gap-2 border-t pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Thoát
              </Button>
              <Button type="submit">Thêm</Button>
            </div>
          </form>
        </Form>
      </div>
    </Modal>
  );
}
