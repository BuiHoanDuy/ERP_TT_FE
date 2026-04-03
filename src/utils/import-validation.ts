import { EmployeeFormData } from "@/types/employee";

export interface ImportValidationError {
  row: number;
  field: string;
  value: any;
  message: string;
}

export interface ImportValidationResult {
  validData: EmployeeFormData[];
  errors: ImportValidationError[];
  hasErrors: boolean;
}

export const validateEmployeeImportData = (
  data: any[]
): ImportValidationResult => {
  const validData: EmployeeFormData[] = [];
  const errors: ImportValidationError[] = [];

  data.forEach((row, index) => {
    const rowNumber = index + 1;
    const validationErrors: ImportValidationError[] = [];

    // Map Vietnamese column names to expected field names
    const mappedRow = {
      employeeCode: row["Mã số nhân viên"] || row.employeeCode,
      lastName: row["Họ"] || row.lastName,
      firstName: row["Tên"] || row.firstName,
      userCode: row["Mã người dùng"] || row.userCode,
      userName: row["Tên đăng nhập"] || row.userName,
      dateOfBirth: row["Ngày sinh"] || row.dateOfBirth,
      gender: row["Giới tính"] || row.gender,
      nationalId: row["CMND/CCCD"] || row.nationalId,
      address: row["Địa chỉ"] || row.address,
      phone: row["Số điện thoại"] || row.phone,
      email: row["Email"] || row.email,
      maritalStatus: row["Tình trạng hôn nhân"] || row.maritalStatus,
      displayName:
        row["Tên hiển thị"] ||
        row.displayName ||
        `${row["Họ"] || row.lastName || ""} ${row["Tên"] || row.firstName || ""}`.trim(),
    };

    if (
      mappedRow.employeeCode &&
      (typeof mappedRow.employeeCode !== "string" ||
        mappedRow.employeeCode.trim() === "")
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Mã số nhân viên",
        value: mappedRow.employeeCode,
        message: "Mã số nhân viên phải là chuỗi không rỗng (nếu có)",
      });
    }
    if (
      !mappedRow.lastName ||
      typeof mappedRow.lastName !== "string" ||
      mappedRow.lastName.trim() === ""
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Họ",
        value: mappedRow.lastName,
        message: "Họ là bắt buộc và phải là chuỗi không rỗng",
      });
    }

    if (
      !mappedRow.firstName ||
      typeof mappedRow.firstName !== "string" ||
      mappedRow.firstName.trim() === ""
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Tên",
        value: mappedRow.firstName,
        message: "Tên là bắt buộc và phải là chuỗi không rỗng",
      });
    }

    if (
      !mappedRow.userName ||
      typeof mappedRow.userName !== "string" ||
      mappedRow.userName.trim() === ""
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Tên đăng nhập",
        value: mappedRow.userName,
        message: "Tên đăng nhập là bắt buộc và phải là chuỗi không rỗng",
      });
    }
    if (
      !mappedRow.email ||
      typeof mappedRow.email !== "string" ||
      !isValidEmail(mappedRow.email)
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Email",
        value: mappedRow.email,
        message: "Email là bắt buộc và phải có định dạng hợp lệ",
      });
    }

    if (mappedRow.dateOfBirth && !isValidDate(mappedRow.dateOfBirth)) {
      validationErrors.push({
        row: rowNumber,
        field: "Ngày sinh",
        value: mappedRow.dateOfBirth,
        message: "Ngày sinh phải có định dạng YYYY-MM-DD",
      });
    }

    if (
      mappedRow.gender &&
      !["Nam", "Nữ", "Male", "Female", "M", "F"].includes(mappedRow.gender)
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Giới tính",
        value: mappedRow.gender,
        message:
          'Giới tính phải là "Nam", "Nữ", "Male", "Female", "M" hoặc "F"',
      });
    }

    if (mappedRow.nationalId && typeof mappedRow.nationalId !== "string") {
      validationErrors.push({
        row: rowNumber,
        field: "CMND/CCCD",
        value: mappedRow.nationalId,
        message: "CMND/CCCD phải là chuỗi",
      });
    }

    if (mappedRow.phone && typeof mappedRow.phone !== "string") {
      validationErrors.push({
        row: rowNumber,
        field: "Số điện thoại",
        value: mappedRow.phone,
        message: "Số điện thoại phải là chuỗi",
      });
    }

    if (mappedRow.address && typeof mappedRow.address !== "string") {
      validationErrors.push({
        row: rowNumber,
        field: "Địa chỉ",
        value: mappedRow.address,
        message: "Địa chỉ phải là chuỗi",
      });
    }

    if (
      mappedRow.maritalStatus &&
      ![
        "Độc thân",
        "Đã kết hôn",
        "Ly hôn",
        "Góa phụ/Góa chồng",
        "Single",
        "Married",
        "Divorced",
        "Widowed",
      ].includes(mappedRow.maritalStatus)
    ) {
      validationErrors.push({
        row: rowNumber,
        field: "Tình trạng hôn nhân",
        value: mappedRow.maritalStatus,
        message:
          'Tình trạng hôn nhân phải là "Độc thân", "Đã kết hôn", "Ly hôn", "Góa phụ/Góa chồng" hoặc tương đương tiếng Anh',
      });
    }

    if (validationErrors.length === 0) {
      validData.push({
        employeeCode: mappedRow.employeeCode?.trim() || undefined,
        fullName:
          mappedRow.displayName ||
          `${mappedRow.lastName?.trim() || ""} ${mappedRow.firstName?.trim() || ""}`.trim(),
        email: mappedRow.email.trim().toLowerCase(),
        phoneNumber: mappedRow.phone?.trim() || undefined,
        position: "Nhân viên", // Default position
        departmentId: "DEFAULT", // Default department
        joinDate: undefined, // Not in Vietnamese template
        address: mappedRow.address?.trim() || undefined,
        dateOfBirth: mappedRow.dateOfBirth || undefined,
        salary: undefined, // Not in Vietnamese template
        managerId: undefined, // Not in Vietnamese template
        status: "active", // Default status
        isActive: true, // Default active
      });
    } else {
      errors.push(...validationErrors);
    }
  });

  return {
    validData,
    errors,
    hasErrors: errors.length > 0,
  };
};

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidDate = (dateString: string): boolean => {
  if (!dateString || typeof dateString !== "string") return false;

  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (isoRegex.test(dateString)) {
    const date = new Date(dateString);
    return (
      date instanceof Date &&
      !isNaN(date.getTime()) &&
      date.toISOString().startsWith(dateString)
    );
  }

  const dmyRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/;
  const match = dateString.match(dmyRegex);
  if (match) {
    const [, day, month, year] = match;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return (
      date instanceof Date &&
      !isNaN(date.getTime()) &&
      date.getDate() === parseInt(day) &&
      date.getMonth() === parseInt(month) - 1 &&
      date.getFullYear() === parseInt(year)
    );
  }

  return false;
};

export const formatValidationErrors = (
  errors: ImportValidationError[]
): string => {
  const errorsByRow = errors.reduce(
    (acc, error) => {
      if (!acc[error.row]) {
        acc[error.row] = [];
      }
      acc[error.row].push(error);
      return acc;
    },
    {} as Record<number, ImportValidationError[]>
  );

  let message = "Các lỗi validation được tìm thấy:\\n\\n";

  Object.entries(errorsByRow).forEach(([row, rowErrors]) => {
    message += `Dòng ${row}:\\n`;
    rowErrors.forEach((error) => {
      message += `  - ${error.field}: ${error.message}\\n`;
    });
    message += "\\n";
  });

  return message;
};
