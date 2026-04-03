export interface ProductCategory {
  id: string;
  code: string;
  name: string;
  description?: string;
  children?: ProductCategory[];
}

export const SAMPLE_CATEGORIES: ProductCategory[] = [
  {
    id: "1",
    code: "BANHKEO",
    name: "Bánh & Đồ Ăn Vặt",
    children: [],
  },
  {
    id: "2",
    code: "CAYHOA",
    name: "Nhóm Cây cảnh",
    children: [],
  },
  {
    id: "3",
    code: "CCDC",
    name: "Nhóm công cụ dụng cụ",
    children: [],
  },
  {
    id: "4",
    code: "COMBO",
    name: "Nhóm hàng giá đặc biệt",
    children: [],
  },
  {
    id: "5",
    code: "DOUONG",
    name: "Nhóm nước ngọt",
    children: [],
  },
  {
    id: "6",
    code: "HHKHAC",
    name: "Các loại hàng hóa khác",
    children: [],
  },
  {
    id: "7",
    code: "NGUOCOC",
    name: "Nhóm TP Ngũ cốc",
    children: [],
  },
  {
    id: "8",
    code: "PHUKIEN",
    name: "Hàng hoá phụ kiện",
    children: [],
  },
  {
    id: "9",
    code: "QTBK",
    name: "Nhóm hàng giá đặc biệt",
    children: [],
  },
  {
    id: "10",
    code: "RAUCU",
    name: "TP rau củ quả, hoa quả",
    children: [],
  },
  {
    id: "11",
    code: "TPCN",
    name: "Thực Phẩm Chức Năng",
    children: [],
  },
  {
    id: "12",
    code: "TPDL",
    name: "Thực phẩm thú cưng",
    children: [],
  },
  {
    id: "13",
    code: "TPSK",
    name: "Nhóm thực phẩm sức khoẻ",
    children: [],
  },
  {
    id: "14",
    code: "TRAICAY",
    name: "Hàng trái cây",
    children: [],
  },
  {
    id: "15",
    code: "VPP",
    name: "Văn phòng phẩm",
    children: [],
  },
];
