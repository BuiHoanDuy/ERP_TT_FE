"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { IconLoader2 } from "@tabler/icons-react";
import {
  useGetDepartmentByIdQuery,
  useUpdateDepartmentMutation,
  useGetAllDepartmentsTreeQuery,
} from "@/store/features/department/departmentApi";
import { useGetAllBaseEmployeesQuery } from "@/store/features/employees/employeeApi";
import { useGetDepartmentTypesQuery } from "@/store/features/code/codeApi";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  validateDepartmentCode,
  validateDepartmentName,
  validateDepartmentDescription,
  validateDepartmentLocation,
} from "@/utils/validation";
import { Info } from "lucide-react";

interface Employee {
  id: string;
  fullName: string;
}

interface DepartmentType {
  Id: string;
  Code: string;
  Value: string;
  Description: string;
  Status: string;
}

interface UpdateDepartmentFormProps {
  open: boolean;
  onClose: () => void;
  departmentId?: string;
  onSuccess?: () => void;
}

interface FormData {
  code: string;
  name: string;
  leaderId: string;
  description: string;
  departmentType: string;
  location: string;
  status: string;
}

interface FormErrors {
  code?: string;
  name?: string;
  leaderId?: string;
  departmentType?: string;
  description?: string;
  location?: string;
  status?: string;
}

