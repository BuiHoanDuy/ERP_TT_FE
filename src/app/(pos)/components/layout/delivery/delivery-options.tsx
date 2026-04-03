import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import DeliveryFormModal from "./delivery-form-modal";
import { usePosUiStore } from "@/app/(pos)/store/use-pos-ui-store";

interface DeliveryOptionsProps {
  isDelivery: boolean;
  source: string | undefined;
  onDeliveryChange: (isDelivery: boolean) => void;
  onSourceChange: (source: string) => void;
  selectedCustomer?: {
    id: string;
    name?: string;
    phoneNumber?: string;
    address?: string | null;
  };
}

export default function DeliveryOptions({
  isDelivery,
  source,
  onDeliveryChange,
  onSourceChange,
  selectedCustomer,
}: DeliveryOptionsProps) {
  const storeSelectedCustomer = usePosUiStore(
    (s) => (s.orders[s.activeOrderId] || ({} as any)).selectedCustomer
  );
  selectedCustomer = selectedCustomer || storeSelectedCustomer;

  const onSubmitDelivery = () => {
    setDeliveryModalOpen(false);
  };
  const form = useForm<{ isDelivery: boolean; source?: string }>({
    defaultValues: { isDelivery, source },
    mode: "onChange",
  });

  const isDeliveryWatch = form.watch("isDelivery");
  const sourceWatch = form.watch("source");

  const [deliveryModalOpen, setDeliveryModalOpen] = React.useState(false);

  React.useEffect(() => {
    form.reset({ isDelivery, source });
  }, [isDelivery, source, form]);

  React.useEffect(() => {
    onDeliveryChange(!!isDeliveryWatch);
  }, [isDeliveryWatch, onDeliveryChange]);
  React.useEffect(() => {
    if (sourceWatch !== undefined) onSourceChange(sourceWatch as string);
  }, [sourceWatch, onSourceChange]);
  return (
    <div className="mt-0 space-y-1">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <Checkbox
            id="isDelivery"
            checked={!!isDeliveryWatch}
            onCheckedChange={(v) => {
              const next = !!v;
              form.setValue("isDelivery", next);
              if (next) setDeliveryModalOpen(true);
              else setDeliveryModalOpen(false);
            }}
          />
          <Label htmlFor="isDelivery" className="text-sm">
            Giao hàng
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Nguồn:</span>
          <Select
            value={sourceWatch}
            onValueChange={(v) => form.setValue("source", v)}
          >
            <SelectTrigger className="w-[160px] h-8 text-sm">
              <SelectValue placeholder="Chọn nguồn" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ShopeeFood">ShopeeFood</SelectItem>
              <SelectItem value="GrabFood">GrabFood</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DeliveryFormModal
        isOpen={deliveryModalOpen}
        onClose={() => {
          setDeliveryModalOpen(false);
          if (!!isDeliveryWatch) {
            form.setValue("isDelivery", false);
          }
        }}
        onSubmit={onSubmitDelivery}
        selectedCustomer={selectedCustomer}
      />
    </div>
  );
}
