import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import roleNameReducer from "./slices/roleSlice";
import userNameReducer from "./slices/userSlice";
import customerReducer from "./slices/customerSlice";
import customerGroupDetailReducer from "./slices/customerGroupSlice";
import menuReducer from "@/store/slices/menuSlice";
import { authApi } from "./features/auth/authApi";
import { userApi } from "./features/user/userApi";
import { userRoleApi } from "./features/userRole/userRoleApi";
import { userProfileApi } from "./features/userProfile/userProfileApi";
import { sessionApi } from "./features/userSession/userSessionApi";
import { roleApi } from "./features/roles/roleApi";
import { twoFactorApi } from "./features/twoFactor/twoFactorApi";
import { roleFunctionApi } from "./features/roleFunctions/roleFunctionApi";
import { deviceApi } from "./features/device/deviceApi";
import { menuApi } from "@/store/features/menu/menuApi";
import { functionApi } from "./features/function/functionApi";
import { codeApi } from "./features/code/codeApi";
import { codeTypeApi } from "./features/code-type/codeTypeApi";
import { notificationApi } from "./features/notification/notificationApi";
import { positionApi } from "./features/position/positionApi";
import { employeePositionApi } from "./features/employee-position/employeePositionApi";
import { departmentApi } from "./features/department/departmentApi";
import { employeeApi } from "./features/employees/employeeApi";
import { employeeContractApi } from "./features/employee-contract/employeeContractApi";
import { supplierApi } from "./features/supplier/supplierApi";
import { customerApi } from "@/store/features/customer/customerApi";
import { categoryApi } from "./features/category/categoryApi";
import { discountApi } from "./features/discount/discountApi";
import { productApi } from "./features/product/productApi";
import { orderApi } from "./features/order/orderApi";
import { productPriceApi } from "./features/productPrice/productPriceApi";
import { promotionApi } from "./features/promotion/promotionApi";
import { promotionDetailApi } from "./features/promotion-detail/promotionDetailApi";
import { productVariantApi } from "./features/product-variant/productVariantApi";
import { voucherApi } from "./features/voucher/voucherApi";
import { posOrderApi } from "./features/pos/orders/posOrderApi";
import { posSessionApi } from "./features/pos/session/posSessionApi";
import { shiftApi } from "./features/shift/shiftApi";
import { shippingApi } from "./features/shipping/shippingApi";
import { warehouseExportApi } from "./features/warehouse-export/warehouseExportApi";
import { warehouseImportApi } from "./features/warehouse-import/warehouseImportApi";
import { productInfoApi } from "./features/product-info/productInfoApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    roleName: roleNameReducer,
    userName: userNameReducer,
    customer: customerReducer,
    menu: menuReducer,
    customerGroupDetail: customerGroupDetailReducer,
    [userApi.reducerPath]: userApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [userRoleApi.reducerPath]: userRoleApi.reducer,
    [userProfileApi.reducerPath]: userProfileApi.reducer,
    [sessionApi.reducerPath]: sessionApi.reducer,
    [roleApi.reducerPath]: roleApi.reducer,
    [twoFactorApi.reducerPath]: twoFactorApi.reducer,
    [roleFunctionApi.reducerPath]: roleFunctionApi.reducer,
    [functionApi.reducerPath]: functionApi.reducer,
    [codeApi.reducerPath]: codeApi.reducer,
    [deviceApi.reducerPath]: deviceApi.reducer,
    [menuApi.reducerPath]: menuApi.reducer,
    [codeTypeApi.reducerPath]: codeTypeApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [positionApi.reducerPath]: positionApi.reducer,
    [employeePositionApi.reducerPath]: employeePositionApi.reducer,
    [departmentApi.reducerPath]: departmentApi.reducer,
    [employeeApi.reducerPath]: employeeApi.reducer,
    [employeeContractApi.reducerPath]: employeeContractApi.reducer,
    [supplierApi.reducerPath]: supplierApi.reducer,
    [customerApi.reducerPath]: customerApi.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,
    [discountApi.reducerPath]: discountApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [orderApi.reducerPath]: orderApi.reducer,
    [productPriceApi.reducerPath]: productPriceApi.reducer,
    [promotionApi.reducerPath]: promotionApi.reducer,
    [promotionDetailApi.reducerPath]: promotionDetailApi.reducer,
    [productVariantApi.reducerPath]: productVariantApi.reducer,
    [voucherApi.reducerPath]: voucherApi.reducer,
    [posOrderApi.reducerPath]: posOrderApi.reducer,
    [posSessionApi.reducerPath]: posSessionApi.reducer,
    [shiftApi.reducerPath]: shiftApi.reducer,
    [shippingApi.reducerPath]: shippingApi.reducer,
    [warehouseExportApi.reducerPath]: warehouseExportApi.reducer,
    [warehouseImportApi.reducerPath]: warehouseImportApi.reducer,
    [productInfoApi.reducerPath]: productInfoApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(departmentApi.middleware)
      .concat(positionApi.middleware)
      .concat(userApi.middleware)
      .concat(authApi.middleware)
      .concat(userRoleApi.middleware)
      .concat(userProfileApi.middleware)
      .concat(sessionApi.middleware)
      .concat(roleApi.middleware)
      .concat(twoFactorApi.middleware)
      .concat(roleFunctionApi.middleware)
      .concat(functionApi.middleware)
      .concat(codeApi.middleware)
      .concat(deviceApi.middleware)
      .concat(menuApi.middleware)
      .concat(codeTypeApi.middleware)
      .concat(notificationApi.middleware)
      .concat(employeeApi.middleware)
      .concat(employeePositionApi.middleware)
      .concat(employeeContractApi.middleware)
      .concat(supplierApi.middleware)
      .concat(customerApi.middleware)
      .concat(categoryApi.middleware)
      .concat(discountApi.middleware)
      .concat(productApi.middleware)
      .concat(orderApi.middleware)
      .concat(productPriceApi.middleware)
      .concat(promotionApi.middleware)
      .concat(promotionDetailApi.middleware)
      .concat(productVariantApi.middleware)
      .concat(voucherApi.middleware)
      .concat(posOrderApi.middleware)
      .concat(posSessionApi.middleware)
      .concat(shiftApi.middleware)
      .concat(shippingApi.middleware)
      .concat(warehouseExportApi.middleware)
      .concat(warehouseImportApi.middleware)
      .concat(productInfoApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
