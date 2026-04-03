export const getViErrorMessage = (error: any): string => {
  if (!error) return "Đã có lỗi không xác định xảy ra, vui lòng thử lại.";

  if (typeof error === "object" && error !== null) {
    if ("data" in error && error.data) {
      const { data } = error;
      if (typeof data === "object" && data !== null) {
        const typedData = data as {
          message?: string;
          error?: string;
          title?: string;
        };
        return (
          typedData.message ||
          typedData.error ||
          typedData.title ||
          "Máy chủ không phản hồi với thông báo lỗi cụ thể."
        );
      }
      if (typeof data === "string" && data.length > 0) {
        return data;
      }
    }

    if ("message" in error && typeof error.message === "string") {
      return error.message;
    }
  }

  if (typeof error === "string") {
    return error;
  }

  return "Thao tác thất bại do lỗi hệ thống. Vui lòng liên hệ quản trị viên.";
};

export const getErrorTableMessage = (err: any): string => {
  if (!err) return "Lỗi không xác định khi tải dữ liệu.";

  if (typeof err === "string") return err;

  if (typeof err === "object" && err !== null) {
    if ("data" in err && err.data) {
      const { data } = err;
      if (typeof data === "object" && data !== null) {
        const typedData = data as { message?: string; error?: string };
        return (
          typedData.message ||
          typedData.error ||
          "Không thể phân tích lỗi từ máy chủ."
        );
      }
      if (typeof data === "string" && data.length > 0) {
        return data;
      }
    }
    if ("message" in err && typeof err.message === "string") {
      return err.message;
    }
    if ("error" in err && typeof err.error === "string") {
      return err.error;
    }
  }

  return "Không thể tải danh sách chức năng. Vui lòng kiểm tra kết nối mạng và thử lại.";
};
