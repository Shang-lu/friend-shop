export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  active: boolean;
  created_at: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type OrderItem = {
  id: string;
  product_name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  order_no: string;
  buyer_name: string;
  phone: string;
  address: string;
  note: string | null;
  status: "待处理" | "已发货" | "已完成";
  created_at: string;
  order_items: OrderItem[];
};
