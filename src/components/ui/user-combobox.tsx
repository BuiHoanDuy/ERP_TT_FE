"use client";

import * as React from "react";
import { Check, ChevronsUpDown, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useGetUsersQuery } from "@/store/features/user/userApi";
import { User as UserType } from "@/types/user";

interface UserComboBoxProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  excludeUserIds?: string[];
}

export function UserComboBox({
  value,
  onValueChange,
  placeholder = "Chọn tài khoản...",
  disabled = false,
  excludeUserIds = [],
}: UserComboBoxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue]);

  const { data: usersData, isLoading } = useGetUsersQuery({
    search: debouncedSearch,
    pageNum: 1,
    pageSize: 50, // Giới hạn số lượng kết quả
  });

  const users = usersData?.data || [];
  const excluded = new Set<string>(excludeUserIds);
  const filteredUsers = users.filter((user: UserType) => {
    // Always allow currently selected value to remain visible
    if (value && user.id === value) return true;
    return !excluded.has(user.id);
  });
  const selectedUser = filteredUsers.find(
    (user: UserType) => user.id === value
  );

  const handleSelect = (userId: string) => {
    if (userId === "none") {
      onValueChange?.("");
    } else {
      onValueChange?.(userId);
    }
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {selectedUser ? (
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="truncate">
                {selectedUser.displayName || selectedUser.userName}
              </span>
            </div>
          ) : (
            <span className="text-muted-foreground font-normal">
              {placeholder}
            </span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-full p-0"
        align="start"
        onWheel={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={false} className="max-h-80">
          <CommandInput
            placeholder="Tìm kiếm tài khoản..."
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <div className="max-h-72 overflow-y-auto">
            <CommandList className="max-h-none">
              <CommandEmpty>
                {isLoading ? "Đang tải..." : "Không tìm thấy tài khoản nào."}
              </CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value="none"
                  onSelect={() => handleSelect("none")}
                  className="flex items-center gap-2"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      !value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="text-muted-foreground">Không liên kết</span>
                </CommandItem>
                <CommandSeparator />
                {filteredUsers.map((user: UserType) => (
                  <CommandItem
                    key={user.id}
                    value={user.id}
                    onSelect={() => handleSelect(user.id)}
                    className="flex items-center gap-2"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === user.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <User className="h-4 w-4" />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {user.displayName || user.userName}
                      </span>
                      {user.email && (
                        <span className="text-sm text-muted-foreground">
                          {user.email}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
