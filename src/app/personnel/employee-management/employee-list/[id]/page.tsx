"use client";
import PageContainer from "@/components/layout/page-container";
import { User, ArrowLeft, Save } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useGetEmployeeQuery } from "@/store/features/employees/employeeApi";
import { useUpdateEmployeeMutation } from "@/store/features/employees/employeeApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { PhoneInput } from "@/components/ui/phone-input";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
import { useEffect, useMemo, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { isValidPhoneNumber } from "react-phone-number-input";

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const employeeId = params.id as string;

  const { data: employee, isLoading, error } = useGetEmployeeQuery(employeeId);
  const [updateEmployee, { isLoading: isUpdating }] =
    useUpdateEmployeeMutation();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+84");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [address, setAddress] = useState("");
  const [userName, setUserName] = useState("");
  const [status, setStatus] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [dateOfBirthError, setDateOfBirthError] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const initialSnapshot = useMemo(
    () => ({
      fullName: employee?.fullName || "",
      phone: (employee as any)?.phoneNumber || employee?.phone || "+84",
      email: employee?.email || "",
      dateOfBirth: employee?.dateOfBirth
        ? dayjs(employee.dateOfBirth).format("YYYY-MM-DD")
        : "",
      gender: (() => {
        const g = (employee as any)?.gender || "";
        if (g === "M") return "Nam";
        if (g === "F") return "Nữ";
        return g;
      })(),
      maritalStatus: (() => {
        const m = (employee as any)?.maritalStatus || "";
        if (m === "S") return "Độc thân";
        if (m === "M") return "Đã kết hôn";
        if (m === "D") return "Ly hôn";
        if (m === "W") return "Góa phụ/Góa chồng";
        return m;
      })(),
      nationalId: employee?.nationalId || "",
      address: employee?.address || "",
      userName: employee?.userName || "",
      status: (employee?.status as string) || "",
    }),
    [employee]
  );

  useEffect(() => {
    if (!employee) return;
    setFullName(initialSnapshot.fullName);
    setPhone(initialSnapshot.phone);
    setEmail(initialSnapshot.email);
    setDateOfBirth(initialSnapshot.dateOfBirth);
    setGender(initialSnapshot.gender || "");
    setMaritalStatus(initialSnapshot.maritalStatus || "");
    setNationalId(initialSnapshot.nationalId);
    setAddress(initialSnapshot.address);
    setUserName(initialSnapshot.userName);
    setStatus(initialSnapshot.status || "");
  }, [initialSnapshot, employee]);

  useEffect(() => {
    if (phone && !isValidPhoneNumber(phone)) {
      setPhoneError("Số điện thoại không hợp lệ hoặc thiếu mã quốc gia");
    } else {
      setPhoneError("");
    }
  }, [phone]);

  useEffect(() => {
    if (
      email &&
      !/^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(
        email
      )
    ) {
      setEmailError("Email không hợp lệ");
    } else {
      setEmailError("");
    }
  }, [email]);

  useEffect(() => {
    if (dateOfBirth) {
      const birthDate = dayjs(dateOfBirth);
      const today = dayjs();
      const age = today.diff(birthDate, "year");
      if (age < 12) {
        setDateOfBirthError("Nhân viên phải ít nhất 12 tuổi");
      } else {
        setDateOfBirthError("");
      }
    } else {
      setDateOfBirthError("");
    }
  }, [dateOfBirth]);

  const isDirty = useMemo(
    () =>
      fullName !== initialSnapshot.fullName ||
      phone !== initialSnapshot.phone ||
      email !== initialSnapshot.email ||
      dateOfBirth !== initialSnapshot.dateOfBirth ||
      (gender || "") !== (initialSnapshot.gender || "") ||
      (maritalStatus || "") !== (initialSnapshot.maritalStatus || "") ||
      nationalId !== initialSnapshot.nationalId ||
      address !== initialSnapshot.address ||
      (status || "") !== (initialSnapshot.status || ""),
    [
      fullName,
      phone,
      email,
      dateOfBirth,
      gender,
      maritalStatus,
      nationalId,
      address,
      status,
      initialSnapshot,
    ]
  );

  const hasValidationErrors = Boolean(
    phoneError || emailError || dateOfBirthError
  );

  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleBackToList = () => {
    router.push("/personnel/employee-management/employee-list");
  };

  const handleSave = async () => {
    try {
      if (phone && !isValidPhoneNumber(phone)) {
        toast.error("Số điện thoại không hợp lệ hoặc thiếu mã quốc gia");
        return;
      }

      if (
        email &&
        !/^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(
          email
        )
      ) {
        toast.error("Email không hợp lệ");
        return;
      }

      // Validate date of birth
      if (dateOfBirth) {
        const birthDate = dayjs(dateOfBirth);
        const today = dayjs();
        const age = today.diff(birthDate, "year");
        if (age < 12) {
          toast.error("Nhân viên phải ít nhất 12 tuổi");
          return;
        }
      }

      const trimmed = fullName.trim();
      const parts = trimmed.split(" ").filter(Boolean);
      const lastNamePart = parts.length > 1 ? parts[parts.length - 1] : trimmed;
      const firstNamePart =
        parts.length > 1 ? parts.slice(0, -1).join(" ") : "";

      const genderMap: Record<string, string> = { Nam: "M", Nữ: "F" };
      const maritalStatusMap: Record<string, string> = {
        "Độc thân": "S",
        "Đã kết hôn": "M",
        "Ly hôn": "D",
      };

      const payload: any = {
        firstName: firstNamePart || undefined,
        lastName: lastNamePart || undefined,
        phone: phone || undefined,
        email: email || undefined,
        dateOfBirth: dateOfBirth || undefined,
        gender: gender ? genderMap[gender] || gender : undefined,
        nationalId: nationalId || undefined,
        address: address || undefined,
        maritalStatus: maritalStatus
          ? maritalStatusMap[maritalStatus] || maritalStatus
          : undefined,
        status: status || undefined,
      };

      // Frontend guard: if trying to activate, ensure employee has a linked user and rely on backend for strict conflict check
      if (status === "Đang hoạt động" || status === "ACT") {
        const linkedUserId =
          (employee as any)?.user?.id || (employee as any)?.userId;
        if (!linkedUserId) {
          toast.error(
            "Không thể chuyển sang trạng thái hoạt động khi chưa liên kết tài khoản người dùng"
          );
          return;
        }
        // Normalize status to code expected by API
        payload.status = "ACT";
      }
      if (status === "Ngừng hoạt động" || status === "INA") {
        payload.status = "INA";
      }

      const res: any = await updateEmployee({
        id: employee!.id,
        ...payload,
      }).unwrap();
      if (res?.succeeded) {
        toast.success("Cập nhật nhân viên thành công");
      } else {
        toast.error(res?.message || "Cập nhật thất bại");
      }
    } catch (err: any) {
      const msg =
        err?.data?.message || err?.error || "Có lỗi xảy ra khi cập nhật";
      toast.error(msg);
    } finally {
      setConfirmOpen(false);
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="container mx-auto min-w-full py-8">
          <div className="text-center">Đang tải thông tin nhân viên...</div>
        </div>
      </PageContainer>
    );
  }

  if (error || !employee) {
    return (
      <PageContainer>
        <div className="container mx-auto min-w-full py-8">
          <div className="text-center text-red-500">
            Không tìm thấy thông tin nhân viên hoặc có lỗi xảy ra.
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <User className="w-8 h-8" />
            Hồ sơ nhân viên
          </h1>
          <Button onClick={handleBackToList} className="bg-primary text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại danh sách
          </Button>
        </div>

        <Tabs defaultValue="basic-info" className="w-full">
          <TabsList className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground">
            <TabsTrigger value="basic-info">Thông tin nhân viên</TabsTrigger>
            <TabsTrigger value="family">Thông tin người thân</TabsTrigger>
            <TabsTrigger value="experience">Kinh nghiệm</TabsTrigger>
            <TabsTrigger value="education">Học vấn</TabsTrigger>
            <TabsTrigger value="work-history">Hồ sơ công việc</TabsTrigger>
            <TabsTrigger value="contract">Hợp đồng</TabsTrigger>
            <TabsTrigger value="documents">Tài liệu đính kèm</TabsTrigger>
          </TabsList>

          <TabsContent value="basic-info" className="mt-6">
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin cơ bản</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">
                        Họ và tên <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nhập họ và tên"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">
                        Số điện thoại <span className="text-red-500">*</span>
                      </Label>
                      <PhoneInput
                        id="phone"
                        value={phone}
                        onChange={(val) => setPhone((val as string) || "")}
                        international
                        className={`w-full ${phoneError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                        maxLength={20}
                      />
                      {phoneError && (
                        <p className="text-sm text-red-500 mt-1">
                          {phoneError}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">
                        Email <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Nhập email"
                        className={
                          emailError
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                        }
                      />
                      {emailError && (
                        <p className="text-sm text-red-500 mt-1">
                          {emailError}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth">
                        Ngày sinh <span className="text-red-500">*</span>
                      </Label>
                      <Popover
                        open={isDatePickerOpen}
                        onOpenChange={setIsDatePickerOpen}
                      >
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={`w-full justify-start font-normal ${!dateOfBirth ? "text-muted-foreground" : ""} ${dateOfBirthError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                          >
                            {dateOfBirth
                              ? dayjs.utc(dateOfBirth).format("DD/MM/YYYY")
                              : "Chọn ngày"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="p-0">
                          <Calendar
                            mode="single"
                            selected={
                              dateOfBirth
                                ? dayjs(dateOfBirth).toDate()
                                : undefined
                            }
                            onSelect={(d: Date | undefined) => {
                              setDateOfBirth(
                                d ? dayjs(d).format("YYYY-MM-DD") : ""
                              );
                              if (d) {
                                setIsDatePickerOpen(false);
                              }
                            }}
                            initialFocus
                            fromYear={1950}
                            toYear={dayjs().subtract(12, "year").year()}
                            disabled={(date) => {
                              const today = dayjs();
                              const minDate = today.subtract(12, "year");
                              return dayjs(date).isAfter(minDate);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      {dateOfBirthError && (
                        <p className="text-sm text-red-500 mt-1">
                          {dateOfBirthError}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">
                        Giới tính <span className="text-red-500">*</span>
                      </Label>
                      <Select value={gender} onValueChange={setGender}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn giới tính" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Nam">Nam</SelectItem>
                          <SelectItem value="Nữ">Nữ</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maritalStatus">
                        Tình trạng hôn nhân{" "}
                        <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={maritalStatus}
                        onValueChange={setMaritalStatus}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn tình trạng" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Độc thân">Độc thân</SelectItem>
                          <SelectItem value="Đã kết hôn">Đã kết hôn</SelectItem>
                          <SelectItem value="Ly hôn">Ly hôn</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nationalId">
                        CCCD <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="nationalId"
                        numericOnly
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        placeholder="Nhập CCCD"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">
                        Địa chỉ <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Nhập địa chỉ"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="userName">Username</Label>
                      <Input
                        id="userName"
                        value={userName}
                        disabled
                        className="bg-gray-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Trạng thái</Label>
                      <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ACT">Đang hoạt động</SelectItem>
                          <SelectItem value="INA">Ngưng hoạt động</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      onClick={() => setConfirmOpen(true)}
                      disabled={!isDirty || isUpdating || hasValidationErrors}
                      className="bg-primary text-white disabled:opacity-60"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {isUpdating ? "Đang lưu..." : "Lưu"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="family" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin người thân</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Nội dung thông tin người thân sẽ được hiển thị ở đây.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="experience" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Kinh nghiệm</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Nội dung kinh nghiệm sẽ được hiển thị ở đây.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="education" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Học vấn</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Nội dung học vấn sẽ được hiển thị ở đây.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="work-history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Hồ sơ công việc</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Nội dung hồ sơ công việc sẽ được hiển thị ở đây.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contract" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Hợp đồng</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Nội dung hợp đồng sẽ được hiển thị ở đây.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Tài liệu đính kèm</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Nội dung tài liệu đính kèm sẽ được hiển thị ở đây.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xác nhận lưu thay đổi</AlertDialogTitle>
              <AlertDialogDescription>
                Bạn có chắc chắn muốn lưu các thay đổi thông tin nhân viên?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy</AlertDialogCancel>
              <AlertDialogAction onClick={handleSave} disabled={isUpdating}>
                {isUpdating ? "Đang lưu..." : "Xác nhận"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PageContainer>
  );
}