export const UpdateDepartmentForm: React.FC<UpdateDepartmentFormProps> = ({
  open,
  onClose,
  departmentId,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<FormData>({
    code: "",
    name: "",
    leaderId: "",
    description: "",
    departmentType: "",
    location: "",
    status: "ACT",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
  const [parentDepartmentInfo, setParentDepartmentInfo] = useState<{
    name: string;
    code: string;
    level: number;
    parentId: string | null;
    status: string;
  } | null>(null);

  const { data: departmentDetail, isLoading: loadingDetail } =
    useGetDepartmentByIdQuery(departmentId || "", {
      skip: !departmentId || !open,
    });

  const { data: allDepartmentsResponse } = useGetAllDepartmentsTreeQuery();

  const [updateDepartment, { isLoading: isSubmitting }] =
    useUpdateDepartmentMutation();

  const { data: employeesResponse, isLoading: loadingEmployees } =
    useGetAllBaseEmployeesQuery({
      search: employeeSearchTerm,
    });

  const { data: departmentTypesResponse, isLoading: loadingDepartmentTypes } =
    useGetDepartmentTypesQuery();

  const employees: Employee[] = employeesResponse?.data || [];
  const departmentTypes = (
    (departmentTypesResponse?.data ?? []) as unknown as DepartmentType[]
  ).filter((dt) => dt.Status === "ACT");

  useEffect(() => {
    if (
      open &&
      departmentDetail?.succeeded &&
      departmentDetail.data &&
      allDepartmentsResponse?.succeeded
    ) {
      const dept = departmentDetail.data;
      setFormData({
        code: dept.code,
        name: dept.name,
        leaderId: dept.leaderId,
        description: dept.description || "",
        departmentType: dept.departmentType,
        location: dept.location || "",
        status: dept.status,
      });

      if (dept.parentId && dept.parentId !== "" && dept.parentId !== null) {
        const allDepartments = allDepartmentsResponse.data;
        const parentDept = allDepartments.find((d) => d.id === dept.parentId);

        setParentDepartmentInfo({
          name: dept.parentName || parentDept?.name || "Phòng ban cha",
          code: dept.parentId,
          level: dept.level,
          parentId: dept.parentId,
          status: parentDept?.status || "ACT",
        });
      } else {
        setParentDepartmentInfo({
          name: "Không có",
          code: "",
          level: dept.level,
          parentId: null,
          status: "ACT",
        });
      }

      setErrors({});
      setEmployeeSearchTerm("");
    }
  }, [open, departmentDetail, allDepartmentsResponse]);

  useEffect(() => {
    if (!open) {
      setFormData({
        code: "",
        name: "",
        leaderId: "",
        description: "",
        departmentType: "",
        location: "",
        status: "ACT",
      });
      setErrors({});
      setEmployeeSearchTerm("");
      setParentDepartmentInfo(null);
    }
  }, [open]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    let processedValue = value;

    if (field === "code") {
      processedValue = value.toUpperCase();
    }

    setFormData((prev) => ({ ...prev, [field]: processedValue }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const codeError = validateDepartmentCode(formData.code);
    if (codeError) newErrors.code = codeError;

    const nameError = validateDepartmentName(formData.name);
    if (nameError) newErrors.name = nameError;

    if (!formData.leaderId) {
      newErrors.leaderId = "Vui lòng chọn leader";
    }

    if (!formData.departmentType) {
      newErrors.departmentType = "Vui lòng chọn loại phòng ban";
    }

    if (!formData.status) {
      newErrors.status = "Vui lòng chọn trạng thái";
    }

    const descError = validateDepartmentDescription(formData.description);
    if (descError) newErrors.description = descError;

    const locationError = validateDepartmentLocation(formData.location);
    if (locationError) newErrors.location = locationError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !departmentId) {
      return;
    }

    try {
      const requestBody = {
        code: formData.code.trim(),
        name: formData.name.trim(),
        parentId: parentDepartmentInfo?.parentId || null,
        level: parentDepartmentInfo?.level || 1,
        departmentType: formData.departmentType,
        location: formData.location.trim() || undefined,
        description: formData.description.trim() || undefined,
        leaderId: formData.leaderId,
        status: formData.status,
      };

      const result = await updateDepartment({
        id: departmentId,
        data: requestBody,
      }).unwrap();

      if (result.succeeded && result.statusCode === 200) {
        toast.success("Cập nhật phòng ban thành công!");
        onSuccess?.();
        onClose();
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi cập nhật phòng ban");
      }
    } catch (error: any) {
      if (error.status === 400) {
        if (error.data?.message?.includes("Leader")) {
          setErrors((prev) => ({ ...prev, leaderId: "Leader không hợp lệ" }));
        } else if (error.data?.message?.includes("Department type")) {
          setErrors((prev) => ({
            ...prev,
            departmentType: "Loại phòng ban không hợp lệ",
          }));
        } else if (error.data?.message?.includes("name")) {
          setErrors((prev) => ({
            ...prev,
            name: "Tên phòng ban không hợp lệ hoặc quá dài",
          }));
        } else if (error.data?.message?.includes("code")) {
          setErrors((prev) => ({ ...prev, code: "Mã phòng ban không hợp lệ" }));
        } else {
          toast.error(error.data?.message || "Dữ liệu đầu vào không hợp lệ");
        }
      } else if (error.status === 403) {
        toast.error(
          "Không có quyền truy cập. Cần quyền Admin hoặc quản lý phòng ban"
        );
      } else if (error.status === 404) {
        toast.error("Không tìm thấy phòng ban");
      } else if (error.status === 409) {
        if (error.data?.message?.includes("code")) {
          setErrors((prev) => ({ ...prev, code: "Mã phòng ban đã tồn tại" }));
        } else if (error.data?.message?.includes("name")) {
          setErrors((prev) => ({ ...prev, name: "Tên phòng ban đã tồn tại" }));
        } else {
          toast.error("Mã hoặc tên phòng ban đã tồn tại");
        }
      } else if (error.status === 422) {
        if (error.data?.message?.includes("Leader")) {
          setErrors((prev) => ({
            ...prev,
            leaderId: "Leader ID không tồn tại trong hệ thống",
          }));
        } else if (error.data?.message?.includes("Department type")) {
          setErrors((prev) => ({
            ...prev,
            departmentType: "Loại phòng ban không tồn tại trong hệ thống",
          }));
        } else {
          toast.error(error.data?.message || "Dữ liệu không thể xử lý");
        }
      } else {
        toast.error("Có lỗi xảy ra khi cập nhật phòng ban");
      }
    }
  };

  const filteredEmployees = employees
    .filter(
      (emp) =>
        emp.fullName.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
        emp.id.toLowerCase().includes(employeeSearchTerm.toLowerCase())
    )
    .slice(0, 20);

  const selectedEmployee = employees.find(
    (emp) => emp.id === formData.leaderId
  );
  const selectedDepartmentType = departmentTypes.find(
    (type) => type.Code === formData.departmentType
  );

  if (loadingDetail) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center py-8">
            <IconLoader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Đang tải dữ liệu...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Cập nhật phòng ban
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Tên phòng ban <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Nhập tên phòng ban"
                className={errors.name ? "border-red-500" : ""}
                disabled={isSubmitting}
                title={formData.name}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="code"
                className="text-sm font-medium flex items-center"
              >
                Mã phòng ban <span className="text-red-500">*</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className=" max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                  >
                    <div className="space-y-2">
                      <p className="font-semibold text-sm">
                        Quy tắc đặt mã phòng ban:
                      </p>
                      <ul className="text-xs space-y-1">
                        <li>
                          <strong>Level 1:</strong> Viết tắt tên chi nhánh
                          <br />
                          VD: Lái Thiêu → LT
                        </li>
                        <li>
                          <strong>Level 2:</strong> Viết tắt tên phòng và tên
                          chi nhánh ở trước
                          <br />
                          VD: LT.SALES
                        </li>
                        <li>
                          <strong>Level 3:</strong> Viết tắt tên bộ phận làm
                          việc
                          <br />
                          VD: LT.SALES.RET (Chi nhánh Lái Thiêu, Phòng Bán hàng,
                          Bộ phận Bán lẻ)
                        </li>
                      </ul>
                      <p className="text-xs">
                        Mã chỉ được chứa các ký tự <strong>A–Z</strong>,{" "}
                        <strong>0–9</strong>, dấu <strong>_</strong> hoặc{" "}
                        <strong>-</strong>.<br />
                        Không được nhập dấu tiếng Việt, khoảng trắng hoặc ký tự
                        đặc biệt khác.
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => handleInputChange("code", e.target.value)}
                placeholder="Nhập mã phòng ban (VD: IT, HR.ADMIN)"
                className={errors.code ? "border-red-500" : ""}
                disabled={isSubmitting}
                title={formData.code}
              />
              {errors.code && (
                <p className="text-sm text-red-500">{errors.code}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="leader" className="text-sm font-medium">
                Tên / Mã Leader <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.leaderId}
                onValueChange={(value: string) =>
                  handleInputChange("leaderId", value)
                }
                disabled={isSubmitting}
              >
                <SelectTrigger
                  className={`w-full ${errors.leaderId ? "border-red-500" : ""}`}
                >
                  <SelectValue placeholder="Chọn leader">
                    {selectedEmployee
                      ? `${selectedEmployee.fullName} - ${selectedEmployee.id}`
                      : "Chọn leader"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2">
                    <Input
                      placeholder="Tìm kiếm nhân viên..."
                      value={employeeSearchTerm}
                      onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                      className="mb-2"
                    />
                  </div>
                  {loadingEmployees ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Đang tải...
                    </div>
                  ) : filteredEmployees.length > 0 ? (
                    filteredEmployees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.fullName} - {employee.id}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Không có kết quả
                    </div>
                  )}
                </SelectContent>
              </Select>
              {errors.leaderId && (
                <p className="text-sm text-red-500">{errors.leaderId}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Mô tả
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                placeholder="Nhập mô tả phòng ban"
                rows={3}
                className={errors.description ? "border-red-500" : ""}
                disabled={isSubmitting}
                title={formData.description}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>
                  {errors.description && (
                    <span className="text-red-500">{errors.description}</span>
                  )}
                </span>
                <span>{formData.description.length}/500</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="level" className="text-sm font-medium">
                  Cấp độ phân cấp <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="level"
                  disabled
                  value={parentDepartmentInfo?.level || 1}
                  readOnly
                  className="bg-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium">
                  Trạng thái hoạt động <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: string) =>
                    handleInputChange("status", value)
                  }
                  disabled={
                    isSubmitting ||
                    (!!parentDepartmentInfo?.parentId &&
                      parentDepartmentInfo?.status === "INA")
                  }
                >
                  <SelectTrigger
                    className={`w-full ${errors.status ? "border-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACT">Hoạt động</SelectItem>
                    <SelectItem value="INA">Không hoạt động</SelectItem>
                  </SelectContent>
                </Select>
                {!!parentDepartmentInfo?.parentId &&
                  parentDepartmentInfo?.status === "INA" && (
                    <p className="text-sm text-orange-600">
                      Không thể thay đổi trạng thái vì phòng ban cha đang không
                      hoạt động
                    </p>
                  )}
                {errors.status && (
                  <p className="text-sm text-red-500">{errors.status}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="parent" className="text-sm font-medium">
                Mã phòng ban cha <span className="text-red-500">*</span>
              </Label>
              <Input
                id="parent"
                disabled
                value={
                  parentDepartmentInfo
                    ? parentDepartmentInfo.parentId
                      ? parentDepartmentInfo.code
                      : "Không có"
                    : "Không có"
                }
                readOnly
                className="bg-muted"
                title={
                  parentDepartmentInfo
                    ? parentDepartmentInfo.parentId
                      ? `ID phòng ban cha: ${parentDepartmentInfo.code}`
                      : "Đây là phòng ban gốc"
                    : "Không có phòng ban cha"
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="departmentType" className="text-sm font-medium">
                Loại phòng ban <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.departmentType}
                onValueChange={(value: string) =>
                  handleInputChange("departmentType", value)
                }
                disabled={isSubmitting}
              >
                <SelectTrigger
                  className={`w-full ${errors.departmentType ? "border-red-500" : ""}`}
                >
                  <SelectValue placeholder="Chọn loại phòng ban">
                    {selectedDepartmentType
                      ? `${selectedDepartmentType.Value} - ${selectedDepartmentType.Description}`
                      : "Chọn loại phòng ban"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {loadingDepartmentTypes ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Đang tải...
                    </div>
                  ) : departmentTypes.length > 0 ? (
                    departmentTypes.map((type) => (
                      <SelectItem key={type.Id} value={type.Code}>
                        {type.Value} - {type.Description}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Không có dữ liệu
                    </div>
                  )}
                </SelectContent>
              </Select>
              {errors.departmentType && (
                <p className="text-sm text-red-500">{errors.departmentType}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium">
                Địa chỉ
              </Label>
              <Textarea
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                placeholder="Nhập địa chỉ phòng ban"
                className={errors.location ? "border-red-500" : ""}
                disabled={isSubmitting}
                title={formData.location}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>
                  {errors.location && (
                    <span className="text-red-500">{errors.location}</span>
                  )}
                </span>
                <span>{formData.location.length}/255</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Huỷ
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && (
              <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Cập nhật
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
