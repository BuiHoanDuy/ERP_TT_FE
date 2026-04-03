export type ProductInfoRequest = {
  id?: string;
  productId?: string;
  description?: string;
  specifications?: string;
  brand?: string;
  origin?: string;
  storageCondition?: string;
  preservationMethod?: string;
  certification?: string;
  note?: string;
  status?: string;
  createdOn?: string;
  createdBy?: string;
  modifiedOn?: string;
  modifiedBy?: string;
};

export type ProductInfoResponse = {
  Id?: string;
  ProductId?: string;
  Description?: string;
  Specifications?: string;
  Brand?: string;
  Origin?: string;
  StorageCondition?: string;
  PreservationMethod?: string;
  Certification?: string;
  Note?: string;
  Status?: string;
  CreatedOn?: string;
  CreatedBy?: string;
  ModifiedOn?: string;
  ModifiedBy?: string;
};
